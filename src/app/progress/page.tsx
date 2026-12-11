import Link from "next/link";
import { AlertTriangle, Clock, FileCheck, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChapterProgress } from "@/components/noorani/chapter-progress";
import { AssessmentReport } from "@/components/noorani/assessment-report";
import { StudentProgressChart } from "@/components/noorani/student-progress-chart";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";
import { formatDateShort, formatMinutes } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const ctx = await getCurrentStudentContext();
  const { profile, chapters, progressMap, assessments, isAuthenticated } = ctx;

  const chartData = assessments
    .filter((a) => a.overallScore !== null)
    .slice()
    .reverse()
    .map((a, idx) => ({
      label: `#${idx + 1}`,
      score: a.overallScore ?? 0,
      tajweedScore: a.tajweedScore,
    }));

  // Aggregate weak letters & repeated issues across assessment history
  const weakLetterCounts = new Map<string, number>();
  const repeatedRuleCounts = new Map<string, number>();
  for (const a of assessments) {
    for (const ml of a.mispronouncedLetters) {
      weakLetterCounts.set(ml.letter, (weakLetterCounts.get(ml.letter) ?? 0) + 1);
    }
    for (const mr of a.missedTajweedRules) {
      if (mr.status === "missed") {
        repeatedRuleCounts.set(mr.ruleName, (repeatedRuleCounts.get(mr.ruleName) ?? 0) + 1);
      }
    }
  }

  return (
    <AppShell
      userName={profile.full_name}
      userRole={profile.role}
      isAuthenticated={isAuthenticated}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="gold">Analytics &amp; Detailed Reports</Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
              Student Progress &amp; Reports
            </h1>
            <p className="text-sm text-[#526358]">
              Review chapter-by-chapter scores, reading accuracy trends, weak letters, and saved assessment reports.
            </p>
          </div>
          <Button asChild>
            <Link href="/assess">New Reading Assessment</Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526358]">
                <Clock className="h-4 w-4 text-[#0f5132]" /> Total Time Spent
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#14261c]">
                {formatMinutes(profile.total_practice_minutes)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526358]">
                <FileCheck className="h-4 w-4 text-[#0f5132]" /> Total Assessments
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#14261c]">
                {assessments.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526358]">
                <TrendingUp className="h-4 w-4 text-[#0f5132]" /> Daily Streak
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#14261c]">
                {profile.daily_streak} days (Best: {profile.longest_streak})
              </p>
            </CardContent>
          </Card>
        </div>

        <StudentProgressChart data={chartData} />

        {/* Weak Letters & Repeated Mistakes */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-[#c59b27]" />
                Weak Letters to Practice
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weakLetterCounts.size === 0 ? (
                <p className="text-sm text-[#526358]">
                  No weak letters flagged yet. Complete voice assessments to track letter-level patterns.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {Array.from(weakLetterCounts.entries()).map(([letter, count]) => (
                    <div
                      key={letter}
                      className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5"
                    >
                      <span dir="rtl" lang="ar" className="font-arabic text-xl text-amber-950">
                        {letter}
                      </span>
                      <span className="text-xs font-semibold text-amber-800">×{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Frequently Repeated Tajweed Mistakes</CardTitle>
            </CardHeader>
            <CardContent>
              {repeatedRuleCounts.size === 0 ? (
                <p className="text-sm text-[#526358]">
                  No repeated Tajweed errors logged yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {Array.from(repeatedRuleCounts.entries()).map(([rule, count]) => (
                    <Badge key={rule} variant="warning">
                      {rule} ({count}×)
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chapter-Wise Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Chapter-Wise Scores &amp; Progression</CardTitle>
            <CardDescription>
              All 11 Noorani Qaida chapters with attempt counts and verification status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {chapters.map((ch) => {
              const prog = progressMap[ch.id];
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#0f5132]">
                        Chapter {ch.chapter_number}
                      </span>
                      <h4 className="text-sm font-bold text-[#14261c]">{ch.title}</h4>
                    </div>
                    <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#0f5132]">
                      {ch.arabic_title}
                    </span>
                  </div>
                  <ChapterProgress
                    status={prog?.status ?? "locked"}
                    bestScore={prog?.best_score ?? 0}
                    passingScore={ch.passing_score}
                    attemptsCount={prog?.attempts_count ?? 0}
                    completedLessons={prog?.completed_lessons ?? 0}
                    totalLessons={ch.lessons.length}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Latest Detailed Assessment Report */}
        {assessments.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#14261c]">
              Latest Assessment Report ({formatDateShort(assessments[0].createdAt)})
            </h2>
            <AssessmentReport report={assessments[0]} />
          </div>
        )}
      </div>
    </AppShell>
  );
}
