import * as React from "react";
import { Award, BookOpen, Flame, Mic, Sparkles } from "lucide-react";
import { cn, formatDateShort } from "@/lib/utils";
import type { AchievementItem } from "@/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  award: Award,
  flame: Flame,
  mic: Mic,
  sparkles: Sparkles,
  "book-open": BookOpen,
};

export function AchievementBadge({ item }: { item: AchievementItem }) {
  const Icon = ICON_MAP[item.icon_name] ?? Award;
  const unlocked = Boolean(item.earned_at);

  return (
    <div
      className={cn(
        "flex items-start gap-3.5 rounded-2xl border p-4 transition-all",
        unlocked
          ? "border-[#e6c86e] bg-gradient-to-br from-[#fffdf7] to-[#fbf4dc] shadow-xs"
          : "border-[#e2dac4] bg-white/60 opacity-65"
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          unlocked
            ? "bg-[#0f5132] text-[#e6c86e]"
            : "bg-[#efe9d8] text-[#526358]"
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#14261c]">{item.title}</h4>
          <span className="text-[11px] font-semibold text-[#7c5c0c]">
            {unlocked ? `Earned ${formatDateShort(item.earned_at)}` : "Locked"}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#526358]">{item.description}</p>
        {item.certificate_code && (
          <p className="mt-1.5 text-[11px] font-mono text-[#0f5132]">
            Certificate ID: {item.certificate_code}
          </p>
        )}
      </div>
    </div>
  );
}
