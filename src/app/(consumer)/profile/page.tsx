"use client";

import { useState, useEffect } from "react";
import { Save, User, ScanFace, TrendingUp, Edit2, CheckCircle } from "lucide-react";
import { AppHeader } from "@/components/app/AppHeader";
import { useUser } from "@/hooks/use-user";
import {
  getSkinProfile,
  saveSkinProfile,
  getLastAnalysis,
  type SkinProfile,
  type Analysis,
} from "@/lib/db";

const SKIN_CONCERNS = [
  "Acne", "Dryness", "Oiliness", "Dark spots", "Wrinkles",
  "Redness", "Sensitivity", "Uneven tone", "Large pores", "Dark circles",
];

const STYLE_GOALS = [
  "Clearer skin", "Better hydration", "Even skin tone", "Anti-aging",
  "Natural glow", "Minimise pores", "Reduce redness", "Style confidence",
];

export default function ProfilePage() {
  const { user, profile: userProfile } = useUser();
  const [profile, setProfile] = useState<SkinProfile>({
    skinType: "",
    undertone: "",
    concerns: [],
    goals: [],
  });
  const [lastAnalysis, setLastAnalysis] = useState<Analysis | null>(null);
  const [saved, setSaved] = useState(false);
  const [editName, setEditName] = useState(false);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    setDisplayName(userProfile?.name ?? "");
    const load = async () => {
      const [sp, la] = await Promise.all([getSkinProfile(), getLastAnalysis()]);
      setProfile(sp);
      setLastAnalysis(la);
    };
    void load();
  }, [userProfile]);

  const toggleConcern = (concern: string) => {
    setProfile((p) => ({
      ...p,
      concerns: p.concerns.includes(concern)
        ? p.concerns.filter((c) => c !== concern)
        : [...p.concerns, concern],
    }));
  };

  const toggleGoal = (goal: string) => {
    setProfile((p) => ({
      ...p,
      goals: p.goals.includes(goal)
        ? p.goals.filter((g) => g !== goal)
        : [...p.goals, goal],
    }));
  };

  const handleSave = async () => {
    await saveSkinProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const lastScore = lastAnalysis?.score;

  return (
    <>
      <AppHeader title="Profile" subtitle="Your skin profile and style goals" />
      <div className="p-4 sm:p-8">
        <div className="mx-auto max-w-xl space-y-6">

          {/* Avatar + name */}
          <div className="flex items-center gap-5 rounded-2xl border border-slate-100 bg-white p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender font-mono text-xl font-bold text-teal">
              {initials || "?"}
            </div>
            <div className="flex-1">
              {editName ? (
                <input
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  onBlur={() => setEditName(false)}
                  className="w-full rounded-lg border border-teal/30 px-3 py-1.5 text-sm font-semibold text-slate outline-none focus:ring-1 focus:ring-teal/20"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate">{displayName || "Demo User"}</p>
                  <button
                    type="button"
                    onClick={() => setEditName(true)}
                    className="text-slate-muted hover:text-teal"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              <p className="mt-0.5 text-sm text-slate-muted">{user?.email ?? "demo@dermiq.ai"}</p>
              <span className="mt-1 inline-block rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal capitalize">
                {userProfile?.role ?? "consumer"}
              </span>
            </div>
          </div>

          {/* Last analysis card */}
          {lastScore != null ? (
            <div className="rounded-xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/40 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10">
                    <ScanFace className="h-5 w-5 text-teal" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-muted">Last Skin Score</p>
                    <p className="font-mono text-2xl font-bold text-teal">{lastScore}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-teal/10 px-3 py-1 text-sm font-medium text-teal">
                  <TrendingUp className="h-4 w-4" />
                  {lastScore >= 80 ? "Excellent" : lastScore >= 65 ? "Good" : "Fair"}
                </div>
              </div>
              {(lastAnalysis?.skinType || lastAnalysis?.undertone) && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-teal/10 pt-4">
                  {[
                    lastAnalysis.skinType ? `Skin: ${lastAnalysis.skinType}` : null,
                    lastAnalysis.undertone ? `Tone: ${lastAnalysis.undertone}` : null,
                    lastAnalysis.faceShape ? `Shape: ${lastAnalysis.faceShape}` : null,
                  ]
                    .filter((t): t is string => t !== null)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/70 px-3 py-0.5 text-xs font-medium text-slate"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-100 bg-white p-5 text-center">
              <ScanFace className="mx-auto mb-2 h-8 w-8 text-slate-muted/50" />
              <p className="text-sm text-slate-muted">No analysis yet</p>
              <p className="mt-0.5 text-xs text-slate-muted">
                Complete a facial analysis to see your skin score here.
              </p>
            </div>
          )}

          {/* Skin type + undertone */}
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-teal" />
              <h2 className="font-semibold text-slate">Skin Profile</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-muted">Skin Type</label>
                <select
                  value={profile.skinType}
                  onChange={(e) => setProfile((p) => ({ ...p, skinType: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                >
                  <option value="">Not sure</option>
                  <option>Oily</option>
                  <option>Dry</option>
                  <option>Combination</option>
                  <option>Normal</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-muted">Undertone</label>
                <select
                  value={profile.undertone}
                  onChange={(e) => setProfile((p) => ({ ...p, undertone: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                >
                  <option value="">Not sure</option>
                  <option>Warm</option>
                  <option>Cool</option>
                  <option>Neutral</option>
                </select>
              </div>
            </div>
          </div>

          {/* Concerns */}
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate">Skin Concerns</h2>
            <div className="flex flex-wrap gap-2">
              {SKIN_CONCERNS.map((concern) => (
                <button
                  key={concern}
                  type="button"
                  onClick={() => toggleConcern(concern)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    profile.concerns.includes(concern)
                      ? "bg-teal text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-muted hover:border-teal/30 hover:text-slate"
                  }`}
                >
                  {concern}
                </button>
              ))}
            </div>
          </div>

          {/* Goals */}
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate">Style & Skin Goals</h2>
            <div className="flex flex-wrap gap-2">
              {STYLE_GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    profile.goals.includes(goal)
                      ? "bg-teal text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-muted hover:border-teal/30 hover:text-slate"
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSave()}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-white shadow-sm transition-all ${
              saved ? "bg-green-500" : "bg-teal hover:bg-teal-dark"
            }`}
          >
            {saved ? (
              <>
                <CheckCircle className="h-5 w-5" />
                Saved!
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
