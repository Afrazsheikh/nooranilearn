"use client";

import * as React from "react";
import { Pause, Play, Volume2 } from "lucide-react";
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
  const [rate, setRate] = React.useState<0.75 | 1>(1);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePlay = async () => {
    setStatusMessage(null);

    if (isPlaying) {
      audioRef.current?.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }

    if (audioUrl) {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio(audioUrl);
          audioRef.current.onended = () => setIsPlaying(false);
          audioRef.current.onerror = () => {
            setIsPlaying(false);
            setStatusMessage("Unable to play uploaded audio file.");
          };
        }
        audioRef.current.playbackRate = rate;
        setIsPlaying(true);
        await audioRef.current.play();
        return;
      } catch {
        setIsPlaying(false);
      }
    }

    // Fallback to device Arabic speech synthesis when teacher audio file is not yet uploaded
    if (arabicText && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(arabicText);
      utterance.lang = "ar-SA";
      utterance.rate = rate === 0.75 ? 0.65 : 0.85;
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => {
        setIsPlaying(false);
        setStatusMessage("Arabic voice playback unavailable in this browser.");
      };
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
      return;
    }

    setStatusMessage("Reference teacher recording not uploaded yet.");
  };

  if (compact) {
    return (
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={handlePlay}
        className={className}
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#0f5132]" />}
        {isPlaying ? "Stop" : label}
      </Button>
    );
  }

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <Button type="button" variant="secondary" onClick={handlePlay}>
        {isPlaying ? (
          <>
            <Pause className="h-4 w-4 text-[#0f5132]" />
            Pause Audio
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
          Preview synthesis (upload teacher audio in Admin)
        </span>
      )}
      {statusMessage && (
        <span className="text-xs text-amber-700">{statusMessage}</span>
      )}
    </div>
  );
}
