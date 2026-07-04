/**
 * All Supabase database operations.
 * Uses the browser client — call from "use client" components only.
 * For Server Components, use the server client directly.
 */

import { createClient } from "@/lib/supabase/client"
import type { AnalysisResult } from "@/app/api/analyze/route"
import type { WardrobeResult } from "@/app/api/wardrobe/route"

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface SkinProfile {
  skinType: string
  undertone: string
  concerns: string[]
  goals: string[]
}

export interface Analysis {
  id: string
  score: number
  skinType: string
  faceShape: string
  undertone: string
  hydration: string
  symmetry: number
  texture: string
  observations: string[]
  recommendations: string[]
  concerns: string[]
  createdAt: string
}

export interface WardrobeSession {
  id: string
  occasion: string
  styleVibes: string[]
  colorPalette: WardrobeResult["colorPalette"]
  outfits: Array<{ title: string; description: string; items: string[] }>
  avoidColors: string[]
  tips: string[]
  detectedUndertone?: string
  detectedSkinTone?: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: string
}

export interface ProProfile {
  businessName: string
  specializations: string[]
  bio: string
  location: string
  phone: string
}

export interface Client {
  id: string
  proId: string
  name: string
  email: string
  age: number
  skinType: string
  undertone: string
  lastScore: number
  lastSession: string
  notes: string
  createdAt: string
}

export type SessionType = "Facial Analysis" | "Wardrobe Consult" | "Full Assessment"

export interface ProSession {
  id: string
  proId: string
  clientId: string
  clientName: string
  date: string
  type: SessionType
  score?: number
  notes?: string
  analysisData?: AnalysisResult
  createdAt: string
}

// ─── Activity feed (combined analyses + wardrobe) ─────────────────────────────

export interface Activity {
  id: string
  kind: "analysis" | "wardrobe"
  title: string
  detail: string
  createdAt: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const supabase = () => createClient()

const uid = async (): Promise<string | null> => {
  const { data } = await supabase().auth.getUser()
  return data.user?.id ?? null
}

// ─── Analyses ─────────────────────────────────────────────────────────────────

export const saveAnalysis = async (result: AnalysisResult): Promise<void> => {
  const userId = await uid()
  if (!userId) return

  await supabase().from("analyses").insert({
    user_id: userId,
    score: result.score,
    skin_type: result.skinType,
    face_shape: result.faceShape,
    undertone: result.undertone,
    hydration: result.hydration,
    symmetry: result.symmetry,
    texture: result.texture,
    observations: result.observations,
    recommendations: result.recommendations,
    concerns: result.concerns,
  })
}

export const getLastAnalysis = async (): Promise<Analysis | null> => {
  const userId = await uid()
  if (!userId) return null

  const { data } = await supabase()
    .from("analyses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!data) return null
  return mapAnalysis(data)
}

export const getRecentAnalyses = async (limit = 5): Promise<Analysis[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("analyses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  return (data ?? []).map(mapAnalysis)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapAnalysis = (r: any): Analysis => ({
  id: r.id,
  score: r.score,
  skinType: r.skin_type ?? "",
  faceShape: r.face_shape ?? "",
  undertone: r.undertone ?? "",
  hydration: r.hydration ?? "",
  symmetry: r.symmetry ?? 0,
  texture: r.texture ?? "",
  observations: r.observations ?? [],
  recommendations: r.recommendations ?? [],
  concerns: r.concerns ?? [],
  createdAt: r.created_at,
})

// ─── Wardrobe sessions ────────────────────────────────────────────────────────

export const saveWardrobeSession = async (
  result: WardrobeResult,
  occasion: string,
  styleVibes: string[]
): Promise<void> => {
  const userId = await uid()
  if (!userId) return

  const outfitsWithoutImages = result.outfits.map(({ title, description, items }) => ({
    title,
    description,
    items,
  }))

  await supabase().from("wardrobe_sessions").insert({
    user_id: userId,
    occasion,
    style_vibes: styleVibes,
    color_palette: result.colorPalette,
    outfits: outfitsWithoutImages,
    avoid_colors: result.avoidColors,
    tips: result.tips,
    detected_undertone: result.detectedUndertone ?? null,
    detected_skin_tone: result.detectedSkinTone ?? null,
  })
}

export const getRecentWardrobeSessions = async (limit = 5): Promise<WardrobeSession[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("wardrobe_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  return (data ?? []).map(mapWardrobe)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapWardrobe = (r: any): WardrobeSession => ({
  id: r.id,
  occasion: r.occasion,
  styleVibes: r.style_vibes ?? [],
  colorPalette: r.color_palette ?? [],
  outfits: r.outfits ?? [],
  avoidColors: r.avoid_colors ?? [],
  tips: r.tips ?? [],
  detectedUndertone: r.detected_undertone ?? undefined,
  detectedSkinTone: r.detected_skin_tone ?? undefined,
  createdAt: r.created_at,
})

// ─── Activity feed ─────────────────────────────────────────────────────────────

export const getRecentActivity = async (limit = 6): Promise<Activity[]> => {
  const userId = await uid()
  if (!userId) return []

  const [{ data: analyses }, { data: wardrobes }] = await Promise.all([
    supabase()
      .from("analyses")
      .select("id, score, skin_type, face_shape, undertone, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase()
      .from("wardrobe_sessions")
      .select("id, occasion, style_vibes, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit),
  ])

  const analysisActivities: Activity[] = (analyses ?? []).map((r) => ({
    id: r.id,
    kind: "analysis" as const,
    title: "Facial Analysis",
    detail: [
      r.face_shape && `${r.face_shape} face`,
      r.skin_type && `${r.skin_type} skin`,
      r.undertone && `${r.undertone} undertone`,
      r.score && `Score: ${r.score}`,
    ]
      .filter(Boolean)
      .join(" · "),
    createdAt: r.created_at,
  }))

  const wardrobeActivities: Activity[] = (wardrobes ?? []).map((r) => ({
    id: r.id,
    kind: "wardrobe" as const,
    title: "Wardrobe Session",
    detail: [
      r.occasion,
      r.style_vibes?.length > 0 && r.style_vibes.slice(0, 2).join(", "),
    ]
      .filter(Boolean)
      .join(" · "),
    createdAt: r.created_at,
  }))

  return [...analysisActivities, ...wardrobeActivities]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
}

// ─── Chat messages ─────────────────────────────────────────────────────────────

export const getChatMessages = async (): Promise<ChatMessage[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("chat_messages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  return (data ?? []).map((r) => ({
    id: r.id,
    role: r.role as "user" | "assistant",
    content: r.content,
    createdAt: r.created_at,
  }))
}

export const saveChatMessage = async (
  role: "user" | "assistant",
  content: string
): Promise<string | null> => {
  const userId = await uid()
  if (!userId) return null

  const { data } = await supabase()
    .from("chat_messages")
    .insert({ user_id: userId, role, content })
    .select("id")
    .single()

  return data?.id ?? null
}

export const updateChatMessage = async (id: string, content: string): Promise<void> => {
  await supabase().from("chat_messages").update({ content }).eq("id", id)
}

export const clearChatMessages = async (): Promise<void> => {
  const userId = await uid()
  if (!userId) return

  await supabase().from("chat_messages").delete().eq("user_id", userId)
}

// ─── Skin profile ──────────────────────────────────────────────────────────────

export const getSkinProfile = async (): Promise<SkinProfile> => {
  const userId = await uid()
  if (!userId) return { skinType: "", undertone: "", concerns: [], goals: [] }

  const { data } = await supabase()
    .from("skin_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (!data) return { skinType: "", undertone: "", concerns: [], goals: [] }

  return {
    skinType: data.skin_type ?? "",
    undertone: data.undertone ?? "",
    concerns: data.concerns ?? [],
    goals: data.goals ?? [],
  }
}

export const saveSkinProfile = async (profile: SkinProfile): Promise<void> => {
  const userId = await uid()
  if (!userId) return

  await supabase().from("skin_profiles").upsert({
    user_id: userId,
    skin_type: profile.skinType,
    undertone: profile.undertone,
    concerns: profile.concerns,
    goals: profile.goals,
    updated_at: new Date().toISOString(),
  })
}

// ─── Pro profile ───────────────────────────────────────────────────────────────

export const getProProfile = async (): Promise<ProProfile> => {
  const userId = await uid()
  if (!userId) return { businessName: "", specializations: [], bio: "", location: "", phone: "" }

  const { data } = await supabase()
    .from("pro_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (!data) return { businessName: "", specializations: [], bio: "", location: "", phone: "" }

  return {
    businessName: data.business_name ?? "",
    specializations: data.specializations ?? [],
    bio: data.bio ?? "",
    location: data.location ?? "",
    phone: data.phone ?? "",
  }
}

export const saveProProfile = async (profile: ProProfile): Promise<void> => {
  const userId = await uid()
  if (!userId) return

  await supabase().from("pro_profiles").upsert({
    user_id: userId,
    business_name: profile.businessName,
    specializations: profile.specializations,
    bio: profile.bio,
    location: profile.location,
    phone: profile.phone,
    updated_at: new Date().toISOString(),
  })
}

// ─── Clients ───────────────────────────────────────────────────────────────────

export const getClients = async (): Promise<Client[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("clients")
    .select("*")
    .eq("pro_id", userId)
    .order("created_at", { ascending: false })

  return (data ?? []).map(mapClient)
}

export const getClient = async (id: string): Promise<Client | null> => {
  const { data } = await supabase()
    .from("clients")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  return data ? mapClient(data) : null
}

export const addClient = async (
  input: Pick<Client, "name" | "email" | "age" | "skinType" | "undertone" | "notes">
): Promise<Client> => {
  const userId = await uid()
  if (!userId) throw new Error("Not authenticated")

  const { data, error } = await supabase()
    .from("clients")
    .insert({
      pro_id: userId,
      name: input.name,
      email: input.email,
      age: input.age,
      skin_type: input.skinType,
      undertone: input.undertone,
      notes: input.notes,
      last_score: 0,
      last_session: new Date().toISOString().split("T")[0],
    })
    .select()
    .single()

  if (error) throw error
  return mapClient(data)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapClient = (r: any): Client => ({
  id: r.id,
  proId: r.pro_id,
  name: r.name,
  email: r.email ?? "",
  age: r.age ?? 0,
  skinType: r.skin_type ?? "",
  undertone: r.undertone ?? "",
  lastScore: r.last_score ?? 0,
  lastSession: r.last_session ?? "",
  notes: r.notes ?? "",
  createdAt: r.created_at,
})

// ─── Pro sessions ──────────────────────────────────────────────────────────────

export const getProSessions = async (): Promise<ProSession[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("pro_sessions")
    .select("*")
    .eq("pro_id", userId)
    .order("created_at", { ascending: false })

  return (data ?? []).map(mapProSession)
}

export const getClientSessions = async (clientId: string): Promise<ProSession[]> => {
  const userId = await uid()
  if (!userId) return []

  const { data } = await supabase()
    .from("pro_sessions")
    .select("*")
    .eq("pro_id", userId)
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })

  return (data ?? []).map(mapProSession)
}

export const addProSession = async (session: {
  clientId: string
  clientName: string
  date: string
  type: SessionType
  score?: number
  notes?: string
  analysisData?: AnalysisResult
}): Promise<ProSession> => {
  const userId = await uid()
  if (!userId) throw new Error("Not authenticated")

  const { data, error } = await supabase()
    .from("pro_sessions")
    .insert({
      pro_id: userId,
      client_id: session.clientId,
      client_name: session.clientName,
      date: session.date,
      type: session.type,
      score: session.score ?? null,
      notes: session.notes ?? "",
      analysis_data: session.analysisData ?? null,
    })
    .select()
    .single()

  if (error) throw error

  // Update client's last_score and last_session
  const updatePayload: Record<string, unknown> = { last_session: session.date }
  if (session.score != null) updatePayload.last_score = session.score

  await supabase()
    .from("clients")
    .update(updatePayload)
    .eq("id", session.clientId)

  return mapProSession(data)
}

export const getProStats = async (): Promise<{
  totalClients: number
  sessionsThisMonth: number
  recentSessions: ProSession[]
}> => {
  const userId = await uid()
  if (!userId) return { totalClients: 0, sessionsThisMonth: 0, recentSessions: [] }

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0]

  const [{ count: totalClients }, { count: sessionsThisMonth }, { data: recentData }] =
    await Promise.all([
      supabase()
        .from("clients")
        .select("id", { count: "exact", head: true })
        .eq("pro_id", userId),
      supabase()
        .from("pro_sessions")
        .select("id", { count: "exact", head: true })
        .eq("pro_id", userId)
        .gte("date", monthStart!),
      supabase()
        .from("pro_sessions")
        .select("*")
        .eq("pro_id", userId)
        .order("created_at", { ascending: false })
        .limit(5),
    ])

  return {
    totalClients: totalClients ?? 0,
    sessionsThisMonth: sessionsThisMonth ?? 0,
    recentSessions: (recentData ?? []).map(mapProSession),
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapProSession = (r: any): ProSession => ({
  id: r.id,
  proId: r.pro_id,
  clientId: r.client_id,
  clientName: r.client_name,
  date: r.date,
  type: r.type as SessionType,
  score: r.score ?? undefined,
  notes: r.notes ?? undefined,
  analysisData: r.analysis_data ?? undefined,
  createdAt: r.created_at,
})
