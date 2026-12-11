import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Mic,
  Sparkles,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AchievementBadge } from "@/components/noorani/achievement-badge";
import { LessonCard } from "@/components/noorani/lesson-card";
import { getCurrentStudentContext } from "@/lib/curriculum/repository";
import { formatMinutes } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const ctx = await getCurrentStudentContext();
  const { profile, chapters, progressMap, assessments, achievements, isAuthenticated, isSupabaseReady } = ctx;

  const completedChapters = chapters.filter(
    (c) => progressMap[c.id]?.status === "completed"
  ).length;

  const currentChapter =
    chapters.find((c) => progressMap[c.id]?.status !== "completed") ?? chapters[0];

  const overallPercent = Math.round((completedChapters / Math.max(1, chapters.length)) * 100);

  const scoredAssessments = assessments.filter((a) => a.overallScore !== null);
  const avgAccuracy =
    scoredAssessments.length > 0
      ? Math.round(
          scoredAssessments.reduce((acc, a) => acc + (a.overallScore ?? 0), 0) /
            scoredAssessments.length
        )
      : null;

  const pronScores = assessments.filter((a) => a.letterPronunciationScore !== null);
  const avgPron =
    pronScores.length > 0
      ? Math.round(
          pronScores.reduce((acc, a) => acc + (a.letterPronunciationScore ?? 0), 0) /
            pronScores.length
        )
      : null;

  const tajweedScores = assessments.filter((a) => a.tajweedScore !== null);
  const avgTajweed =
    tajweedScores.length > 0
      ? Math.round(
          tajweedScores.reduce((acc, a) => acc + (a.tajweedScore ?? 0), 0) /
            tajweedScores.length
        )
      : null;

  return (
    <AppShell
      userName={profile.full_name}
      userRole={profile.role}
      isAuthenticated={isAuthenticated}
    >
      <div className="space-y-6">
        {!isAuthenticated && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6c86e] bg-[#fbf4dc] px-4 py-3 text-xs text-[#7c5c0c]">
            <span>
              {isSupabaseReady
                ? "You are viewing the student dashboard in guest preview mode. Sign in to save recordings and progress."
                : "Running in local curriculum preview mode. Add Supabase keys in .env.local to enable persistent accounts and cloud storage."}
            </span>
            <Button size="sm" variant="default" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        )}

        {/* Hero Welcome + Continue Learning CTA */}
        <div className="islamic-hero-pattern rounded-3xl border border-[#c59b27]/40 p-6 text-white shadow-md sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-2">
              <Badge variant="gold" className="bg-[#fbf4dc] text-[#7c5c0c]">
                {profile.current_level}
              </Badge>
              <h1 className="text-2xl font-extrabold sm:text-3xl">
                Assalamu Alaikum, {profile.full_name}
              </h1>
              <p className="text-sm text-emerald-100/90">
                Current Focus:{" "}
                <strong className="text-[#e6c86e]">
                  Chapter {currentChapter.chapter_number} — {currentChapter.title}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" variant="gold" asChild>
                <Link href={`/lessons/${currentChapter.chapter_number}`}>
                  Continue Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <Link href="/assess">
                  <Mic className="h-4 w-4" /> Practice Recitation
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-100">
              <span>Overall Noorani Qaida Completion</span>
              <span>
                {completedChapters}/{chapters.length} Chapters ({overallPercent}%)
              </span>
            </div>
            <Progress
              value={overallPercent}
              className="bg-white/20"
              indicatorClassName="bg-[#e6c86e]"
            />
          </div>
        </div>

        {/* Learning Statistics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[
            {
              label: "Chapters Completed",
              value: `${completedChapters}/${chapters.length}`,
              icon: CheckCircle2,
            },
            {
              label: "Reading Accuracy",
              value: avgAccuracy !== null ? `${avgAccuracy}%` : "No attempts",
              icon: Target,
            },
            {
              label: "Pronunciation Score",
              value: avgPron !== null ? `${avgPron}/100` : "Pending",
              icon: Mic,
            },
            {
              label: "Tajweed Score",
              value: avgTajweed !== null ? `${avgTajweed}/100` : "Pending",
              icon: Sparkles,
            },
            {
              label: "Practice Time",
              value: formatMinutes(profile.total_practice_minutes),
              icon: Clock,
            },
            {
              label: "Daily Streak",
              value: `${profile.daily_streak} day${profile.daily_streak === 1 ? "" : "s"}`,
              icon: Flame,
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#526358]">{stat.label}</span>
                    <Icon className="h-4 w-4 text-[#0f5132]" />
                  </div>
                  <p className="mt-2 text-xl font-extrabold text-[#14261c]">{stat.value}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Active & Upcoming Chapters */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#14261c]">Your Learning Path</h2>
              <p className="text-xs text-[#526358]">
                Score 80/100 or receive teacher sign-off to unlock the next chapter.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/chapters">
                <BookOpen className="h-4 w-4" /> All 11 Chapters
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {chapters.slice(0, 6).map((ch) => (
              <LessonCard key={ch.id} chapter={ch} progress={progressMap[ch.id]} />
            ))}
          </div>
        </div>

        {/* Achievements & Certificates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#c59b27]" />
              Achievements &amp; Certificates
            </CardTitle>
            <CardDescription>
              Milestones earned through consistent daily recitation and teacher-verified mastery.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {achievements.length > 0 ? (
              achievements.map((item) => <AchievementBadge key={item.id} item={item} />)
            ) : (
              <p className="text-sm text-[#526358]">
                Complete Chapter 1 or submit your first recitation to start earning badges and your Noorani Qaida Certificate.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
