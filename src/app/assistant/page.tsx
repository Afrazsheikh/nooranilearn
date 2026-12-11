import { AppShell } from "@/components/layout/app-shell";
import { LearningAssistantChat } from "@/components/noorani/learning-assistant-chat";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  const ctx = await getCurrentStudentContext();

  return (
    <AppShell
      userName={ctx.profile.full_name}
      userRole={ctx.profile.role}
      isAuthenticated={ctx.isAuthenticated}
    >
      <LearningAssistantChat />
    </AppShell>
  );
}
