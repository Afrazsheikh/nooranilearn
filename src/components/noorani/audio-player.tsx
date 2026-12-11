"use client";

import * as React from "react";
import { Loader2, Pause, Play, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AudioPlayerProps {
  audioUrl?: string | null;
  arabicText?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AudioPlayer({
  audioUrl,
  arabicText,
  label = "Listen to Pronunciation",
  compact = false,
  className,
}: AudioPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [rate, setRate] = React.useState<0.75 | 1>(1);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const stopPlayback = React.useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback, audioUrl, arabicText]);

  const speakWithBrowserFallback = (text: string): boolean => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
    if (!arabicVoice) {
      return false;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = arabicVoice.lang;
    utterance.voice = arabicVoice;
    utterance.rate = rate === 0.75 ? 0.65 : 0.85;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => {
      setIsPlaying(false);
      setStatusMessage("Arabic voice playback unavailable in this browser.");
    };
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
    return true;
  };

  const playUrl = async (src: string, fallbackArabic?: string) => {
    setIsLoading(true);
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(src);
      audio.playbackRate = rate;
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setIsLoading(false);
      };
      audio.onerror = () => {
        setIsLoading(false);
        setIsPlaying(false);
        if (fallbackArabic && speakWithBrowserFallback(fallbackArabic)) {
          return;
        }
        setStatusMessage("Unable to play Arabic audio. Check connection or upload teacher audio.");
      };

      await audio.play();
      setIsLoading(false);
      setIsPlaying(true);
    } catch {
      setIsLoading(false);
      setIsPlaying(false);
      if (fallbackArabic && speakWithBrowserFallback(fallbackArabic)) {
        return;
      }
      setStatusMessage("Click again to allow audio playback.");
    }
  };

  const handlePlay = async () => {
    setStatusMessage(null);

    if (isPlaying || isLoading) {
      stopPlayback();
      return;
    }

    if (audioUrl) {
      await playUrl(audioUrl, arabicText);
      return;
    }

    if (arabicText) {
      const ttsUrl = `/api/tts?text=${encodeURIComponent(arabicText)}&slow=${rate === 0.75 ? "1" : "0"}`;
      await playUrl(ttsUrl, arabicText);
      return;
    }

    setStatusMessage("Reference teacher recording not uploaded yet.");
  };

  if (compact) {
    return (
      <div className={cn("inline-flex items-center gap-1.5", className)}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handlePlay}
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f5132]" />
          ) : isPlaying ? (
            <Pause className="h-3.5 w-3.5 text-[#0f5132]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#0f5132]" />
          )}
          {isLoading ? "Loading..." : isPlaying ? "Stop" : label}
        </Button>
        {statusMessage && (
          <span className="text-[11px] text-amber-700">{statusMessage}</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <Button type="button" variant="secondary" onClick={handlePlay}>
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-[#0f5132]" />
            Loading Audio...
          </>
        ) : isPlaying ? (
          <>
            <Pause className="h-4 w-4 text-[#0f5132]" />
            Stop Audio
          </>
        ) : (
          <>
            <Play className="h-4 w-4 text-[#0f5132]" />
            {label}
          </>
        )}
      </Button>
      <button
        type="button"
        onClick={() => setRate((r) => (r === 1 ? 0.75 : 1))}
        className="rounded-xl border border-[#e2dac4] bg-white px-2.5 py-2 text-xs font-semibold text-[#526358] hover:bg-[#f4efe2] cursor-pointer"
        title="Toggle slow recitation speed"
      >
        {rate === 0.75 ? "0.75× Slow" : "1.0× Normal"}
      </button>
      {!audioUrl && (
        <span className="text-[11px] text-[#526358]">
          Arabic AI voice (or upload teacher audio in Admin)
        </span>
      )}
      {statusMessage && (
        <span className="text-xs text-amber-700">{statusMessage}</span>
      )}
    </div>
  );
}
