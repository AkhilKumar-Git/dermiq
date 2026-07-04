// ─── Shared types ─────────────────────────────────────────────────────────────

export interface Client {
  id: string;
  name: string;
  email: string;
  age: number;
  skinType: string;
  undertone: string;
  lastScore: number;
  lastSession: string; // YYYY-MM-DD
  notes?: string;
}

export interface AnalysisSession {
  id: string;
  clientId: string;
  clientName: string;
  date: string;
  type: "Facial Analysis" | "Wardrobe Consult" | "Full Assessment";
  score?: number;
  notes?: string;
}

export interface SkinProfile {
  skinType: string;
  undertone: string;
  concerns: string[];
  goals: string[];
}

export interface ProProfile {
  businessName: string;
  specializations: string[];
  bio: string;
  location: string;
  phone: string;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_CLIENTS: Client[] = [
  { id: "1", name: "Priya Sharma",  email: "priya@example.com",  age: 28, skinType: "Combination", undertone: "Warm",    lastScore: 84, lastSession: "2026-07-01" },
  { id: "2", name: "Ananya Patel",  email: "ananya@example.com", age: 34, skinType: "Dry",         undertone: "Cool",    lastScore: 71, lastSession: "2026-07-02" },
  { id: "3", name: "Rohan Mehta",   email: "rohan@example.com",  age: 25, skinType: "Oily",        undertone: "Neutral", lastScore: 79, lastSession: "2026-06-28" },
  { id: "4", name: "Kavya Reddy",   email: "kavya@example.com",  age: 31, skinType: "Normal",      undertone: "Warm",    lastScore: 91, lastSession: "2026-06-25" },
  { id: "5", name: "Arjun Nair",    email: "arjun@example.com",  age: 29, skinType: "Combination", undertone: "Cool",    lastScore: 66, lastSession: "2026-06-20" },
  { id: "6", name: "Deepa Iyer",    email: "deepa@example.com",  age: 38, skinType: "Dry",         undertone: "Warm",    lastScore: 88, lastSession: "2026-06-15" },
];

const SEED_SESSIONS: AnalysisSession[] = [
  { id: "s1", clientId: "1", clientName: "Priya Sharma",  date: "2026-07-01", type: "Facial Analysis",  score: 84, notes: "Good hydration progress." },
  { id: "s2", clientId: "2", clientName: "Ananya Patel",  date: "2026-07-02", type: "Wardrobe Consult",          notes: "Recommended cool-tone palette." },
  { id: "s3", clientId: "3", clientName: "Rohan Mehta",   date: "2026-06-28", type: "Full Assessment",  score: 79 },
  { id: "s4", clientId: "4", clientName: "Kavya Reddy",   date: "2026-06-25", type: "Facial Analysis",  score: 91 },
  { id: "s5", clientId: "5", clientName: "Arjun Nair",    date: "2026-06-20", type: "Facial Analysis",  score: 66, notes: "Follow up on texture concerns." },
];

// ─── Storage keys ─────────────────────────────────────────────────────────────

const KEYS = {
  clients:     "dermiq_clients",
  sessions:    "dermiq_sessions",
  skinProfile: "dermiq_skin_profile",
  proProfile:  "dermiq_pro_profile",
  lastAnalysis:"dermiq_last_analysis",
} as const;

// ─── Generic helpers ──────────────────────────────────────────────────────────

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// ─── Clients ──────────────────────────────────────────────────────────────────

export function getClients(): Client[] {
  const stored = read<Client[]>(KEYS.clients, []);
  if (stored.length === 0) {
    write(KEYS.clients, SEED_CLIENTS);
    return SEED_CLIENTS;
  }
  return stored;
}

export function getClient(id: string): Client | undefined {
  return getClients().find((c) => c.id === id);
}

export function saveClient(client: Client) {
  const clients = getClients().filter((c) => c.id !== client.id);
  write(KEYS.clients, [client, ...clients]);
}

export function addClient(data: Omit<Client, "id" | "lastScore" | "lastSession">) {
  const client: Client = {
    ...data,
    id: Date.now().toString(),
    lastScore: 0,
    lastSession: new Date().toISOString().split("T")[0]!,
  };
  const clients = getClients();
  write(KEYS.clients, [client, ...clients]);
  return client;
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

export function getSessions(): AnalysisSession[] {
  const stored = read<AnalysisSession[]>(KEYS.sessions, []);
  if (stored.length === 0) {
    write(KEYS.sessions, SEED_SESSIONS);
    return SEED_SESSIONS;
  }
  return stored;
}

export function getClientSessions(clientId: string): AnalysisSession[] {
  return getSessions().filter((s) => s.clientId === clientId);
}

export function addSession(session: Omit<AnalysisSession, "id">): AnalysisSession {
  const newSession: AnalysisSession = { ...session, id: `s${Date.now()}` };
  const sessions = getSessions();
  write(KEYS.sessions, [newSession, ...sessions]);

  // Update client's lastSession + lastScore
  const client = getClient(session.clientId);
  if (client) {
    saveClient({
      ...client,
      lastSession: session.date,
      ...(session.score != null ? { lastScore: session.score } : {}),
    });
  }
  return newSession;
}

// ─── Skin profile (consumer) ──────────────────────────────────────────────────

export const DEFAULT_SKIN_PROFILE: SkinProfile = {
  skinType: "",
  undertone: "",
  concerns: [],
  goals: [],
};

export function getSkinProfile(): SkinProfile {
  return read<SkinProfile>(KEYS.skinProfile, DEFAULT_SKIN_PROFILE);
}

export function saveSkinProfile(profile: SkinProfile) {
  write(KEYS.skinProfile, profile);
}

// ─── Last analysis (consumer) ─────────────────────────────────────────────────

export function getLastAnalysis() {
  return read<Record<string, unknown> | null>(KEYS.lastAnalysis, null);
}

export function saveLastAnalysis(result: Record<string, unknown>) {
  write(KEYS.lastAnalysis, result);
}

// ─── Pro profile ──────────────────────────────────────────────────────────────

export const DEFAULT_PRO_PROFILE: ProProfile = {
  businessName: "",
  specializations: [],
  bio: "",
  location: "",
  phone: "",
};

export function getProProfile(): ProProfile {
  return read<ProProfile>(KEYS.proProfile, DEFAULT_PRO_PROFILE);
}

export function saveProProfile(profile: ProProfile) {
  write(KEYS.proProfile, profile);
}
