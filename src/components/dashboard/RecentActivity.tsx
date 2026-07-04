import { ScanFace, Shirt, MessageCircle } from "lucide-react"
import Link from "next/link"

interface Activity {
  id: string
  kind: "analysis" | "wardrobe"
  title: string
  detail: string
  createdAt: string
}

interface RecentActivityProps {
  activities: Activity[]
}

const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}

export const RecentActivity = ({ activities }: RecentActivityProps) => {
  if (activities.length === 0) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate">Recent Activity</h2>
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-10 text-center">
          <MessageCircle className="mb-3 h-8 w-8 text-slate-muted/40" />
          <p className="text-sm font-medium text-slate">No activity yet</p>
          <p className="mt-1 text-xs text-slate-muted">
            Complete an analysis or wardrobe session to see it here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate">Recent Activity</h2>
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white">
        {activities.map((activity) => {
          const Icon = activity.kind === "analysis" ? ScanFace : Shirt
          return (
            <div key={activity.id} className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-lavender/50">
                <Icon className="h-5 w-5 text-teal" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate">{activity.title}</p>
                <p className="truncate text-sm text-slate-muted">{activity.detail}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-muted">
                {timeAgo(activity.createdAt)}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex gap-3">
        <Link
          href="/analysis"
          className="flex-1 rounded-xl border border-slate-100 bg-white py-2 text-center text-xs font-medium text-slate-muted transition-colors hover:border-teal/30 hover:text-teal"
        >
          New Analysis
        </Link>
        <Link
          href="/wardrobe"
          className="flex-1 rounded-xl border border-slate-100 bg-white py-2 text-center text-xs font-medium text-slate-muted transition-colors hover:border-teal/30 hover:text-teal"
        >
          Wardrobe Session
        </Link>
      </div>
    </div>
  )
}
