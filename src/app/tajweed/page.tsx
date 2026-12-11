import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioPlayer } from "@/components/noorani/audio-player";
import { TajweedColorLegend } from "@/components/noorani/tajweed-color-legend";
import { TajweedHighlightedText } from "@/components/noorani/tajweed-highlighted-text";
import { getCurrentStudentContext, getTajweedRules } from "@/lib/curriculum/repository";

export const dynamic = "force-dynamic";

export default async function TajweedReferencePage() {
  const [ctx, rules] = await Promise.all([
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
        <div>
          <Badge variant="gold">Hafs &lsquo;an &lsquo;Asim Color Standard</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-[#14261c] sm:text-3xl">
            Color-Coded Tajweed Rules Reference
          </h1>
          <p className="text-sm text-[#526358]">
            Click any highlighted Arabic word in the interactive passage below, or explore each
            verified rule card to understand how and why it applies.
          </p>
        </div>

        <TajweedColorLegend rules={rules} />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interactive Passage Explorer</CardTitle>
            <CardDescription>
              Tap any colored word to see the rule name, why it applies here, how to pronounce it,
              and hear its audio example without breaking Arabic cursive joining.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TajweedHighlightedText
              arabicText="إِنَّ مِنْ بَعْدِ مِنْ يَقُولُ أَنْتُمْ قَالَ يَدْخُلُونَ مِنْ خَوْفٍ أَحَدْ"
              rules={rules}
              size="lg"
            />
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {rules.map((rule) => (
            <Card key={rule.code} className="overflow-hidden">
              <div className="h-1.5 w-full" style={{ backgroundColor: rule.color_hex }} />
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: rule.color_hex }}
                      />
                      <CardTitle className="text-base">
                        {rule.name} ({rule.color_label})
                      </CardTitle>
                    </div>
                    <CardDescription className="mt-1">{rule.category}</CardDescription>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl font-bold"
                    style={{ color: rule.color_hex }}
                  >
                    {rule.arabic_name}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-[#14261c]">{rule.explanation}</p>
                <div className="rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-3 text-xs">
                  <p className="font-bold text-[#0f5132]">Condition:</p>
                  <p className="mt-0.5 text-[#526358]">{rule.condition_summary}</p>
                  <p className="mt-2 font-bold text-[#0f5132]">How to Pronounce:</p>
                  <p className="mt-0.5 text-[#526358]">{rule.how_to_pronounce}</p>
                </div>

                {rule.examples.length > 0 && (
                  <div className="space-y-2">
                    {rule.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2dac4] bg-white px-3 py-2"
                      >
                        <div>
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-xl font-bold"
                            style={{ color: rule.color_hex }}
                          >
                            {ex.arabic}
                          </span>
                          <p className="text-xs text-[#526358]">
                            {ex.transliteration} — {ex.note}
                          </p>
                        </div>
                        <AudioPlayer
                          audioUrl={ex.audioUrl ?? rule.audio_example_url}
                          arabicText={ex.arabic}
                          label="Play"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verification: {rule.verification_status} ({rule.teaching_standard})
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
