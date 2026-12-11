import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

const TeacherReviewSchema = z.object({
  assessmentId: z.string().uuid(),
  studentId: z.string().uuid(),
  chapterId: z.string().uuid().optional().nullable(),
  correctedOverallScore: z.number().int().min(0).max(100),
  correctedLetterScore: z.number().int().min(0).max(100).optional(),
  correctedHarakaatScore: z.number().int().min(0).max(100).optional(),
  correctedTajweedScore: z.number().int().min(0).max(100).optional(),
  correctedFluencyScore: z.number().int().min(0).max(100).optional(),
  chapterApproved: z.boolean().default(false),
  teacherNotes: z.string().max(2000).default(""),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase must be configured to submit persistent teacher reviews." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const userRes = supabase ? await supabase.auth.getUser() : null;
  const user = userRes?.data.user;

  if (!supabase || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: actor } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ error: "Forbidden: Teacher or Admin role required" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = TeacherReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (actor.role === "teacher") {
    const { data: assigned } = await supabase
      .from("teacher_student_assignments")
      .select("id")
      .eq("teacher_id", user.id)
      .eq("student_id", parsed.data.studentId)
      .maybeSingle();

    if (!assigned) {
      return NextResponse.json(
        { error: "Forbidden: You can only review students assigned to you." },
        { status: 403 }
      );
    }
  }

  const admin = createAdminSupabaseClient();
  const db = admin ?? supabase;

  const { error: revError } = await db.from("teacher_reviews").insert({
    assessment_id: parsed.data.assessmentId,
    student_id: parsed.data.studentId,
    teacher_id: user.id,
    corrected_overall_score: parsed.data.correctedOverallScore,
    corrected_letter_score: parsed.data.correctedLetterScore ?? parsed.data.correctedOverallScore,
    corrected_harakaat_score: parsed.data.correctedHarakaatScore ?? parsed.data.correctedOverallScore,
    corrected_tajweed_score: parsed.data.correctedTajweedScore ?? parsed.data.correctedOverallScore,
    corrected_fluency_score: parsed.data.correctedFluencyScore ?? parsed.data.correctedOverallScore,
    chapter_approved: parsed.data.chapterApproved,
    teacher_notes: parsed.data.teacherNotes,
  });

  if (revError) {
    return NextResponse.json({ error: revError.message }, { status: 500 });
  }

  await db
    .from("assessment_results")
    .update({
      evaluation_status: "teacher_reviewed",
      overall_score: parsed.data.correctedOverallScore,
      letter_pronunciation_score:
        parsed.data.correctedLetterScore ?? parsed.data.correctedOverallScore,
      harakaat_score: parsed.data.correctedHarakaatScore ?? parsed.data.correctedOverallScore,
      tajweed_score: parsed.data.correctedTajweedScore ?? parsed.data.correctedOverallScore,
      fluency_score: parsed.data.correctedFluencyScore ?? parsed.data.correctedOverallScore,
    })
    .eq("id", parsed.data.assessmentId);

  if (parsed.data.chapterId) {
    const { data: chapterRow } = await db
      .from("chapters")
      .select("chapter_number")
      .eq("id", parsed.data.chapterId)
      .maybeSingle();

    await db.from("student_progress").upsert(
      {
        student_id: parsed.data.studentId,
        chapter_id: parsed.data.chapterId,
        status: parsed.data.chapterApproved ? "completed" : "needs_improvement",
        best_score: parsed.data.correctedOverallScore,
        latest_score: parsed.data.correctedOverallScore,
        teacher_approved: parsed.data.chapterApproved,
        approved_by: parsed.data.chapterApproved ? user.id : null,
        approved_at: parsed.data.chapterApproved ? new Date().toISOString() : null,
        completed_at: parsed.data.chapterApproved ? new Date().toISOString() : null,
      },
      { onConflict: "student_id,chapter_id" }
    );

    if (parsed.data.chapterApproved && chapterRow?.chapter_number) {
      const { data: nextChapter } = await db
        .from("chapters")
        .select("id")
        .eq("chapter_number", chapterRow.chapter_number + 1)
        .maybeSingle();

      if (nextChapter?.id) {
        await db.from("student_progress").upsert(
          {
            student_id: parsed.data.studentId,
            chapter_id: nextChapter.id,
            status: "available",
            unlocked_at: new Date().toISOString(),
          },
          { onConflict: "student_id,chapter_id", ignoreDuplicates: true }
        );
      }
    }
  }

  return NextResponse.json({ ok: true });
}
