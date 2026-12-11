import * as React from "react";
import { CheckCircle2, Clock, Lock, Sparkles, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ChapterStatus } from "@/types";

export function ChapterProgress({
  status,
  bestScore,
  passingScore,
  attemptsCount,
  completedLessons,
  totalLessons,
}: {
  status: ChapterStatus;
  bestScore: number;
  passingScore: number;
  attemptsCount: number;
  completedLessons: number;
  totalLessons: number;
}) {
  const pct =
    status === "completed"
      ? 100
      : totalLessons > 0
        ? Math.min(95, Math.round((completedLessons / totalLessons) * 100))
        : 0;

  const badge = (() => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" /> Completed
          </Badge>
        );
      case "needs_improvement":
        return (
          <Badge variant="warning">
            <AlertTriangle className="h-3 w-3" /> Needs Improvement
          </Badge>
        );
      case "pending_teacher_approval":
        return (
          <Badge variant="gold">
            <Clock className="h-3 w-3" /> Pending Teacher Approval
          </Badge>
        );
      case "in_progress":
      case "available":
        return (
          <Badge variant="default">
            <Sparkles className="h-3 w-3" /> {status === "in_progress" ? "In Progress" : "Unlocked"}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Lock className="h-3 w-3" /> Locked
          </Badge>
        );
    }
  })();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {badge}
        <span className="text-xs font-medium text-[#526358]">
          Best: <strong className="text-[#14261c]">{bestScore}/100</strong> (Pass:{" "}
          {passingScore}) • Attempts: {attemptsCount}
        </span>
      </div>
      <Progress value={pct} />
    </div>
  );
}
