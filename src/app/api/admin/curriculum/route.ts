import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upsert_chapter"),
    id: z.string().uuid().optional(),
    chapter_number: z.coerce.number().int().min(1).max(100),
    title: z.string().min(2).max(200),
    arabic_title: z.string().min(1).max(200),
    subtitle: z.string().max(250).default(""),
    description: z.string().min(5).max(2000),
    passing_score: z.coerce.number().int().min(50).max(100).default(80),
    requires_teacher_approval: z.boolean().default(false),
    verification_status: z.enum(["draft", "pending_review", "verified"]).default("pending_review"),
  }),
  z.object({
    action: z.literal("upsert_tajweed_rule"),
    code: z.string().min(2).max(40),
    name: z.string().min(2).max(120),
    arabic_name: z.string().min(1).max(120),
    color_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    color_label: z.string().min(2).max(40),
    explanation: z.string().min(5).max(2000),
    how_to_pronounce: z.string().min(5).max(2000),
    condition_summary: z.string().min(3).max(1000),
    verification_status: z.enum(["draft", "pending_review", "verified"]).default("pending_review"),
  }),
  z.object({
    action: z.literal("create_exercise"),
    chapter_id: z.string().uuid(),
    prompt: z.string().min(3).max(500),
    arabic_text: z.string().min(1).max(1000),
    transliteration: z.string().max(1000).default(""),
    exercise_type: z
      .enum(["listen_repeat", "reading_practice", "tajweed_identify", "chapter_test"])
      .default("reading_practice"),
    is_chapter_test: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("update_user_role"),
    user_id: z.string().uuid(),
    role: z.enum(["student", "teacher", "admin"]),
  }),
  z.object({
    action: z.literal("assign_teacher_student"),
    teacher_id: z.string().uuid(),
    student_id: z.string().uuid(),
  }),
]);

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase must be configured to modify curriculum or user accounts." },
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
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = ActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  const db = admin ?? supabase;
  const payload = parsed.data;

  if (
    (payload.action === "update_user_role" || payload.action === "assign_teacher_student") &&
    actor.role !== "admin"
  ) {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  if (payload.action === "upsert_chapter") {
    const slug = `chapter-${payload.chapter_number}-${payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

    const { error } = await db.from("chapters").upsert(
      {
        id: payload.id,
        course_id: "11111111-1111-1111-1111-111111111111",
        chapter_number: payload.chapter_number,
        slug,
        title: payload.title,
        arabic_title: payload.arabic_title,
        subtitle: payload.subtitle,
        description: payload.description,
        passing_score: payload.passing_score,
        requires_teacher_approval: payload.requires_teacher_approval,
        verification_status: payload.verification_status,
        verified_by: payload.verification_status === "verified" ? user.id : null,
        verified_at: payload.verification_status === "verified" ? new Date().toISOString() : null,
      },
      { onConflict: "course_id,chapter_number" }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === "upsert_tajweed_rule") {
    const { error } = await db.from("tajweed_rules").upsert(
      {
        code: payload.code,
        name: payload.name,
        arabic_name: payload.arabic_name,
        category: "Configured Rule",
        color_hex: payload.color_hex,
        color_label: payload.color_label,
        explanation: payload.explanation,
        how_to_pronounce: payload.how_to_pronounce,
        condition_summary: payload.condition_summary,
        verification_status: payload.verification_status,
        verified_by: payload.verification_status === "verified" ? user.id : null,
      },
      { onConflict: "code" }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === "create_exercise") {
    const { error } = await db.from("exercises").insert({
      chapter_id: payload.chapter_id,
      exercise_order: 99,
      exercise_type: payload.exercise_type,
      prompt: payload.prompt,
      arabic_text: payload.arabic_text,
      transliteration: payload.transliteration,
      is_chapter_test: payload.is_chapter_test,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === "update_user_role") {
    const { error } = await db
      .from("profiles")
      .update({ role: payload.role })
      .eq("id", payload.user_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === "assign_teacher_student") {
    const { error } = await db.from("teacher_student_assignments").upsert(
      {
        teacher_id: payload.teacher_id,
        student_id: payload.student_id,
        assigned_by: user.id,
      },
      { onConflict: "teacher_id,student_id" }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unhandled action" }, { status: 400 });
}
