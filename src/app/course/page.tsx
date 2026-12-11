import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TajweedColorLegend } from "@/components/noorani/tajweed-color-legend";
import { getCurrentStudentContext, getTajweedRules } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function CoursePage() {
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
      <div className="space-y-6">
        <Card className="islamic-hero-pattern border-[#c59b27]/40 text-white">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="gold">Structured Foundation Course</Badge>
              <span dir="rtl" lang="ar" className="font-arabic text-2xl text-[#e6c86e]">
                الْقَاعِدَةُ النُّورَانِيَّةُ
              </span>
            </div>
            <CardTitle className="text-2xl text-white sm:text-3xl">
              Noorani Qaida &amp; Foundational Tajweed
            </CardTitle>
            <CardDescription className="max-w-3xl text-emerald-100/90">
              A complete 11-chapter curriculum designed for beginners to read Arabic script
              accurately from Makharij, Harakaat, Tanween, Maddah, Sukoon, and Tashdeed through
              Noon/Meem Sakinah and integrated Quranic fluency.
            </CardDescription>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="gold" asChild>
                <Link href="/chapters">
                  Explore All 11 Chapters <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <Link href="/tajweed">
                  <GraduationCap className="h-4 w-4" /> Tajweed Rules Reference
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        <TajweedColorLegend rules={tajweedRules} />

        <div className="grid gap-4 md:grid-cols-2">
          {ctx.chapters.map((ch) => (
            <Card key={ch.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="gold">Chapter {ch.chapter_number}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" /> {ch.verification_status}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <CardTitle className="text-base">{ch.title}</CardTitle>
                  <span dir="rtl" lang="ar" className="font-arabic text-xl text-[#0f5132]">
                    {ch.arabic_title}
                  </span>
                </div>
                <CardDescription>{ch.subtitle}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-1.5 text-xs text-[#526358]">
                  {ch.learning_objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[#526358]">
                    Passing Score: <strong>{ch.passing_score}/100</strong>
                    {ch.requires_teacher_approval ? " • Teacher Sign-off" : ""}
                  </span>
                  <Button size="sm" asChild>
                    <Link href={`/lessons/${ch.chapter_number}`}>Open Chapter</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
