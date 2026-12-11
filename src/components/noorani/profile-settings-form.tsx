"use client";

import * as React from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateShort } from "@/lib/utils";
import type { UserProfile } from "@/types";

export interface SavedRecordingSummary {
  id: string;
  expected_arabic_text: string;
  duration_seconds: number;
  created_at: string;
}

export function ProfileSettingsForm({
  profile,
  isAuthenticated,
  recordings: initialRecordings,
}: {
  profile: UserProfile;
  isAuthenticated: boolean;
  recordings: SavedRecordingSummary[];
}) {
  const [fullName, setFullName] = React.useState(profile.full_name);
  const [preferredLanguage, setPreferredLanguage] = React.useState(profile.preferred_language);
  const [dailyGoal, setDailyGoal] = React.useState(String(profile.daily_goal_minutes));
  const [tajweedStandard, setTajweedStandard] = React.useState(profile.tajweed_standard);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [recordings, setRecordings] = React.useState(initialRecordings);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const supabase = createClient();
    if (!supabase || !isAuthenticated) {
      setMessage("Sign in with Supabase configured to save profile preferences.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        preferred_language: preferredLanguage,
        daily_goal_minutes: Number(dailyGoal),
        tajweed_standard: tajweedStandard,
      })
      .eq("id", profile.id);

    setMessage(error ? error.message : "Profile settings updated successfully.");
    setSaving(false);
  };

  const handleDeleteRecording = async (id: string) => {
    const res = await fetch(`/api/recordings/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRecordings((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Student Profile &amp; Preferences</CardTitle>
          <CardDescription>
            Customize your learning language, daily practice target, and Tajweed standard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-[#e2dac4] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                  Email
                </label>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  className="w-full rounded-xl border border-[#e2dac4] bg-[#fbf9f2] px-3.5 py-2.5 text-sm text-[#526358]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                  Explanation Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as "en" | "ur" | "ar")}
                  className="w-full rounded-xl border border-[#e2dac4] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="en">English</option>
                  <option value="ur">English + Urdu</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                  Tajweed Standard
                </label>
                <select
                  value={tajweedStandard}
                  onChange={(e) => setTajweedStandard(e.target.value)}
                  className="w-full rounded-xl border border-[#e2dac4] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="hafs_asim">Hafs &lsquo;an &lsquo;Asim</option>
                  <option value="warsh_nafi">Warsh &lsquo;an Nafi&lsquo;</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#526358]">
                  Daily Goal (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  className="w-full rounded-xl border border-[#e2dac4] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            {message && (
              <div className="rounded-xl border border-[#e6c86e] bg-[#fbf4dc] p-3 text-xs text-[#7c5c0c]">
                {message}
              </div>
            )}

            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Settings
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Private Voice Recordings ({recordings.length})</CardTitle>
          <CardDescription>
            Recordings are stored privately in Supabase Storage and accessible only to you and your assigned teacher.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recordings.length === 0 ? (
            <p className="text-sm text-[#526358]">No private recordings saved yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recordings.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-3"
                >
                  <div>
                    <p dir="rtl" lang="ar" className="font-arabic text-xl text-[#14261c]">
                      {rec.expected_arabic_text}
                    </p>
                    <p className="text-xs text-[#526358]">
                      {rec.duration_seconds}s • {formatDateShort(rec.created_at)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteRecording(rec.id)}
                  >
                    <Trash2 className="h-4 w-4 text-[#dc2626]" /> Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
