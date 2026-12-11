import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { AdminManagementConsole } from "@/components/noorani/admin-management-console";
import { getCurrentStudentContext, getTajweedRules } from "@/lib/curriculum/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [ctx, tajweedRules] = await Promise.all([
    getCurrentStudentContext(),
    getTajweedRules(),
  ]);

  let users: UserProfile[] = [];
  if (isSupabaseConfigured() && ctx.isAuthenticated && ctx.profile.role === "admin") {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      users = (data ?? []) as UserProfile[];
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
          <Badge variant="gold">Curriculum &amp; Platform Administration</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#526358]">
            Manage verified Noorani Qaida chapters, exercises, reference audio, color-coded Tajweed rules, and user permissions.
          </p>
        </div>

        {ctx.profile.role !== "admin" ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Admin permissions are enforced server-side. Sign in with an <strong>admin</strong>{" "}
            account to edit curriculum, configure Tajweed colors, or manage accounts.
          </div>
        ) : (
          <AdminManagementConsole
            chapters={ctx.chapters}
            tajweedRules={tajweedRules}
            users={users}
          />
        )}
      </div>
    </AppShell>
  );
}
