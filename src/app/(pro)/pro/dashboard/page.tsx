import { AppHeader } from "@/components/app/AppHeader"
import { ProDashboardContent } from "@/components/dashboard/ProDashboardContent"
import { createClient } from "@/lib/supabase/server"

export default async function ProDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let totalClients = 0
  let sessionsThisMonth = 0
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let recentSessions: any[] = []

  if (user) {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0]

    const [{ count: tc }, { count: stm }, { data: rs }] = await Promise.all([
      supabase
        .from("clients")
        .select("id", { count: "exact", head: true })
        .eq("pro_id", user.id),
      supabase
        .from("pro_sessions")
        .select("id", { count: "exact", head: true })
        .eq("pro_id", user.id)
        .gte("date", monthStart!),
      supabase
        .from("pro_sessions")
        .select("id, client_name, type, date, score")
        .eq("pro_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ])

    totalClients = tc ?? 0
    sessionsThisMonth = stm ?? 0
    recentSessions = rs ?? []
  }

  return (
    <>
      <AppHeader title="Pro Dashboard" subtitle="Manage clients and sessions" />
      <div className="p-4 sm:p-8">
        <ProDashboardContent
          totalClients={totalClients}
          sessionsThisMonth={sessionsThisMonth}
          recentSessions={recentSessions}
        />
      </div>
    </>
  )
}
