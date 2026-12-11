import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { InteractiveLessonView } from "@/components/noorani/interactive-lesson-view";
import { getCurrentStudentContext, getTajweedRules } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function LessonChapterPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const [ctx, tajweedRules] = await Promise.all([
    getCurrentStudentContext(),
    getTajweedRules(),
  ]);

  const chapter = ctx.chapters.find(
    (c) =>
      c.id === chapterId ||
      c.slug === chapterId ||
      String(c.chapter_number) === chapterId
  );

  if (!chapter) {
    notFound();
  }

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <InteractiveLessonView
        chapter={chapter}
        tajweedRules={tajweedRules}
        progress={ctx.progressMap[chapter.id]}
        totalChapters={ctx.chapters.length}
      />
    </AppShell>
  );
}
