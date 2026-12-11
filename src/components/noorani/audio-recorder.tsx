"use client";

import * as React from "react";
import { Loader2, Mic, RotateCcw, Send, Square, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface RecordedAudioPayload {
  blob: Blob;
  mimeType: string;
  durationSeconds: number;
  objectUrl: string;
}

export interface AudioRecorderProps {
  onSubmitRecording?: (payload: RecordedAudioPayload) => Promise<void> | void;
  isSubmitting?: boolean;
  submitLabel?: string;
  className?: string;
}

export function AudioRecorder({
  onSubmitRecording,
  isSubmitting = false,
  submitLabel = "Analyze Reading",
  className,
}: AudioRecorderProps) {
  const [permissionState, setPermissionState] = React.useState<"idle" | "granted" | "denied">("idle");
  const [isRecording, setIsRecording] = React.useState(false);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [recording, setRecording] = React.useState<RecordedAudioPayload | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [levelBars, setLevelBars] = React.useState<number[]>(Array(16).fill(12));

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const chunksRef = React.useRef<BlobPart[]>([]);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = React.useRef<number>(0);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const rafRef = React.useRef<number | null>(null);

  const cleanupStreams = React.useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
  }, []);

  React.useEffect(() => {
    return () => {
      cleanupStreams();
      if (recording?.objectUrl) URL.revokeObjectURL(recording.objectUrl);
    };
  }, [cleanupStreams, recording?.objectUrl]);

  const startRecording = async () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      setPermissionState("granted");
      streamRef.current = stream;

      // Live Web Audio API waveform meter
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const next = Array.from({ length: 16 }, (_, i) => {
            const val = dataArray[i] ?? 0;
            return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
          });
          setLevelBars(next);
          rafRef.current = requestAnimationFrame(updateBars);
        };
        updateBars();
      }

      const preferredType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType: preferredType });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const duration = Math.max(
          0.5,
          Number(((Date.now() - startTimeRef.current) / 1000).toFixed(1))
        );
        const blob = new Blob(chunksRef.current, { type: preferredType });
        const objectUrl = URL.createObjectURL(blob);
        setRecording({
          blob,
          mimeType: preferredType,
          durationSeconds: duration,
          objectUrl,
        });
        setLevelBars(Array(16).fill(12));
        cleanupStreams();
      };

      mediaRecorderRef.current = recorder;
      startTimeRef.current = Date.now();
      setElapsedSeconds(0);
      setRecording(null);
      recorder.start(200);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);
    } catch {
      setPermissionState("denied");
      setErrorMsg(
        "Microphone permission was denied or unavailable. Please enable microphone access in browser settings."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const discardRecording = () => {
    if (recording?.objectUrl) URL.revokeObjectURL(recording.objectUrl);
    setRecording(null);
    setElapsedSeconds(0);
    setErrorMsg(null);
  };

  const handleSubmit = async () => {
    if (!recording || !onSubmitRecording) return;
    await onSubmitRecording(recording);
  };

  const formattedTime = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(
    elapsedSeconds % 60
  ).padStart(2, "0")}`;

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-5 space-y-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#0f5132]/10 text-[#0f5132]">
            {isRecording && (
              <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#dc2626]/30" />
            )}
            <Mic className={cn("h-5 w-5", isRecording && "text-[#dc2626]")} />
          </div>
          <div>
            <p className="text-sm font-bold text-[#14261c]">
              {isRecording
                ? "Recording your Arabic recitation..."
                : recording
                  ? "Recording ready for review"
                  : "Record Your Reading"}
            </p>
            <p className="text-xs text-[#526358]">
              {isRecording
                ? `Elapsed: ${formattedTime} • Speak clearly near your microphone`
                : recording
                  ? `Duration: ${recording.durationSeconds}s • Play back or submit for assessment`
                  : permissionState === "denied"
                    ? "Microphone blocked — grant permission to record"
                    : "Click Start Recording and read the Arabic text aloud"}
            </p>
          </div>
        </div>

        {/* Live Web Audio Level Visualizer */}
        <div className="flex h-10 items-center gap-1 px-2" aria-hidden="true">
          {levelBars.map((height, i) => (
            <span
              key={i}
              className={cn(
                "w-1.5 rounded-full transition-all duration-75",
                isRecording ? "bg-[#0f5132]" : "bg-[#d8ceb4]"
              )}
              style={{ height: `${Math.max(18, height)}%` }}
            />
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!isRecording && !recording && (
          <Button type="button" onClick={startRecording} size="lg">
            <Mic className="h-4 w-4" />
            Start Recording
          </Button>
        )}

        {isRecording && (
          <Button type="button" variant="destructive" onClick={stopRecording} size="lg">
            <Square className="h-4 w-4 fill-current" />
            Stop Recording ({formattedTime})
          </Button>
        )}

        {recording && !isRecording && (
          <>
            <div className="flex items-center gap-2 rounded-xl border border-[#e2dac4] bg-white px-3 py-1.5">
              <Volume2 className="h-4 w-4 text-[#0f5132]" />
              <audio controls src={recording.objectUrl} className="h-8 max-w-[230px]" />
            </div>

            <Button type="button" variant="outline" onClick={startRecording} disabled={isSubmitting}>
              <RotateCcw className="h-4 w-4" />
              Re-record
            </Button>

            <Button type="button" variant="ghost" onClick={discardRecording} disabled={isSubmitting}>
              <Trash2 className="h-4 w-4 text-[#dc2626]" />
              Delete
            </Button>

            {onSubmitRecording && (
              <Button
                type="button"
                variant="gold"
                onClick={handleSubmit}
                disabled={isSubmitting}
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating Pronunciation...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {submitLabel}
                  </>
                )}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
