import { Users, ClipboardList, Calendar } from "lucide-react"
import Link from "next/link"

interface RecentSession {
  id: string
  client_name: string
  type: string
  date: string
  score?: number
}

interface ProDashboardContentProps {
  totalClients: number
  sessionsThisMonth: number
  recentSessions: RecentSession[]
}

export const ProDashboardContent = ({
  totalClients,
  sessionsThisMonth,
  recentSessions,
}: ProDashboardContentProps) => {
  const stats = [
    { label: "Total Clients", value: totalClients.toString(), icon: Users },
    { label: "Sessions This Month", value: sessionsThisMonth.toString(), icon: ClipboardList },
    { label: "Recent Sessions", value: recentSessions.length.toString(), icon: Calendar },
  ]

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-muted">{stat.label}</p>
              <stat.icon className="h-5 w-5 text-teal" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-slate">{stat.value}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate">Recent Sessions</h2>
          <Link
            href="/pro/sessions"
            className="text-sm font-medium text-teal hover:underline"
          >
            New session →
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-10 text-center">
            <ClipboardList className="mb-3 h-8 w-8 text-slate-muted/40" />
            <p className="text-sm text-slate-muted">No sessions yet</p>
            <Link
              href="/pro/clients"
              className="mt-3 text-sm font-medium text-teal hover:underline"
            >
              Add your first client
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-medium text-slate">{session.client_name}</p>
                  <p className="text-sm text-slate-muted">{session.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-muted">
                    {new Date(session.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                  {session.score != null ? (
                    <span className="inline-block rounded-full bg-teal/10 px-2 py-0.5 font-mono text-xs font-bold text-teal">
                      {session.score}
                    </span>
                  ) : (
                    <span className="inline-block rounded-full bg-teal/10 px-2 py-0.5 text-xs font-medium text-teal">
                      Completed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
