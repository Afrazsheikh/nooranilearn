"use client";

import * as React from "react";
import { BookPlus, Loader2, Palette, Shield, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Chapter, TajweedRule, UserProfile } from "@/types";

export function AdminManagementConsole({
  chapters,
  tajweedRules,
  users,
}: {
  chapters: Chapter[];
  tajweedRules: TajweedRule[];
  users: UserProfile[];
}) {
  const [status, setStatus] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Chapter editor state
  const [chNum, setChNum] = React.useState("1");
  const [chTitle, setChTitle] = React.useState("");
  const [chArabic, setChArabic] = React.useState("");
  const [chDesc, setChDesc] = React.useState("");
  const [chPass, setChPass] = React.useState("80");
  const [chApproval, setChApproval] = React.useState(false);
  const [chVerified, setChVerified] = React.useState<"verified" | "pending_review" | "draft">("verified");

  // Tajweed rule color config state
  const [ruleCode, setRuleCode] = React.useState(tajweedRules[0]?.code ?? "ghunnah");
  const [ruleName, setRuleName] = React.useState(tajweedRules[0]?.name ?? "Ghunnah");
  const [ruleArabic, setRuleArabic] = React.useState(tajweedRules[0]?.arabic_name ?? "غُنَّة");
  const [ruleColor, setRuleColor] = React.useState(tajweedRules[0]?.color_hex ?? "#DC2626");
  const [ruleColorLabel, setRuleColorLabel] = React.useState(tajweedRules[0]?.color_label ?? "Red");
  const [ruleExplain, setRuleExplain] = React.useState(tajweedRules[0]?.explanation ?? "");
  const [rulePronounce, setRulePronounce] = React.useState(tajweedRules[0]?.how_to_pronounce ?? "");
  const [ruleCondition, setRuleCondition] = React.useState(tajweedRules[0]?.condition_summary ?? "");

  // New exercise state
  const [exChapterId, setExChapterId] = React.useState(chapters[0]?.id ?? "");
  const [exPrompt, setExPrompt] = React.useState("");
  const [exArabic, setExArabic] = React.useState("");
  const [exTranslit, setExTranslit] = React.useState("");

  // Reference audio upload state
  const [audioTargetType, setAudioTargetType] = React.useState<"lesson" | "exercise" | "tajweed_rule">("exercise");
  const [audioTargetId, setAudioTargetId] = React.useState(chapters[0]?.exercises[0]?.id ?? "");
  const [audioFile, setAudioFile] = React.useState<File | null>(null);

  const postAction = async (payload: Record<string, unknown>, successMsg: string) => {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Operation failed.");
      setStatus(successMsg);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Error saving changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleAudioUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile || !audioTargetId) return;
    setSaving(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", audioFile);
      fd.append("targetType", audioTargetType);
      fd.append("targetId", audioTargetId);
      const res = await fetch("/api/admin/upload-audio", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setStatus(`Reference audio uploaded: ${data.publicUrl}`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {status && (
        <div className="rounded-2xl border border-[#c59b27] bg-[#fbf4dc] p-3.5 text-sm font-semibold text-[#7c5c0c]">
          {status}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chapter Editor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookPlus className="h-5 w-5 text-[#0f5132]" />
              Add / Edit Noorani Qaida Chapter
            </CardTitle>
            <CardDescription>
              Configure chapter metadata, passing threshold, and teacher verification status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postAction(
                  {
                    action: "upsert_chapter",
                    chapter_number: Number(chNum),
                    title: chTitle,
                    arabic_title: chArabic,
                    description: chDesc,
                    passing_score: Number(chPass),
                    requires_teacher_approval: chApproval,
                    verification_status: chVerified,
                  },
                  `Chapter ${chNum} saved.`
                );
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  required
                  value={chNum}
                  onChange={(e) => setChNum(e.target.value)}
                  placeholder="Chapter #"
                  className="rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={50}
                  max={100}
                  required
                  value={chPass}
                  onChange={(e) => setChPass(e.target.value)}
                  placeholder="Passing Score (80)"
                  className="rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                required
                value={chTitle}
                onChange={(e) => setChTitle(e.target.value)}
                placeholder="Chapter Title (e.g. Harakaat)"
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              />
              <input
                dir="rtl"
                lang="ar"
                type="text"
                required
                value={chArabic}
                onChange={(e) => setChArabic(e.target.value)}
                placeholder="العنوان بالعربية"
                className="font-arabic w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-lg"
              />
              <textarea
                rows={2}
                required
                value={chDesc}
                onChange={(e) => setChDesc(e.target.value)}
                placeholder="Learning summary..."
                className="w-full rounded-xl border border-[#e2dac4] p-3 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={chVerified}
                  onChange={(e) => setChVerified(e.target.value as "verified" | "pending_review" | "draft")}
                  className="rounded-xl border border-[#e2dac4] px-3 py-2 text-xs"
                >
                  <option value="verified">Teacher Verified</option>
                  <option value="pending_review">Pending Teacher Review</option>
                  <option value="draft">Draft</option>
                </select>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={chApproval}
                    onChange={(e) => setChApproval(e.target.checked)}
                  />
                  Require Teacher Sign-Off
                </label>
              </div>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Chapter
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Tajweed Color & Rule Configurator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette className="h-5 w-5 text-[#0f5132]" />
              Configure Color-Coded Tajweed Rules
            </CardTitle>
            <CardDescription>
              Customize Tajweed colors and teacher-verified rule descriptions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postAction(
                  {
                    action: "upsert_tajweed_rule",
                    code: ruleCode,
                    name: ruleName,
                    arabic_name: ruleArabic,
                    color_hex: ruleColor,
                    color_label: ruleColorLabel,
                    explanation: ruleExplain,
                    how_to_pronounce: rulePronounce,
                    condition_summary: ruleCondition,
                    verification_status: "verified",
                  },
                  `Tajweed rule "${ruleName}" updated.`
                );
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={ruleCode}
                  onChange={(e) => setRuleCode(e.target.value)}
                  placeholder="Rule code (e.g. ghunnah)"
                  className="rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={ruleColor}
                    onChange={(e) => setRuleColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-[#e2dac4]"
                  />
                  <input
                    type="text"
                    value={ruleColorLabel}
                    onChange={(e) => setRuleColorLabel(e.target.value)}
                    placeholder="Color label"
                    className="flex-1 rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="Rule Name"
                  className="rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
                />
                <input
                  dir="rtl"
                  lang="ar"
                  type="text"
                  required
                  value={ruleArabic}
                  onChange={(e) => setRuleArabic(e.target.value)}
                  placeholder="الاسم بالعربية"
                  className="font-arabic rounded-xl border border-[#e2dac4] px-3 py-2 text-base"
                />
              </div>
              <input
                type="text"
                required
                value={ruleCondition}
                onChange={(e) => setRuleCondition(e.target.value)}
                placeholder="When rule applies..."
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                value={ruleExplain}
                onChange={(e) => setRuleExplain(e.target.value)}
                placeholder="Explanation..."
                className="w-full rounded-xl border border-[#e2dac4] p-2.5 text-sm"
              />
              <textarea
                rows={2}
                required
                value={rulePronounce}
                onChange={(e) => setRulePronounce(e.target.value)}
                placeholder="How to pronounce..."
                className="w-full rounded-xl border border-[#e2dac4] p-2.5 text-sm"
              />
              <Button type="submit" disabled={saving}>
                Save Tajweed Rule
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Add Exercise */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Arabic Reading Exercise</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postAction(
                  {
                    action: "create_exercise",
                    chapter_id: exChapterId,
                    prompt: exPrompt,
                    arabic_text: exArabic,
                    transliteration: exTranslit,
                  },
                  "Reading exercise added."
                );
              }}
              className="space-y-3"
            >
              <select
                value={exChapterId}
                onChange={(e) => setExChapterId(e.target.value)}
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              >
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    Chapter {c.chapter_number}: {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={exPrompt}
                onChange={(e) => setExPrompt(e.target.value)}
                placeholder="Exercise prompt..."
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              />
              <input
                dir="rtl"
                lang="ar"
                type="text"
                required
                value={exArabic}
                onChange={(e) => setExArabic(e.target.value)}
                placeholder="النص العربي مع الحركات"
                className="font-arabic w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-xl"
              />
              <input
                type="text"
                value={exTranslit}
                onChange={(e) => setExTranslit(e.target.value)}
                placeholder="English transliteration"
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              />
              <Button type="submit" disabled={saving}>
                Add Exercise
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Reference Audio Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-5 w-5 text-[#0f5132]" />
              Upload Teacher Reference Audio
            </CardTitle>
            <CardDescription>
              Upload authentic MP3/WAV/WebM recitation audio for a lesson, exercise, or Tajweed rule.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAudioUpload} className="space-y-3">
              <select
                value={audioTargetType}
                onChange={(e) => setAudioTargetType(e.target.value as "lesson" | "exercise" | "tajweed_rule")}
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-sm"
              >
                <option value="exercise">Exercise</option>
                <option value="lesson">Lesson</option>
                <option value="tajweed_rule">Tajweed Rule</option>
              </select>
              <input
                type="text"
                required
                value={audioTargetId}
                onChange={(e) => setAudioTargetId(e.target.value)}
                placeholder="Target UUID"
                className="w-full rounded-xl border border-[#e2dac4] px-3 py-2 text-xs font-mono"
              />
              <input
                type="file"
                accept="audio/*"
                required
                onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs"
              />
              <Button type="submit" disabled={saving || !audioFile}>
                Upload Reference Audio
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* User & Role Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-5 w-5 text-[#0f5132]" />
            Manage Student &amp; Teacher Accounts
          </CardTitle>
          <CardDescription>
            Role modifications are strictly enforced server-side for Admin accounts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-sm text-[#526358]">
              Connect Supabase and register accounts to manage roles and teacher assignments here.
            </p>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#14261c]">{u.full_name}</p>
                    <p className="text-xs text-[#526358]">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#0f5132]" />
                    <select
                      defaultValue={u.role}
                      onChange={(e) =>
                        postAction(
                          {
                            action: "update_user_role",
                            user_id: u.id,
                            role: e.target.value,
                          },
                          `Updated ${u.full_name} to ${e.target.value}.`
                        )
                      }
                      className="rounded-lg border border-[#e2dac4] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
