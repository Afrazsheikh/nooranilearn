import { AppShell } from "@/components/layout/app-shell";
import { VoiceAssessmentStudio } from "@/components/noorani/voice-assessment-studio";
import { getCurrentStudentContext, getTajweedRules } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function AssessPage() {
  const [ctx, tajweedRules] = await Promise.all([
    getCurrentStudentContext(),
    getTajweedRules(),
  ]);

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <VoiceAssessmentStudio chapters={ctx.chapters} tajweedRules={tajweedRules} />
    </AppShell>
  );
}
