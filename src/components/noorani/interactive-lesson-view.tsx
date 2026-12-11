"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Languages, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioPlayer } from "@/components/noorani/audio-player";
import { ExerciseCard } from "@/components/noorani/exercise-card";
import { TajweedColorLegend } from "@/components/noorani/tajweed-color-legend";
import { TajweedHighlightedText } from "@/components/noorani/tajweed-highlighted-text";
import type { Chapter, StudentProgressRecord, TajweedRule } from "@/types";

export function InteractiveLessonView({
  chapter,
  tajweedRules,
  progress,
  totalChapters,
}: {
  chapter: Chapter;
  tajweedRules: TajweedRule[];
  progress?: StudentProgressRecord;
  totalChapters: number;
}) {
  const [selectedLessonIndex, setSelectedLessonIndex] = React.useState(0);
  const [showUrdu, setShowUrdu] = React.useState(false);
  const [studiedIds, setStudiedIds] = React.useState<Set<string>>(new Set());

  const activeLesson = chapter.lessons[selectedLessonIndex] ?? chapter.lessons[0];

  const markLessonStudied = async (lessonId: string) => {
    const next = new Set(studiedIds);
    next.add(lessonId);
    setStudiedIds(next);

    try {
      await fetch("/api/progress/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: chapter.id,
          lessonId,
          completedLessons: next.size,
          totalLessons: Math.max(1, chapter.lessons.length),
          minutesSpent: 2,
        }),
      });
    } catch {
      // Non-blocking progress sync
    }
  };

  return (
    <div className="space-y-6">
      {/* Chapter Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link href="/chapters">
            <ArrowLeft className="h-4 w-4" /> All Chapters
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Badge variant="gold">
            Chapter {chapter.chapter_number} of {totalChapters}
          </Badge>
          <Badge variant="secondary">Pass Target: {chapter.passing_score}/100</Badge>
          {progress?.status === "completed" && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Completed
            </Badge>
          )}
        </div>
      </div>

      <Card className="islamic-hero-pattern border-[#c59b27]/40 text-white">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#e6c86e]">
                {chapter.subtitle}
              </p>
              <CardTitle className="mt-1 text-2xl text-white sm:text-3xl">
                {chapter.title}
              </CardTitle>
              <CardDescription className="mt-2 max-w-2xl text-emerald-100/90">
                {chapter.description}
              </CardDescription>
            </div>
            <span dir="rtl" lang="ar" className="font-arabic text-3xl text-[#e6c86e]">
              {chapter.arabic_title}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {chapter.learning_objectives.map((obj, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-emerald-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#e6c86e]" /> {obj}
              </span>
            ))}
          </div>
        </CardHeader>
      </Card>

      {/* Lesson Selector Tabs */}
      {chapter.lessons.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {chapter.lessons.map((lesson, idx) => (
            <Button
              key={lesson.id}
              type="button"
              variant={idx === selectedLessonIndex ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedLessonIndex(idx)}
            >
              Lesson {idx + 1}: {lesson.title}
            </Button>
          ))}
        </div>
      )}

      {/* Active Interactive Lesson */}
      {activeLesson && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="h-5 w-5 text-[#0f5132]" />
                  {activeLesson.title}
                </CardTitle>
                <CardDescription>
                  Click any tile to listen, then practice aloud in the exercises below.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activeLesson.urdu_explanation && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowUrdu((v) => !v)}
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {showUrdu ? "Hide Urdu" : "Show Urdu"}
                  </Button>
                )}
                <AudioPlayer
                  audioUrl={activeLesson.reference_audio_url}
                  arabicText={activeLesson.arabic_title}
                  label="Listen to Lesson"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-4 text-sm leading-relaxed text-[#14261c]">
              <p>{activeLesson.explanation}</p>
              {showUrdu && activeLesson.urdu_explanation && (
                <p
                  dir="rtl"
                  lang="ur"
                  className="font-arabic mt-3 border-t border-[#e2dac4] pt-3 text-right text-lg text-[#0f5132]"
                >
                  {activeLesson.urdu_explanation}
                </p>
              )}
            </div>

            {/* Interactive Example Tiles */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeLesson.arabic_examples.map((ex, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between rounded-2xl border border-[#e2dac4] bg-white p-4 transition-all hover:border-[#c59b27]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-3xl font-bold text-[#0f5132]"
                    >
                      {ex.arabic}
                    </span>
                    <AudioPlayer
                      audioUrl={ex.audioUrl}
                      arabicText={ex.arabic}
                      label="Play"
                      compact
                    />
                  </div>
                  <div className="mt-3 space-y-0.5">
                    <p className="text-sm font-bold text-[#14261c]">{ex.name}</p>
                    <p className="text-xs font-medium text-[#526358]">{ex.transliteration}</p>
                    {ex.makhraj && (
                      <p className="text-[11px] text-[#7c5c0c]">Makhraj: {ex.makhraj}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Color-Coded Reading Drill */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f5132]">
                <Volume2 className="h-4 w-4" /> Interactive Tajweed-Highlighted Reading Strip
              </div>
              <TajweedHighlightedText
                arabicText={activeLesson.arabic_examples.map((e) => e.arabic).join(" ")}
                rules={tajweedRules}
                size="lg"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant={studiedIds.has(activeLesson.id) ? "secondary" : "default"}
                onClick={() => markLessonStudied(activeLesson.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {studiedIds.has(activeLesson.id)
                  ? "Lesson Marked Studied"
                  : "Mark Lesson as Studied"}
              </Button>
              {chapter.chapter_number < totalChapters && (
                <Button variant="outline" asChild>
                  <Link href={`/lessons/${chapter.chapter_number + 1}`}>
                    Next Chapter Preview <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <TajweedColorLegend rules={tajweedRules} />

      {/* Interactive Practice & Chapter Test Exercises */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#14261c]">
          Reading Practice &amp; Chapter Assessment
        </h2>
        {chapter.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            tajweedRules={tajweedRules}
            chapterPassingScore={chapter.passing_score}
          />
        ))}
      </div>
    </div>
  );
}
