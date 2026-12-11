import Link from "next/link";
import { ArrowRight, BookOpen, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChapterProgress } from "./chapter-progress";
import type { Chapter, StudentProgressRecord } from "@/types";

export function LessonCard({
  chapter,
  progress,
}: {
  chapter: Chapter;
  progress?: StudentProgressRecord;
}) {
  const status = progress?.status ?? (chapter.chapter_number === 1 ? "available" : "locked");
  const isLocked = status === "locked";

  return (
    <Card className="flex flex-col justify-between transition-all hover:border-[#c59b27]/70 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="gold">Chapter {chapter.chapter_number}</Badge>
          <span
            dir="rtl"
            lang="ar"
            className="font-arabic text-xl font-bold text-[#0f5132]"
          >
            {chapter.arabic_title}
          </span>
        </div>
        <div>
          <CardTitle className="text-base">{chapter.title}</CardTitle>
          <CardDescription className="mt-1 line-clamp-2">
            {chapter.description}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <ChapterProgress
          status={status}
          bestScore={progress?.best_score ?? 0}
          passingScore={chapter.passing_score}
          attemptsCount={progress?.attempts_count ?? 0}
          completedLessons={progress?.completed_lessons ?? 0}
          totalLessons={chapter.lessons.length}
        />

        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#526358]">
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" /> {chapter.lessons.length} lesson
            {chapter.lessons.length === 1 ? "" : "s"} • ~{chapter.estimated_minutes}m
          </span>

          {isLocked ? (
            <Button size="sm" variant="outline" disabled>
              <Lock className="h-3.5 w-3.5" /> Locked
            </Button>
          ) : (
            <Button size="sm" asChild>
              <Link href={`/lessons/${chapter.chapter_number}`}>
                {status === "completed" ? "Review" : "Open Lesson"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
