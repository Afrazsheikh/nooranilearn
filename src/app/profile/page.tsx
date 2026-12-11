import { AppShell } from "@/components/layout/app-shell";
import { ProfileSettingsForm, type SavedRecordingSummary } from "@/components/noorani/profile-settings-form";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const ctx = await getCurrentStudentContext();
  let recordings: SavedRecordingSummary[] = [];

  if (isSupabaseConfigured() && ctx.isAuthenticated) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("audio_recordings")
        .select("id, expected_arabic_text, duration_seconds, created_at")
        .eq("student_id", ctx.profile.id)
        .order("created_at", { ascending: false })
        .limit(25);
      recordings = (data ?? []) as SavedRecordingSummary[];
    }
  }

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <ProfileSettingsForm
        profile={ctx.profile}
        isAuthenticated={ctx.isAuthenticated}
        recordings={recordings}
      />
    </AppShell>
  );
}
