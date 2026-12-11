import * as React from "react";
import { cn } from "@/lib/utils";

export interface ArabicTextDisplayProps {
  text: string;
  transliteration?: string;
  fontStyle?: "naskh" | "amiri" | "scheherazade";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showTransliteration?: boolean;
}

const SIZE_CLASSES = {
  sm: "text-xl sm:text-2xl",
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-4xl",
  xl: "text-4xl sm:text-5xl",
};

const FONT_CLASSES = {
  naskh: "font-arabic",
  amiri: "font-arabic-display",
  scheherazade: "font-arabic-scheherazade",
};

export function ArabicTextDisplay({
  text,
  transliteration,
  fontStyle = "naskh",
  size = "lg",
  className,
  showTransliteration = true,
}: ArabicTextDisplayProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p
        dir="rtl"
        lang="ar"
        className={cn(
          "tracking-normal text-[#14261c] select-text",
          FONT_CLASSES[fontStyle],
          SIZE_CLASSES[size]
        )}
      >
        {text}
      </p>
      {showTransliteration && transliteration && (
        <p dir="ltr" className="text-sm font-medium text-[#526358]">
          {transliteration}
        </p>
      )}
    </div>
  );
}
