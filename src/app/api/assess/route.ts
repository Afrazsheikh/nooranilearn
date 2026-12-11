import { NextResponse } from "next/server";
import { z } from "zod";
import { getPronunciationAssessmentProvider } from "@/lib/ai/assessment-provider";
import { getChapterByIdOrSlug } from "@/lib/curriculum/noorani-data";
import { evaluateChapterProgression } from "@/lib/progression/engine";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { AssessmentReportData } from "@/types";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

const AssessMetadataSchema = z.object({
  expectedArabicText: z.string().min(1).max(2000),
  transliteration: z.string().max(2000).optional(),
  durationSeconds: z.coerce.number().min(0.2).max(300).default(3),
  chapterId: z.string().optional().nullable(),
  lessonId: z.string().optional().nullable(),
  exerciseId: z.string().optional().nullable(),
  attemptType: z.enum(["practice", "chapter_test", "free_reading"]).default("practice"),
  targetRules: z.array(z.string()).default([]),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!(audioFile instanceof Blob)) {
      return NextResponse.json(
        { error: "Audio recording file is required." },
        { status: 400 }
      );
    }

    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Recording exceeds 10 MB limit. Please record a shorter passage." },
        { status: 400 }
      );
    }

    let parsedRules: string[] = [];
    const rawRules = formData.get("targetRules");
    if (typeof rawRules === "string" && rawRules.trim().startsWith("[")) {
      try {
        parsedRules = JSON.parse(rawRules);
      } catch {
        parsedRules = [];
      }
    }

    const meta = AssessMetadataSchema.safeParse({
      expectedArabicText: formData.get("expectedArabicText"),
      transliteration: formData.get("transliteration") ?? undefined,
      durationSeconds: formData.get("durationSeconds") ?? 3,
      chapterId: formData.get("chapterId") || null,
      lessonId: formData.get("lessonId") || null,
      exerciseId: formData.get("exerciseId") || null,
      attemptType: formData.get("attemptType") || "practice",
      targetRules: parsedRules,
    });

    if (!meta.success) {
      return NextResponse.json(
        { error: "Invalid assessment metadata.", details: meta.error.flatten() },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);
    const mimeType = audioFile.type || "audio/webm";

    const provider = getPronunciationAssessmentProvider();
    const evaluation = await provider.assess({
      audioBuffer,
      mimeType,
      durationSeconds: meta.data.durationSeconds,
      expectedArabicText: meta.data.expectedArabicText,
      transliteration: meta.data.transliteration,
      targetRules: meta.data.targetRules,
      chapterId: meta.data.chapterId,
      lessonId: meta.data.lessonId,
      exerciseId: meta.data.exerciseId,
    });

    let savedId = crypto.randomUUID();
    let recordingId: string | null = null;
    let progressionUpdate: { newStatus: string; shouldUnlockNext: boolean; reason: string } | null =
      null;

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      const admin = createAdminSupabaseClient();
      const db = admin ?? supabase;

      const userResult = supabase ? await supabase.auth.getUser() : { data: { user: null } };
      const user = userResult.data.user;

      if (user && db) {
        const fileExt = mimeType.includes("mp4") ? "m4a" : "webm";
        const storagePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

        const { error: uploadError } = await db.storage
          .from("student-recordings")
          .upload(storagePath, audioBuffer, {
            contentType: mimeType,
            upsert: false,
          });

        if (!uploadError) {
          const { data: recRow } = await db
            .from("audio_recordings")
            .insert({
              student_id: user.id,
              chapter_id: meta.data.chapterId,
              lesson_id: meta.data.lessonId,
              exercise_id: meta.data.exerciseId,
              expected_arabic_text: meta.data.expectedArabicText,
              storage_path: storagePath,
              mime_type: mimeType,
              duration_seconds: meta.data.durationSeconds,
              file_size_bytes: audioBuffer.length,
            })
            .select("id")
            .single();
          recordingId = recRow?.id ?? null;
        }

        let attemptId: string | null = null;
        if (meta.data.chapterId) {
          const { data: attemptRow } = await db
            .from("lesson_attempts")
            .insert({
              student_id: user.id,
              chapter_id: meta.data.chapterId,
              lesson_id: meta.data.lessonId,
              exercise_id: meta.data.exerciseId,
              recording_id: recordingId,
              attempt_type: meta.data.attemptType,
              score: evaluation.overallScore,
              passed: Boolean(evaluation.overallScore && evaluation.overallScore >= 80),
              duration_seconds: Math.round(meta.data.durationSeconds),
            })
            .select("id")
            .single();
          attemptId = attemptRow?.id ?? null;
        }

        const { data: assessmentRow } = await db
          .from("assessment_results")
          .insert({
            student_id: user.id,
            attempt_id: attemptId,
            recording_id: recordingId,
            chapter_id: meta.data.chapterId,
            lesson_id: meta.data.lessonId,
            exercise_id: meta.data.exerciseId,
            expected_arabic_text: meta.data.expectedArabicText,
            provider_name: evaluation.providerName,
            evaluation_status: evaluation.evaluationStatus,
            confidence_level: evaluation.confidenceLevel,
            overall_score: evaluation.overallScore,
            letter_pronunciation_score: evaluation.letterPronunciationScore,
            harakaat_score: evaluation.harakaatScore,
            tajweed_score: evaluation.tajweedScore,
            fluency_score: evaluation.fluencyScore,
            correct_segments: evaluation.correctSegments,
            incorrect_words: evaluation.incorrectWords,
            mispronounced_letters: evaluation.mispronouncedLetters,
            missed_tajweed_rules: evaluation.missedTajweedRules,
            improvement_areas: evaluation.improvementAreas,
            pronunciation_guides: evaluation.pronunciationGuides,
            recommended_practice_note: evaluation.recommendedPracticeNote,
          })
          .select("id")
          .single();

        if (assessmentRow?.id) {
          savedId = assessmentRow.id;
        }

        // Update chapter progression & unlock next chapter if passed reliably
        if (meta.data.chapterId) {
          const { data: chapterRow } = await db
            .from("chapters")
            .select("*")
            .eq("id", meta.data.chapterId)
            .maybeSingle();

          const fallbackChapter = getChapterByIdOrSlug(meta.data.chapterId);
          const chapterMeta = chapterRow ?? fallbackChapter;

          if (chapterMeta) {
            progressionUpdate = evaluateChapterProgression(
              {
                passing_score: chapterMeta.passing_score ?? 80,
                requires_teacher_approval: Boolean(chapterMeta.requires_teacher_approval),
                title: chapterMeta.title,
              },
              evaluation,
              false
            );

            const { data: existingProg } = await db
              .from("student_progress")
              .select("*")
              .eq("student_id", user.id)
              .eq("chapter_id", meta.data.chapterId)
              .maybeSingle();

            const prevBest = existingProg?.best_score ?? 0;
            const newBest =
              evaluation.overallScore !== null
                ? Math.max(prevBest, evaluation.overallScore)
                : prevBest;

            await db.from("student_progress").upsert(
              {
                student_id: user.id,
                chapter_id: meta.data.chapterId,
                status:
                  existingProg?.status === "completed"
                    ? "completed"
                    : progressionUpdate.newStatus,
                best_score: newBest,
                latest_score: evaluation.overallScore,
                attempts_count: (existingProg?.attempts_count ?? 0) + 1,
                last_lesson_id: meta.data.lessonId ?? existingProg?.last_lesson_id ?? null,
                practice_minutes:
                  (existingProg?.practice_minutes ?? 0) +
                  Math.max(1, Math.round(meta.data.durationSeconds / 60)),
                completed_at:
                  progressionUpdate.newStatus === "completed"
                    ? existingProg?.completed_at ?? new Date().toISOString()
                    : existingProg?.completed_at ?? null,
              },
              { onConflict: "student_id,chapter_id" }
            );

            if (progressionUpdate.shouldUnlockNext) {
              const { data: nextChapter } = await db
                .from("chapters")
                .select("id")
                .eq("chapter_number", (chapterMeta.chapter_number ?? 0) + 1)
                .maybeSingle();

              if (nextChapter?.id) {
                await db.from("student_progress").upsert(
                  {
                    student_id: user.id,
                    chapter_id: nextChapter.id,
                    status: "available",
                    unlocked_at: new Date().toISOString(),
                  },
                  { onConflict: "student_id,chapter_id", ignoreDuplicates: true }
                );
              }
            }
          }
        }

        // Award first recitation milestone
        await db.from("achievements").upsert(
          {
            student_id: user.id,
            code: "first_recitation",
            title: "First Recitation",
            description: "Completed your first recorded Arabic reading assessment.",
            badge_type: "milestone",
            icon_name: "mic",
            earned_at: new Date().toISOString(),
          },
          { onConflict: "student_id,code", ignoreDuplicates: true }
        );
      }
    }

    const report: AssessmentReportData = {
      ...evaluation,
      id: savedId,
      recordingId,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      report,
      progression: progressionUpdate,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to process recitation assessment.",
      },
      { status: 500 }
    );
  }
}
