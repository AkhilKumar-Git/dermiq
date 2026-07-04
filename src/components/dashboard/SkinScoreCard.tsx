import { TrendingUp, ScanFace } from "lucide-react"
import Link from "next/link"

interface Analysis {
  score: number
  hydration?: string
  symmetry?: number
  undertone?: string
}

interface SkinScoreCardProps {
  analysis: Analysis | null
}

export const SkinScoreCard = ({ analysis }: SkinScoreCardProps) => {
  if (!analysis) {
    return (
      <div className="rounded-2xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/30 p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-muted">Skin Health Score</p>
            <p className="mt-2 font-mono text-4xl font-bold text-slate-muted">—</p>
            <p className="mt-1 text-sm text-slate-muted">No analysis yet</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10">
            <ScanFace className="h-5 w-5 text-teal/50" />
          </div>
        </div>
        <div className="mt-5 border-t border-teal/10 pt-4">
          <Link
            href="/analysis"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
          >
            <ScanFace className="h-4 w-4" />
            Run your first analysis
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/30 p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-muted">Skin Health Score</p>
          <p className="mt-1 font-mono text-4xl font-bold text-teal">{analysis.score}</p>
          <p className="mt-1 text-sm text-slate-muted">Based on your last analysis</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-teal/10 px-3 py-1 text-sm font-medium text-teal">
          <TrendingUp className="h-4 w-4" />
          {analysis.score >= 80 ? "Excellent" : analysis.score >= 65 ? "Good" : "Fair"}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4 border-t border-teal/10 pt-4">
        {[
          { label: "Hydration", value: analysis.hydration ?? "—" },
          { label: "Symmetry", value: analysis.symmetry ? `${analysis.symmetry}%` : "—" },
          { label: "Tone", value: analysis.undertone ?? "—" },
        ].map((metric) => (
          <div key={metric.label}>
            <p className="text-xs text-slate-muted">{metric.label}</p>
            <p className="font-mono text-sm font-semibold text-slate">{metric.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
