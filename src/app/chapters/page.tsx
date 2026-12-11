import { AppShell } from "@/components/layout/app-shell";
import { LessonCard } from "@/components/noorani/lesson-card";
import { Badge } from "@/components/ui/badge";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function ChaptersPage() {
  const ctx = await getCurrentStudentContext();

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Badge variant="gold">11-Chapter Curriculum</Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
              Noorani Qaida Chapters
            </h1>
            <p className="text-sm text-[#526358]">
              Complete each chapter&apos;s interactive lesson and pass the reading evaluation
              (default 80/100) to unlock the next chapter.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ctx.chapters.map((chapter) => (
            <LessonCard
              key={chapter.id}
              chapter={chapter}
              progress={ctx.progressMap[chapter.id]}
            />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
