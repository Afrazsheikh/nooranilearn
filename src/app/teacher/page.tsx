import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { TeacherReviewConsole, type TeacherReviewQueueItem } from "@/components/noorani/teacher-review-console";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const ctx = await getCurrentStudentContext();
  const assignedStudents: Array<{
    id: string;
    full_name: string;
    email: string;
    current_level: string;
  }> = [];
  const queue: TeacherReviewQueueItem[] = [];

  if (isSupabaseConfigured() && ctx.isAuthenticated && (ctx.profile.role === "teacher" || ctx.profile.role === "admin")) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data: students } = await supabase
        .from("profiles")
        .select("id, full_name, email, current_level")
        .eq("role", "student")
        .limit(50);

      for (const st of students ?? []) {
        assignedStudents.push(st);
      }

      const { data: rows } = await supabase
        .from("assessment_results")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40);

      const studentMap = new Map(assignedStudents.map((s) => [s.id, s]));
      const chapterMap = new Map(ctx.chapters.map((c) => [c.id, c.title]));

      for (const r of rows ?? []) {
        const st = studentMap.get(r.student_id);
        queue.push({
          id: r.id,
          studentId: r.student_id,
          studentName: st?.full_name ?? "Student",
          studentEmail: st?.email ?? "",
          chapterId: r.chapter_id,
          chapterTitle: r.chapter_id ? chapterMap.get(r.chapter_id) ?? "Chapter" : "Free Reading",
          recordingId: r.recording_id,
          expectedArabicText: r.expected_arabic_text,
          evaluationStatus: r.evaluation_status,
          overallScore: r.overall_score,
          providerName: r.provider_name,
          createdAt: r.created_at,
        });
      }
    }
  }

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <div className="space-y-6">
        <div>
          <Badge variant="gold">Qualified Teacher Portal</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
            Teacher Review &amp; Student Oversight
          </h1>
          <p className="text-sm text-[#526358]">
            Listen to student recordings, verify Makharij &amp; Tajweed scores, and approve chapter progression.
          </p>
        </div>

        {ctx.profile.role !== "teacher" && ctx.profile.role !== "admin" ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            This portal is restricted to accounts with the <strong>teacher</strong> or{" "}
            <strong>admin</strong> role. Sign in with a teacher account or assign the role in Supabase.
          </div>
        ) : (
          <TeacherReviewConsole queue={queue} assignedStudents={assignedStudents} />
        )}
      </div>
    </AppShell>
  );
}
