"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { TajweedRule } from "@/types";

export function TajweedColorLegend({
  rules,
  activeRuleCode,
  onSelectRule,
  className,
}: {
  rules: TajweedRule[];
  activeRuleCode?: string | null;
  onSelectRule?: (rule: TajweedRule) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-4",
        className
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0f5132]">
          Color-Coded Tajweed Legend (Hafs &lsquo;an &lsquo;Asim)
        </span>
        <span className="text-xs text-[#526358]">
          Click any colored word or rule badge for guidance
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {rules.map((rule) => {
          const isSelected = activeRuleCode === rule.code;
          return (
            <button
              key={rule.code}
              type="button"
              onClick={() => onSelectRule?.(rule)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                isSelected
                  ? "border-[#0f5132] bg-white shadow-sm ring-2 ring-[#0f5132]/20"
                  : "border-[#e2dac4] bg-white hover:border-[#c59b27]"
              )}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: rule.color_hex }}
                aria-hidden="true"
              />
              <span className="text-[#14261c]">{rule.name}</span>
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-sm leading-none text-[#526358]"
              >
                {rule.arabic_name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
