import { AppHeader } from "@/components/app/AppHeader"
import { SkinScoreCard } from "@/components/dashboard/SkinScoreCard"
import { QuickActions } from "@/components/dashboard/QuickActions"
import { RecentActivity } from "@/components/dashboard/RecentActivity"
import { createClient } from "@/lib/supabase/server"

export default async function ConsumerDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let lastAnalysis: any = null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let recentActivities: any[] = []

  if (user) {
    const [{ data: analysisData }, { data: analyses }, { data: wardrobes }] = await Promise.all([
      supabase
        .from("analyses")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("analyses")
        .select("id, score, skin_type, face_shape, undertone, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("wardrobe_sessions")
        .select("id, occasion, style_vibes, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(4),
    ])

    lastAnalysis = analysisData

    const analysisActivities = (analyses ?? []).map((r) => ({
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

    const wardrobeActivities = (wardrobes ?? []).map((r) => ({
      id: r.id,
      kind: "wardrobe" as const,
      title: "Wardrobe Session",
      detail: [
        r.occasion,
        r.style_vibes?.length > 0 && (r.style_vibes as string[]).slice(0, 2).join(", "),
      ]
        .filter(Boolean)
        .join(" · "),
      createdAt: r.created_at,
    }))

    recentActivities = [...analysisActivities, ...wardrobeActivities]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  }

  return (
    <>
      <AppHeader title="Dashboard" subtitle="Your personalized styling and skincare hub" />
      <div className="space-y-8 p-4 sm:p-8">
        <SkinScoreCard analysis={lastAnalysis} />
        <QuickActions />
        <RecentActivity activities={recentActivities} />
      </div>
    </>
  )
}
