"use client";

import { useState, useEffect } from "react";
import { Save, CheckCircle, Edit2, MapPin, Phone, Briefcase } from "lucide-react";
import { AppHeader } from "@/components/app/AppHeader";
import { useUser } from "@/hooks/use-user";
import { getProProfile, saveProProfile, getProSessions, type ProProfile } from "@/lib/db";

const SPECIALIZATIONS = [
  "Skincare", "Facial Analysis", "Color Theory", "Personal Styling",
  "Bridal", "Men's Grooming", "Anti-Aging", "Acne Treatment",
  "Nutrition & Skin", "Wardrobe Consulting",
];

export default function ProProfilePage() {
  const { user, profile: userProfile } = useUser();
  const [profile, setProfile] = useState<ProProfile>({
    businessName: "",
    specializations: [],
    bio: "",
    location: "",
    phone: "",
  });
  const [sessionCount, setSessionCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [editName, setEditName] = useState(false);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    setDisplayName(userProfile?.name ?? "");
    const load = async () => {
      const [pp, sessions] = await Promise.all([getProProfile(), getProSessions()]);
      setProfile(pp);
      setSessionCount(sessions.length);
    };
    void load();
  }, [userProfile]);

  const toggleSpec = (spec: string) => {
    setProfile((p) => ({
      ...p,
      specializations: p.specializations.includes(spec)
        ? p.specializations.filter((s) => s !== spec)
        : [...p.specializations, spec],
    }));
  };

  const handleSave = async () => {
    await saveProProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const initials = displayName
    .split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <AppHeader title="My Profile" subtitle="Your professional details" />
      <div className="p-4 sm:p-8">
        <div className="mx-auto max-w-xl space-y-6">

          {/* Avatar + identity */}
          <div className="flex items-center gap-5 rounded-2xl border border-slate-100 bg-white p-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-lavender font-mono text-xl font-bold text-teal">
              {initials || "P"}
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
                  <p className="font-semibold text-slate">{displayName || "Pro User"}</p>
                  <button type="button" onClick={() => setEditName(true)} className="text-slate-muted hover:text-teal">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              <p className="mt-0.5 text-sm text-slate-muted">{user?.email ?? "pro@dermiq.ai"}</p>

              <span className="mt-1 inline-block rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal">
                Professional
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total Sessions", value: sessionCount.toString() },
              { label: "Specializations", value: profile.specializations.length.toString() },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-slate-100 bg-white p-4 text-center">
                <p className="font-mono text-3xl font-bold text-teal">{value}</p>
                <p className="mt-1 text-xs text-slate-muted">{label}</p>
              </div>
            ))}
          </div>

          {/* Business details */}
          <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-teal" />
              <h2 className="font-semibold text-slate">Business Details</h2>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-muted">Business / Studio Name</label>
              <input
                value={profile.businessName}
                onChange={(e) => setProfile((p) => ({ ...p, businessName: e.target.value }))}
                placeholder="DermIQ Studio"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-muted">
                  <MapPin className="mr-1 inline h-3 w-3" />Location
                </label>
                <input
                  value={profile.location}
                  onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                  placeholder="Mumbai, India"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-muted">
                  <Phone className="mr-1 inline h-3 w-3" />Phone
                </label>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-muted">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Tell clients about your expertise and approach…"
                rows={3}
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
              />
            </div>
          </div>

          {/* Specializations */}
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate">Specializations</h2>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => toggleSpec(spec)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    profile.specializations.includes(spec)
                      ? "bg-teal text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-muted hover:border-teal/30 hover:text-slate"
                  }`}
                >
                  {spec}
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
              <><CheckCircle className="h-5 w-5" /> Saved!</>
            ) : (
              <><Save className="h-5 w-5" /> Save Profile</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
