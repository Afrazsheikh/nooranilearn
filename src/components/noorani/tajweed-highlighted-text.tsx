"use client";

import * as React from "react";
import { BookOpen, Info, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  buildJoiningSafeSegments,
  DEFAULT_TAJWEED_RULES,
  detectTajweedSegments,
} from "@/lib/curriculum/tajweed-rules";
import { AudioPlayer } from "./audio-player";
import type { TajweedRule, TajweedSegment } from "@/types";

export interface TajweedHighlightedTextProps {
  arabicText: string;
  segments?: TajweedSegment[];
  rules?: TajweedRule[];
  size?: "md" | "lg" | "xl";
  interactive?: boolean;
  className?: string;
}

const SIZE_MAP = {
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-4xl",
  xl: "text-4xl sm:text-5xl",
};

export function TajweedHighlightedText({
  arabicText,
  segments,
  rules = DEFAULT_TAJWEED_RULES,
  size = "lg",
  interactive = true,
  className,
}: TajweedHighlightedTextProps) {
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);

  const resolvedSegments = React.useMemo(() => {
    const raw =
      segments && segments.length > 0 ? segments : detectTajweedSegments(arabicText);
    return buildJoiningSafeSegments(raw);
  }, [arabicText, segments]);

  const ruleMap = React.useMemo(() => {
    const map = new Map<string, TajweedRule>();
    for (const rule of rules) {
      map.set(rule.code, rule);
    }
    return map;
  }, [rules]);

  const selectedSegment =
    selectedIndex !== null ? resolvedSegments[selectedIndex] : null;
  const selectedRule = selectedSegment
    ? ruleMap.get(selectedSegment.ruleCode) ?? ruleMap.get("normal")
    : null;

  return (
    <div className={cn("space-y-4", className)}>
      <div
        dir="rtl"
        lang="ar"
        className={cn(
          "font-arabic rounded-2xl border border-[#e2dac4] bg-white p-5 sm:p-7 text-right shadow-xs",
          SIZE_MAP[size]
        )}
      >
        {resolvedSegments.map((seg, idx) => {
          if (seg.text.trim() === "") {
            return <React.Fragment key={idx}> </React.Fragment>;
          }

          const rule = ruleMap.get(seg.ruleCode) ?? ruleMap.get("normal");
          const color = rule?.color_hex ?? "#64748B";
          const isSelected = selectedIndex === idx;

          if (!interactive) {
            return (
              <span
                key={idx}
                style={{ color }}
                className="transition-colors"
              >
                {seg.renderText}
              </span>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(isSelected ? null : idx)}
              style={{
                color,
                textDecorationColor: isSelected ? color : `${color}55`,
              }}
              className={cn(
                "inline rounded-md px-0.5 transition-all duration-150 cursor-pointer hover:bg-[#fbf9f2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f5132]",
                isSelected && "bg-[#fbf4dc] underline decoration-2 underline-offset-8"
              )}
              title={rule ? `${rule.name} — Click for explanation` : undefined}
            >
              {seg.renderText}
            </button>
          );
        })}
      </div>

      {interactive && selectedSegment && selectedRule && (
        <div
          dir="ltr"
          className="rounded-2xl border border-[#c59b27]/50 bg-[#fbf9f2] p-5 shadow-sm transition-all"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white shadow-xs"
                style={{ backgroundColor: selectedRule.color_hex }}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-[#14261c]">
                    {selectedRule.name}
                  </h4>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-lg leading-none text-[#0f5132]"
                  >
                    {selectedRule.arabic_name}
                  </span>
                </div>
                <p className="text-xs text-[#526358]">
                  Selected word:{" "}
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-base font-bold"
                    style={{ color: selectedRule.color_hex }}
                  >
                    {selectedSegment.text}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="rounded-lg p-1.5 text-[#526358] hover:bg-white cursor-pointer"
              aria-label="Close rule details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#e2dac4] bg-white p-3.5">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0f5132]">
                <Info className="h-3.5 w-3.5" /> Why This Rule Applies
              </p>
              <p className="text-sm text-[#14261c]">
                {selectedSegment.reason || selectedRule.condition_summary}
              </p>
              <p className="mt-2 text-xs text-[#526358]">{selectedRule.explanation}</p>
            </div>

            <div className="rounded-xl border border-[#e2dac4] bg-white p-3.5">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0f5132]">
                <Sparkles className="h-3.5 w-3.5" /> How to Pronounce It
              </p>
              <p className="text-sm text-[#14261c]">{selectedRule.how_to_pronounce}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <AudioPlayer
                  arabicText={selectedSegment.text}
                  audioUrl={selectedRule.audio_example_url}
                  label="Listen to Example"
                  compact
                />
              </div>
            </div>
          </div>

          {selectedRule.examples && selectedRule.examples.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#e2dac4] bg-white p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0f5132]">
                <BookOpen className="h-3.5 w-3.5" /> Practice Examples
              </p>
              <div className="flex flex-wrap gap-3">
                {selectedRule.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl border border-[#e2dac4] bg-[#fbf9f2] px-3 py-2"
                  >
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl"
                      style={{ color: selectedRule.color_hex }}
                    >
                      {ex.arabic}
                    </span>
                    <div className="text-xs">
                      <p className="font-semibold text-[#14261c]">{ex.transliteration}</p>
                      <p className="text-[#526358]">{ex.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
