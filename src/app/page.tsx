import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Mic,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TajweedHighlightedText } from "@/components/noorani/tajweed-highlighted-text";
import { TajweedColorLegend } from "@/components/noorani/tajweed-color-legend";
import { DEFAULT_TAJWEED_RULES } from "@/lib/curriculum/tajweed-rules";
import { NOORANI_CHAPTERS } from "@/lib/curriculum/noorani-data";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fbf9f2]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e2dac4] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f5132] text-[#e6c86e]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-extrabold text-[#0f5132]">
                Noorani Qaida Academy
              </span>
              <span dir="rtl" lang="ar" className="font-arabic block text-xs leading-none text-[#c59b27]">
                الْقَاعِدَةُ النُّورَانِيَّةُ
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-[#14261c] md:flex">
            <Link href="/course" className="hover:text-[#0f5132]">
              Curriculum
            </Link>
            <Link href="/tajweed" className="hover:text-[#0f5132]">
              Tajweed Rules
            </Link>
            <Link href="/assess" className="hover:text-[#0f5132]">
              Voice Assessment
            </Link>
            <Link href="/assistant" className="hover:text-[#0f5132]">
              AI Assistant
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard">Student Portal</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="islamic-hero-pattern relative overflow-hidden border-b border-[#c59b27]/30 py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="gold" className="bg-[#fbf4dc]/95 text-[#7c5c0c]">
              <Sparkles className="h-3.5 w-3.5" /> Authentic Noorani Qaida + Phoneme-Level AI &amp; Teacher Review
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Learn Arabic Reading,{" "}
              <span className="text-[#e6c86e]">Noorani Qaida</span> &amp;{" "}
              <span className="text-[#e6c86e]">Tajweed</span> with Confidence
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Master individual Arabic letters, Harakaat (Zabar, Zer, Pesh), Sukoon, Tashdeed,
              and color-coded Tajweed rules step by step—supported by live voice recording,
              phoneme-level feedback, and qualified teacher verification.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" variant="gold" asChild>
                <Link href="/lessons/1">
                  Start Chapter 1 Free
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
                  <Mic className="h-4 w-4" /> Try Voice Assessment
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-5 pt-3 text-xs font-medium text-emerald-100/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#e6c86e]" /> 11 Structured Noorani Chapters
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#e6c86e]" /> RTL-Safe Color-Coded Tajweed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#e6c86e]" /> Honest Teacher-Verified Scoring
              </span>
            </div>
          </div>

          {/* Interactive Tajweed Showcase Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#e6c86e]/40 bg-[#fbf9f2] p-5 text-[#14261c] shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0f5132]">
                  Interactive Color-Coded Tajweed Preview
                </span>
                <Badge variant="gold">Tap any word</Badge>
              </div>
              <TajweedHighlightedText
                arabicText="مِنْ بَعْدِ مِنْ يَقُولُ أَنْتُمْ قُلْ هُوَ اللَّهُ أَحَدْ"
                rules={DEFAULT_TAJWEED_RULES}
                size="md"
              />
              <p className="mt-3 text-xs text-[#526358]">
                Click any colored Arabic word above to inspect its Tajweed rule, Makhraj explanation,
                and pronunciation audio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <Badge variant="secondary">Built for Real Mastery</Badge>
          <h2 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
            Every Tool Needed for Accurate Quranic Reading
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Mic,
              title: "AI Voice Reading Assessment",
              desc: "Record Arabic letters, Harakaat, and Tajweed drills directly in your browser. Phoneme-level analysis flags mispronounced letters or queues uncertain rules for teacher review.",
            },
            {
              icon: Palette,
              title: "Color-Coded Tajweed Engine",
              desc: "Ghunnah, Ikhfa, Idgham, Iqlab, Madd, and Qalqalah are highlighted without breaking Arabic cursive joining or Harakaat alignment.",
            },
            {
              icon: BookOpen,
              title: "11-Chapter Noorani Qaida",
              desc: "Progress from Huroof Mufradat and Murakkabat through Harakaat, Tanween, Maddah, Sukoon, Tashdeed, Noon/Meem Sakin, and complete revision.",
            },
            {
              icon: ShieldCheck,
              title: "Smart Progression & Teacher Approval",
              desc: "Chapters unlock upon passing (80/100 default) and qualified teacher sign-off where required—never unlocking on unreliable scores.",
            },
            {
              icon: Bot,
              title: "Curriculum-Grounded AI Tutor",
              desc: "Ask questions about Makharij, Harakaat, and Tajweed in simple English or Urdu, grounded strictly in verified lesson material.",
            },
            {
              icon: Award,
              title: "Student & Teacher Portals",
              desc: "Track weak letters, streaks, and scores over time while teachers listen to student recordings, override scores, and verify curriculum.",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card key={idx} className="transition-all hover:border-[#c59b27]">
                <CardHeader>
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f5132]/10 text-[#0f5132]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription>{item.desc}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Tajweed Legend + Curriculum Snapshot */}
      <section className="islamic-pattern-subtle border-y border-[#e2dac4] py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <TajweedColorLegend rules={DEFAULT_TAJWEED_RULES} />

          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-[#14261c]">
                  11-Chapter Noorani Qaida Curriculum
                </h2>
                <p className="text-sm text-[#526358]">
                  Structured progression reviewed and editable by qualified Quran teachers.
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/chapters">View All 11 Chapters</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {NOORANI_CHAPTERS.slice(0, 6).map((ch) => (
                <Card key={ch.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="gold">Chapter {ch.chapter_number}</Badge>
                      <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#0f5132]">
                        {ch.arabic_title}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-base">{ch.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{ch.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="secondary" asChild>
                      <Link href={`/lessons/${ch.chapter_number}`}>
                        Preview Chapter <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b3b24] py-10 text-emerald-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <p className="font-bold text-white">Noorani Qaida &amp; Tajweed Academy</p>
            <p className="text-xs text-emerald-200/80">
              Curriculum verified against standard Noorani Qaida &amp; Hafs &lsquo;an &lsquo;Asim principles.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link href="/course" className="hover:text-[#e6c86e]">Course</Link>
            <Link href="/tajweed" className="hover:text-[#e6c86e]">Tajweed Guide</Link>
            <Link href="/assess" className="hover:text-[#e6c86e]">Assessment</Link>
            <Link href="/login" className="hover:text-[#e6c86e]">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
