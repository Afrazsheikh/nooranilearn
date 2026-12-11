import * as React from "react";
import { ShieldCheck } from "lucide-react";
import { PronunciationScoreCard } from "./pronunciation-score-card";
import { ReadingFeedback } from "./reading-feedback";
import type { AssessmentReportData } from "@/types";

export function AssessmentReport({
  report,
}: {
  report: AssessmentReportData;
}) {
  return (
    <div className="space-y-5">
      <PronunciationScoreCard report={report} />

      {report.teacherFeedback && (
        <div className="rounded-2xl border border-[#0f5132]/30 bg-emerald-50/70 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f5132]">
            <ShieldCheck className="h-4 w-4" /> Qualified Teacher Review Notes
          </p>
          <p className="mt-1.5 text-sm text-[#14261c]">{report.teacherFeedback}</p>
        </div>
      )}

      <ReadingFeedback report={report} />
    </div>
  );
}
