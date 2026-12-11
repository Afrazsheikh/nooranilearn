"use client";

import * as React from "react";
import { Mic, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioPlayer } from "@/components/noorani/audio-player";
import { AudioRecorder, type RecordedAudioPayload } from "@/components/noorani/audio-recorder";
import { AssessmentReport } from "@/components/noorani/assessment-report";
import { TajweedColorLegend } from "@/components/noorani/tajweed-color-legend";
import { TajweedHighlightedText } from "@/components/noorani/tajweed-highlighted-text";
import type { AssessmentReportData, Chapter, TajweedRule } from "@/types";

export function VoiceAssessmentStudio({
  chapters,
  tajweedRules,
}: {
  chapters: Chapter[];
  tajweedRules: TajweedRule[];
}) {
  const allExercises = React.useMemo(
    () =>
      chapters.flatMap((ch) =>
        ch.exercises.map((ex) => ({
          ...ex,
          chapterTitle: `Ch ${ch.chapter_number}: ${ch.title}`,
          chapterNumber: ch.chapter_number,
        }))
      ),
    [chapters]
  );

  const [selectedExId, setSelectedExId] = React.useState(allExercises[0]?.id ?? "");
  const [customArabic, setCustomArabic] = React.useState(
    allExercises[0]?.arabic_text ?? "بَ بِ بُ تَ تِ تُ"
  );
  const [isCustomMode, setIsCustomMode] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [report, setReport] = React.useState<AssessmentReportData | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const selectedExercise = allExercises.find((e) => e.id === selectedExId) ?? allExercises[0];
  const activeArabicText = isCustomMode
    ? customArabic
    : selectedExercise?.arabic_text ?? customArabic;

  const handleSelectExercise = (id: string) => {
    setSelectedExId(id);
    setIsCustomMode(false);
    setReport(null);
    const found = allExercises.find((e) => e.id === id);
    if (found) setCustomArabic(found.arabic_text);
  };

  const handleAssess = async (recording: RecordedAudioPayload) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("audio", recording.blob, "recitation.webm");
      formData.append("durationSeconds", String(recording.durationSeconds));
      formData.append("expectedArabicText", activeArabicText);
      if (!isCustomMode && selectedExercise) {
        formData.append("transliteration", selectedExercise.transliteration);
        formData.append("chapterId", selectedExercise.chapter_id);
        if (selectedExercise.lesson_id) formData.append("lessonId", selectedExercise.lesson_id);
        formData.append("exerciseId", selectedExercise.id);
        formData.append(
          "attemptType",
          selectedExercise.is_chapter_test ? "chapter_test" : "practice"
        );
        formData.append("targetRules", JSON.stringify(selectedExercise.target_rules ?? []));
      } else {
        formData.append("attemptType", "free_reading");
      }

      const res = await fetch("/api/assess", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Assessment failed.");
      setReport(data.report as AssessmentReportData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to analyze audio.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#e6c86e] bg-[#fbf4dc]/70 p-4 text-xs text-[#7c5c0c]">
        <p className="flex items-center gap-2 font-bold">
          <ShieldAlert className="h-4 w-4 shrink-0" /> Phoneme &amp; Teacher-Verified Assessment Policy
        </p>
        <p className="mt-1">
          Standard speech-to-text alone cannot verify Makharij, Ghunnah counts, or Madd durations.
          When automated phoneme confidence is insufficient or a Tajweed rule requires human ear
          verification, results are marked <strong>Needs teacher review</strong> rather than guessing a score.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-5 w-5 text-[#0f5132]" />
                Voice Reading Assessment Studio
              </CardTitle>
              <CardDescription>
                Select a Noorani Qaida drill or enter Arabic text with Harakaat, then record your reading aloud.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={!isCustomMode ? "default" : "outline"}
                onClick={() => setIsCustomMode(false)}
              >
                Curriculum Drill
              </Button>
              <Button
                type="button"
                size="sm"
                variant={isCustomMode ? "default" : "outline"}
                onClick={() => setIsCustomMode(true)}
              >
                Custom Arabic Text
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {!isCustomMode ? (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wide text-[#526358]">
                Select Reading Exercise
              </label>
              <select
                value={selectedExId}
                onChange={(e) => handleSelectExercise(e.target.value)}
                className="w-full rounded-xl border border-[#e2dac4] bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#0f5132] focus:outline-none"
              >
                {allExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.chapterTitle} — {ex.prompt.slice(0, 75)}
                  </option>
                ))}
              </select>
              {selectedExercise && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="gold">
                      {selectedExercise.is_chapter_test ? "Chapter Assessment" : "Practice Drill"}
                    </Badge>
                    <span className="text-xs text-[#526358]">
                      Transliteration: {selectedExercise.transliteration}
                    </span>
                  </div>
                  <AudioPlayer
                    audioUrl={selectedExercise.reference_audio_url}
                    arabicText={activeArabicText}
                    label="Listen to Reference"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wide text-[#526358]">
                Arabic Passage (RTL with Harakaat)
              </label>
              <textarea
                dir="rtl"
                lang="ar"
                rows={2}
                value={customArabic}
                onChange={(e) => setCustomArabic(e.target.value)}
                className="font-arabic w-full rounded-xl border border-[#e2dac4] bg-white p-3.5 text-2xl focus:border-[#0f5132] focus:outline-none"
              />
            </div>
          )}

          <TajweedHighlightedText
            arabicText={activeArabicText}
            rules={tajweedRules}
            size="xl"
          />

          <TajweedColorLegend rules={tajweedRules} />

          <AudioRecorder
            onSubmitRecording={handleAssess}
            isSubmitting={isSubmitting}
            submitLabel="Submit Recording for AI & Teacher Evaluation"
          />

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errorMsg}
            </div>
          )}
        </CardContent>
      </Card>

      {report && <AssessmentReport report={report} />}
    </div>
  );
}
