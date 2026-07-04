"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, Plus, User, TrendingUp, Calendar, X } from "lucide-react"
import { AppHeader } from "@/components/app/AppHeader"
import { getClients, addClient, type Client } from "@/lib/db"

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-teal/10 text-teal" :
    score >= 65 ? "bg-amber-50 text-amber-600" :
    score > 0   ? "bg-red-50 text-red-500" :
                  "bg-slate-100 text-slate-muted"
  return (
    <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${color}`}>
      {score > 0 ? score : "—"}
    </span>
  )
}

function ClientCard({ client }: { client: Client }) {
  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <Link
      href={`/pro/clients/${client.id}`}
      className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4 transition-all hover:border-teal/20 hover:shadow-sm"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lavender font-mono text-sm font-bold text-teal">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate font-medium text-slate">{client.name}</p>
        <p className="truncate text-xs text-slate-muted">{client.email}</p>
      </div>
      <div className="hidden flex-col items-end gap-1 sm:flex">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-3 w-3 text-slate-muted" />
          <ScoreBadge score={client.lastScore} />
        </div>
        {client.lastSession && (
          <div className="flex items-center gap-1 text-xs text-slate-muted">
            <Calendar className="h-3 w-3" />
            {new Date(client.lastSession).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 sm:hidden">
        <ScoreBadge score={client.lastScore} />
      </div>
    </Link>
  )
}

interface AddClientForm {
  name: string
  email: string
  age: string
  skinType: string
  undertone: string
}

const EMPTY_FORM: AddClientForm = { name: "", email: "", age: "", skinType: "", undertone: "" }

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [query, setQuery] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<AddClientForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const data = await getClients()
      setClients(data)
      setLoading(false)
    }
    void load()
  }, [])

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase())
  )

  const handleAdd = async () => {
    if (!form.name.trim() || !form.email.trim()) return
    setSaving(true)
    try {
      const newClient = await addClient({
        name: form.name.trim(),
        email: form.email.trim(),
        age: parseInt(form.age) || 25,
        skinType: form.skinType || "Unknown",
        undertone: form.undertone || "Unknown",
        notes: "",
      })
      setClients((prev) => [newClient, ...prev])
      setForm(EMPTY_FORM)
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AppHeader title="Clients" subtitle={loading ? "Loading…" : `${clients.length} clients`} />
      <div className="p-4 sm:p-8">
        <div className="mx-auto max-w-2xl space-y-5">

          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clients…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-dark"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Client</span>
            </button>
          </div>

          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal/20 border-t-teal" />
            </div>
          ) : filtered.length > 0 ? (
            <div className="space-y-2">
              {filtered.map((c) => (
                <ClientCard key={c.id} client={c} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-12 text-center">
              <User className="mb-3 h-8 w-8 text-slate-muted/40" />
              <p className="font-medium text-slate">No clients found</p>
              <p className="mt-1 text-sm text-slate-muted">
                {query ? "Try a different search term." : "Add your first client to get started."}
              </p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate">New Client</h2>
              <button
                type="button"
                onClick={() => { setShowModal(false); setForm(EMPTY_FORM); }}
                className="rounded-lg p-1.5 text-slate-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-muted">Full Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Priya Sharma"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-muted">Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                    placeholder="28"
                    min={1}
                    max={100}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-muted">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="client@example.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-muted">Skin Type</label>
                  <select
                    value={form.skinType}
                    onChange={(e) => setForm((f) => ({ ...f, skinType: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                  >
                    <option value="">Unknown</option>
                    <option>Oily</option><option>Dry</option>
                    <option>Combination</option><option>Normal</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-muted">Undertone</label>
                  <select
                    value={form.undertone}
                    onChange={(e) => setForm((f) => ({ ...f, undertone: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20"
                  >
                    <option value="">Unknown</option>
                    <option>Warm</option><option>Cool</option><option>Neutral</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => { setShowModal(false); setForm(EMPTY_FORM); }}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!form.name.trim() || !form.email.trim() || saving}
                onClick={() => void handleAdd()}
                className="flex-1 rounded-xl bg-teal py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Adding…" : "Add Client"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
