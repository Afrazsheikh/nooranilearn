"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Play, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateShort } from "@/lib/utils";

export interface TeacherReviewQueueItem {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  chapterId: string | null;
  chapterTitle: string;
  recordingId: string | null;
  expectedArabicText: string;
  evaluationStatus: string;
  overallScore: number | null;
  providerName: string;
  createdAt: string;
}

export function TeacherReviewConsole({
  queue,
  assignedStudents,
}: {
  queue: TeacherReviewQueueItem[];
  assignedStudents: Array<{ id: string; full_name: string; email: string; current_level: string }>;
}) {
  const [selectedId, setSelectedId] = React.useState<string | null>(queue[0]?.id ?? null);
  const [overallScore, setOverallScore] = React.useState(
    queue[0]?.overallScore !== null && queue[0]?.overallScore !== undefined
      ? String(queue[0].overallScore)
      : "85"
  );
  const [tajweedScore, setTajweedScore] = React.useState("85");
  const [notes, setNotes] = React.useState("");
  const [approveChapter, setApproveChapter] = React.useState(true);
  const [audioPlaybackUrl, setAudioPlaybackUrl] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const selected = queue.find((item) => item.id === selectedId) ?? queue[0] ?? null;

  const loadRecordingAudio = async (recordingId: string | null) => {
    setAudioPlaybackUrl(null);
    if (!recordingId) return;
    try {
      const res = await fetch(`/api/recordings/${recordingId}`);
      const data = await res.json();
      if (res.ok && data.signedUrl) {
        setAudioPlaybackUrl(data.signedUrl);
      }
    } catch {
      // Ignore audio fetch error
    }
  };

  const handleSelectItem = (item: TeacherReviewQueueItem) => {
    setSelectedId(item.id);
    if (item.overallScore !== null) {
      setOverallScore(String(item.overallScore));
    }
    void loadRecordingAudio(item.recordingId);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/teacher/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId: selected.id,
          studentId: selected.studentId,
          chapterId: selected.chapterId,
          correctedOverallScore: Number(overallScore),
          correctedTajweedScore: Number(tajweedScore),
          chapterApproved: approveChapter,
          teacherNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save teacher review.");
      setStatusMsg("Review saved and student progression updated!");
      setNotes("");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Error saving review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Assigned Students Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-5 w-5 text-[#0f5132]" />
            Assigned Students ({assignedStudents.length})
          </CardTitle>
          <CardDescription>
            Teachers can review recordings and approve chapter completion only for students assigned to them (enforced by Supabase RLS).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assignedStudents.length === 0 ? (
            <p className="text-sm text-[#526358]">
              No students assigned yet. An Admin can assign students to you in the Admin Console.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assignedStudents.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-3 text-sm"
                >
                  <p className="font-bold text-[#14261c]">{s.full_name}</p>
                  <p className="text-xs text-[#526358]">{s.email}</p>
                  <Badge variant="secondary" className="mt-2">
                    {s.current_level}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assessment Queue + Review Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Recitation Review Queue ({queue.length})</CardTitle>
            <CardDescription>
              Select an assessment to listen, correct scores, and approve completion.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {queue.length === 0 ? (
              <p className="text-sm text-[#526358]">No student submissions waiting in the queue.</p>
            ) : (
              queue.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    selected?.id === item.id
                      ? "border-[#0f5132] bg-[#fbf4dc]/60"
                      : "border-[#e2dac4] bg-white hover:bg-[#fbf9f2]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#14261c]">{item.studentName}</span>
                    <Badge
                      variant={
                        item.evaluationStatus === "needs_teacher_review" ? "warning" : "success"
                      }
                    >
                      {item.evaluationStatus.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#526358]">{item.chapterTitle}</p>
                  <p className="mt-1 text-[11px] text-[#526358]">
                    {formatDateShort(item.createdAt)} • Engine: {item.providerName}
                  </p>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-[#0f5132]" />
              Teacher Assessment &amp; Override
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selected ? (
              <p className="text-sm text-[#526358]">Select a submission on the left to begin review.</p>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-[#526358]">Expected Arabic Passage</p>
                  <p dir="rtl" lang="ar" className="font-arabic text-2xl text-[#14261c]">
                    {selected.expectedArabicText}
                  </p>
                  {audioPlaybackUrl ? (
                    <div className="pt-2">
                      <audio controls src={audioPlaybackUrl} className="w-full" />
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => loadRecordingAudio(selected.recordingId)}
                      disabled={!selected.recordingId}
                    >
                      <Play className="h-3.5 w-3.5" />
                      {selected.recordingId ? "Load Student Audio" : "No audio attached"}
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                      Verified Overall Score (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={overallScore}
                      onChange={(e) => setOverallScore(e.target.value)}
                      className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                      Verified Tajweed Score (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={tajweedScore}
                      onChange={(e) => setTajweedScore(e.target.value)}
                      className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                    Teacher Feedback &amp; Makharij Corrections
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Clear Zabar/Zer; hold Ghunnah on نّ for 2 full counts."
                    className="w-full rounded-xl border border-[#e2dac4] p-3 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-medium text-[#14261c]">
                  <input
                    type="checkbox"
                    checked={approveChapter}
                    onChange={(e) => setApproveChapter(e.target.checked)}
                    className="h-4 w-4 accent-[#0f5132]"
                  />
                  Approve chapter completion &amp; unlock next chapter for this student
                </label>

                {statusMsg && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                    {statusMsg}
                  </div>
                )}

                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Save Verified Review
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
