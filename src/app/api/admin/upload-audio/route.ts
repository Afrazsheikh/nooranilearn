import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase must be configured to upload reference audio." },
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

  const formData = await request.formData();
  const file = formData.get("file");
  const targetType = formData.get("targetType"); // "lesson" | "exercise" | "tajweed_rule"
  const targetId = formData.get("targetId");

  if (!(file instanceof Blob) || typeof targetType !== "string" || typeof targetId !== "string") {
    return NextResponse.json({ error: "File, targetType, and targetId are required." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = file.type || "audio/mpeg";
  const ext = mimeType.includes("wav") ? "wav" : mimeType.includes("webm") ? "webm" : "mp3";
  const path = `${targetType}/${targetId}-${Date.now()}.${ext}`;

  const admin = createAdminSupabaseClient();
  const db = admin ?? supabase;

  const { error: uploadErr } = await db.storage
    .from("curriculum-audio")
    .upload(path, buffer, { contentType: mimeType, upsert: true });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const { data: pub } = db.storage.from("curriculum-audio").getPublicUrl(path);
  const publicUrl = pub.publicUrl;

  if (targetType === "lesson") {
    await db.from("lessons").update({ reference_audio_url: publicUrl }).eq("id", targetId);
  } else if (targetType === "exercise") {
    await db.from("exercises").update({ reference_audio_url: publicUrl }).eq("id", targetId);
  } else if (targetType === "tajweed_rule") {
    await db.from("tajweed_rules").update({ audio_example_url: publicUrl }).eq("id", targetId);
  }

  return NextResponse.json({ ok: true, publicUrl });
}
