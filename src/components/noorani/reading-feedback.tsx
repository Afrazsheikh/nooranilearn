import * as React from "react";
import { AlertTriangle, CheckCircle2, Compass, Lightbulb, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AssessmentReportData } from "@/types";

export function ReadingFeedback({ report }: { report: AssessmentReportData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Correct Segments & Mispronounced Letters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Reading Accuracy Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Read Correctly
            </p>
            {report.correctSegments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {report.correctSegments.map((seg, i) => (
                  <span
                    key={i}
                    dir="rtl"
                    lang="ar"
                    className="font-arabic rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1 text-xl text-emerald-900"
                  >
                    {seg.text}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#526358]">
                Awaiting detailed phoneme confirmation or teacher verification.
              </p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-700">
              Incorrect Words &amp; Letters to Refine
            </p>
            {report.incorrectWords.length > 0 || report.mispronouncedLetters.length > 0 ? (
              <div className="space-y-2">
                {report.incorrectWords.map((item, idx) => (
                  <div
                    key={`w-${idx}`}
                    className="rounded-xl border border-red-200 bg-red-50/70 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span dir="rtl" lang="ar" className="font-arabic text-xl text-red-900">
                        {item.word}
                      </span>
                      <Badge variant="danger">Needs Practice</Badge>
                    </div>
                    <p className="mt-1 text-xs text-red-800">{item.feedback}</p>
                  </div>
                ))}
                {report.mispronouncedLetters.map((item, idx) => (
                  <div
                    key={`l-${idx}`}
                    className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span dir="rtl" lang="ar" className="font-arabic text-xl text-amber-950">
                        {item.letter}
                      </span>
                      <Badge variant="warning">{item.confidence}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-amber-900">
                      <strong>Makhraj:</strong> {item.expectedMakhraj}
                    </p>
                    <p className="text-xs text-[#526358]">{item.observedIssue}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#526358]">
                No mispronounced words flagged by the automated check.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tajweed Rules & Pronunciation How-To */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-[#c59b27]" />
            Tajweed Rules &amp; How to Improve
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#0f5132]">
              Tajweed Checkpoints
            </p>
            {report.missedTajweedRules.length > 0 ? (
              <div className="space-y-2">
                {report.missedTajweedRules.map((rule, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#14261c]">{rule.ruleName}</span>
                      <div className="flex items-center gap-2">
                        <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#0f5132]">
                          {rule.locationText}
                        </span>
                        <Badge
                          variant={rule.status === "needs_teacher_review" ? "warning" : "danger"}
                        >
                          {rule.status === "needs_teacher_review"
                            ? "Needs teacher review"
                            : "Missed"}
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[#526358]">{rule.reason}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#526358]">No missed Tajweed rules reported.</p>
            )}
          </div>

          {report.pronunciationGuides.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0f5132]">
                <Compass className="h-3.5 w-3.5" /> How to Pronounce Correctly
              </p>
              <div className="space-y-2">
                {report.pronunciationGuides.slice(0, 4).map((guide, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#e2dac4] bg-white p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#0f5132]">
                        {guide.word}
                      </span>
                      <span className="font-semibold text-[#526358]">
                        {guide.transliteration}
                      </span>
                    </div>
                    <p className="mt-1 text-[#14261c]">{guide.howToPronounce}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.improvementAreas.length > 0 && (
            <div className="rounded-xl border border-[#e2dac4] bg-[#f4efe2] p-3.5">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0f5132]">
                <Lightbulb className="h-3.5 w-3.5" /> Focus Areas
              </p>
              <ul className="list-disc space-y-1 pl-4 text-xs text-[#14261c]">
                {report.improvementAreas.map((area, i) => (
                  <li key={i}>{area}</li>
                ))}
              </ul>
            </div>
          )}

          {report.recommendedPracticeNote && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
              <p className="mb-1 flex items-center gap-1.5 font-bold">
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" /> Recommended Next Exercise
              </p>
              <p>{report.recommendedPracticeNote}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
