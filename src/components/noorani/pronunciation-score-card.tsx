import * as React from "react";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, getScoreTone } from "@/lib/utils";
import type { AssessmentReportData } from "@/types";

function ScoreBar({ label, score }: { label: string; score: number | null }) {
  const tone = getScoreTone(score);
  const indicatorClass =
    tone === "green"
      ? "bg-emerald-600"
      : tone === "yellow"
        ? "bg-amber-500"
        : tone === "red"
          ? "bg-red-600"
          : "bg-slate-300";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[#14261c]">{label}</span>
        <span className="font-bold text-[#0f5132]">
          {score !== null ? `${score}/100` : "Needs teacher review"}
        </span>
      </div>
      <Progress value={score ?? 0} indicatorClassName={indicatorClass} />
    </div>
  );
}

export function PronunciationScoreCard({
  report,
  className,
}: {
  report: AssessmentReportData;
  className?: string;
}) {
  const overall = report.teacherOverrideScore ?? report.overallScore;
  const tone = getScoreTone(overall);
  const needsTeacher =
    report.evaluationStatus === "needs_teacher_review" || overall === null;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="border-b border-[#e2dac4] bg-[#fbf9f2]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              {needsTeacher ? (
                <Clock className="h-5 w-5 text-amber-600" />
              ) : tone === "green" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600" />
              )}
              Pronunciation Score Breakdown
            </CardTitle>
            <p className="mt-1 text-xs text-[#526358]">
              Engine: {report.providerName} • Confidence: {report.confidenceLevel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {needsTeacher && (
              <Badge variant="warning">Needs Teacher Review</Badge>
            )}
            <div
              className={cn(
                "rounded-2xl border px-4 py-2 text-center",
                tone === "green"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : tone === "yellow"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : tone === "red"
                      ? "border-red-200 bg-red-50 text-red-900"
                      : "border-[#e2dac4] bg-white text-[#14261c]"
              )}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide opacity-75">
                Overall Score
              </div>
              <div className="text-2xl font-extrabold">
                {overall !== null ? `${overall}/100` : "Pending"}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
        <ScoreBar label="Letter Pronunciation (Makharij)" score={report.letterPronunciationScore} />
        <ScoreBar label="Harakaat Accuracy" score={report.harakaatScore} />
        <ScoreBar label="Tajweed Application" score={report.tajweedScore} />
        <ScoreBar label="Reading Fluency" score={report.fluencyScore} />
      </CardContent>
    </Card>
  );
}
