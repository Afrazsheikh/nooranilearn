import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

const LessonProgressSchema = z.object({
  chapterId: z.string().min(1),
  lessonId: z.string().min(1),
  completedLessons: z.number().int().min(0).max(50),
  totalLessons: z.number().int().min(1).max(50),
  minutesSpent: z.number().int().min(1).max(120).default(2),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview" });
  }

  const supabase = await createServerSupabaseClient();
  const userRes = supabase ? await supabase.auth.getUser() : null;
  const user = userRes?.data.user;

  if (!supabase || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = LessonProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const db = admin ?? supabase;

  const { data: existing } = await db
    .from("student_progress")
    .select("*")
    .eq("student_id", user.id)
    .eq("chapter_id", parsed.data.chapterId)
    .maybeSingle();

  await db.from("student_progress").upsert(
    {
      student_id: user.id,
      chapter_id: parsed.data.chapterId,
      status:
        existing?.status === "completed"
          ? "completed"
          : existing?.status === "pending_teacher_approval"
            ? "pending_teacher_approval"
            : "in_progress",
      completed_lessons: Math.max(
        existing?.completed_lessons ?? 0,
        parsed.data.completedLessons
      ),
      total_lessons: parsed.data.totalLessons,
      last_lesson_id: parsed.data.lessonId,
      practice_minutes: (existing?.practice_minutes ?? 0) + parsed.data.minutesSpent,
      unlocked_at: existing?.unlocked_at ?? new Date().toISOString(),
    },
    { onConflict: "student_id,chapter_id" }
  );

  const { data: prof } = await db
    .from("profiles")
    .select("total_practice_minutes, daily_streak, longest_streak, last_practice_date")
    .eq("id", user.id)
    .maybeSingle();

  const today = new Date().toISOString().slice(0, 10);
  const lastDate = prof?.last_practice_date;
  let newStreak = prof?.daily_streak ?? 0;
  if (lastDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    newStreak = lastDate === yesterday ? newStreak + 1 : 1;
  }

  await db
    .from("profiles")
    .update({
      total_practice_minutes: (prof?.total_practice_minutes ?? 0) + parsed.data.minutesSpent,
      daily_streak: newStreak,
      longest_streak: Math.max(prof?.longest_streak ?? 0, newStreak),
      last_practice_date: today,
    })
    .eq("id", user.id);

  return NextResponse.json({ ok: true });
}
