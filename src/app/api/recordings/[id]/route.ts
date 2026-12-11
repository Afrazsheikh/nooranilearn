import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  const userRes = supabase ? await supabase.auth.getUser() : null;
  const user = userRes?.data.user;

  if (!supabase || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: rec } = await supabase
    .from("audio_recordings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!rec) {
    return NextResponse.json({ error: "Recording not found or access denied" }, { status: 404 });
  }

  const admin = createAdminSupabaseClient();
  const storageClient = admin ?? supabase;
  const { data: signed, error } = await storageClient.storage
    .from("student-recordings")
    .createSignedUrl(rec.storage_path, 300);

  if (error || !signed?.signedUrl) {
    return NextResponse.json({ error: "Unable to generate playback URL" }, { status: 500 });
  }

  return NextResponse.json({ signedUrl: signed.signedUrl, recording: rec });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  const userRes = supabase ? await supabase.auth.getUser() : null;
  const user = userRes?.data.user;

  if (!supabase || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: rec } = await supabase
    .from("audio_recordings")
    .select("*")
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (!rec) {
    return NextResponse.json({ error: "Recording not found" }, { status: 404 });
  }

  await supabase.storage.from("student-recordings").remove([rec.storage_path]);
  await supabase.from("audio_recordings").delete().eq("id", id).eq("student_id", user.id);

  return NextResponse.json({ deleted: true });
}
