"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ScanFace,
  Calendar,
  ClipboardList,
  User,
  TrendingUp,
  Plus,
} from "lucide-react";
import { AppHeader } from "@/components/app/AppHeader";
import { getClient, getClientSessions, type Client, type ProSession } from "@/lib/db";

function SessionRow({ session }: { session: ProSession }) {
  const typeColor: Record<string, string> = {
    "Facial Analysis": "bg-teal/10 text-teal",
    "Wardrobe Consult": "bg-lavender text-teal",
    "Full Assessment": "bg-amber-50 text-amber-600",
  };

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50">
        {session.type === "Wardrobe Consult" ? (
          <ClipboardList className="h-4 w-4 text-slate-muted" />
        ) : (
          <ScanFace className="h-4 w-4 text-slate-muted" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-medium text-slate text-sm">{session.type}</p>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${typeColor[session.type] ?? "bg-slate-100 text-slate-muted"}`}>
            {session.type}
          </span>
        </div>
        {session.notes && (
          <p className="mt-0.5 truncate text-xs text-slate-muted">{session.notes}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        {session.score != null && (
          <span className="font-mono text-sm font-bold text-teal">{session.score}</span>
        )}
        <div className="flex items-center gap-1 text-xs text-slate-muted">
          <Calendar className="h-3 w-3" />
          {new Date(session.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </div>
      </div>
    </div>
  );
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [sessions, setSessions] = useState<ProSession[]>([]);

  useEffect(() => {
    const load = async () => {
      const [c, s] = await Promise.all([getClient(id), getClientSessions(id)]);
      if (!c) {
        router.replace("/pro/clients");
        return;
      }
      setClient(c);
      setSessions(s);
    };
    void load();
  }, [id, router]);

  if (!client) return null;

  const initials = client.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <AppHeader
        title={client.name}
        subtitle={`${client.skinType} skin · ${client.undertone} undertone`}
      />
      <div className="p-4 sm:p-8">
        <div className="mx-auto max-w-2xl space-y-6">

          {/* Back */}
          <Link
            href="/pro/clients"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-muted hover:text-teal"
          >
            <ArrowLeft className="h-4 w-4" />
            All Clients
          </Link>

          {/* Client header card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lavender font-mono text-lg font-bold text-teal">
                {initials}
              </div>
              <div className="flex-1">
                <p className="text-lg font-semibold text-slate">{client.name}</p>
                <p className="text-sm text-slate-muted">{client.email}</p>
                <p className="text-xs text-slate-muted">Age {client.age}</p>
              </div>
              {client.lastScore > 0 && (
                <div className="flex flex-col items-center rounded-xl bg-teal/5 px-4 py-3">
                  <p className="font-mono text-2xl font-bold text-teal">{client.lastScore}</p>
                  <p className="text-[10px] text-slate-muted">Last Score</p>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-100 pt-5">
              {[
                { icon: User, label: "Skin Type", value: client.skinType },
                { icon: TrendingUp, label: "Undertone", value: client.undertone },
                { icon: Calendar, label: "Last Session", value: new Date(client.lastSession).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-muted">
                    <Icon className="h-3 w-3" />
                    {label}
                  </div>
                  <p className="font-mono text-sm font-semibold text-slate">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* New session CTA */}
          <Link
            href={`/pro/sessions?clientId=${client.id}`}
            className="flex items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3.5 font-semibold text-white shadow-sm transition-colors hover:bg-teal-dark"
          >
            <Plus className="h-5 w-5" />
            Start New Session
          </Link>

          {/* Session history */}
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-muted">
              Session History ({sessions.length})
            </h2>
            {sessions.length > 0 ? (
              <div className="space-y-2">
                {sessions.map((s) => (
                  <SessionRow key={s.id} session={s} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-10 text-center">
                <ClipboardList className="mb-3 h-8 w-8 text-slate-muted/40" />
                <p className="text-sm text-slate-muted">No sessions yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
