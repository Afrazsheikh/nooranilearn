"use client";

import * as React from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TajweedHighlightedText } from "./tajweed-highlighted-text";
import { AudioPlayer } from "./audio-player";
import { AudioRecorder, type RecordedAudioPayload } from "./audio-recorder";
import { AssessmentReport } from "./assessment-report";
import { getScoreTone } from "@/lib/utils";
import type { AssessmentReportData, Exercise, TajweedRule } from "@/types";

export function ExerciseCard({
  exercise,
  tajweedRules,
  chapterPassingScore = 80,
  onCompleted,
}: {
  exercise: Exercise;
  tajweedRules: TajweedRule[];
  chapterPassingScore?: number;
  onCompleted?: (report: AssessmentReportData) => void;
}) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [report, setReport] = React.useState<AssessmentReportData | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (recording: RecordedAudioPayload) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("audio", recording.blob, "recitation.webm");
      formData.append("durationSeconds", String(recording.durationSeconds));
      formData.append("expectedArabicText", exercise.arabic_text);
      formData.append("transliteration", exercise.transliteration);
      formData.append("chapterId", exercise.chapter_id);
      if (exercise.lesson_id) formData.append("lessonId", exercise.lesson_id);
      formData.append("exerciseId", exercise.id);
      formData.append("attemptType", exercise.is_chapter_test ? "chapter_test" : "practice");
      formData.append("targetRules", JSON.stringify(exercise.target_rules ?? []));

      const res = await fetch("/api/assess", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to evaluate recording.");
      }

      setReport(data.report as AssessmentReportData);
      onCompleted?.(data.report as AssessmentReportData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Assessment submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const score = report ? (report.teacherOverrideScore ?? report.overallScore) : null;
  const tone = getScoreTone(score);

  const feedbackBanner =
    report &&
    (report.evaluationStatus === "needs_teacher_review"
      ? {
          style: "border-amber-200 bg-amber-50 text-amber-900",
          label: "Queued for Teacher Verification",
        }
      : tone === "green"
        ? {
            style: "border-emerald-200 bg-emerald-50 text-emerald-900",
            label: `Correct! Scored ${score}/100 (Target ${chapterPassingScore})`,
          }
        : tone === "yellow"
          ? {
              style: "border-amber-200 bg-amber-50 text-amber-900",
              label: `Needs Improvement (${score}/100) — Review & Retry`,
            }
          : {
              style: "border-red-200 bg-red-50 text-red-900",
              label: `Incorrect / Low Clarity (${score}/100) — Listen Again & Retry`,
            });

  return (
    <Card className="border-[#e2dac4]">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={exercise.is_chapter_test ? "gold" : "secondary"}>
              {exercise.is_chapter_test ? "Chapter Assessment" : "Interactive Practice"}
            </Badge>
            <Badge variant="outline">{exercise.difficulty}</Badge>
          </div>
          <AudioPlayer
            audioUrl={exercise.reference_audio_url}
            arabicText={exercise.arabic_text}
            label="Listen Again"
          />
        </div>
        <CardTitle className="mt-2 text-base">{exercise.prompt}</CardTitle>
        {exercise.transliteration && (
          <CardDescription>Transliteration: {exercise.transliteration}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-5">
        <TajweedHighlightedText
          arabicText={exercise.arabic_text}
          rules={tajweedRules}
          size="lg"
        />

        <AudioRecorder
          onSubmitRecording={handleSubmit}
          isSubmitting={isSubmitting}
          submitLabel={exercise.is_chapter_test ? "Submit Chapter Assessment" : "Assess Pronunciation"}
        />

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {feedbackBanner && report && (
          <div className="space-y-4">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold ${feedbackBanner.style}`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                {feedbackBanner.label}
              </span>
              <Button type="button" size="sm" variant="outline" onClick={() => setReport(null)}>
                <RotateCcw className="h-3.5 w-3.5" /> Retry Exercise
              </Button>
            </div>
            <AssessmentReport report={report} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
