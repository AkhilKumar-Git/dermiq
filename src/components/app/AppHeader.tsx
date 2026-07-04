"use client"

import { Bell } from "lucide-react"
import { useUser } from "@/hooks/use-user"

interface AppHeaderProps {
  title: string
  subtitle?: string
}

export const AppHeader = ({ title, subtitle }: AppHeaderProps) => {
  const { profile } = useUser()

  const initials = profile?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "DU"

  return (
    <header className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-8">
      <div className="pl-10 lg:pl-0">
        <h1 className="text-xl font-bold text-slate sm:text-2xl">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-muted">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-muted transition-colors hover:bg-slate-50 hover:text-slate"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal" />
        </button>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate">
              {profile?.name ?? "Loading..."}
            </p>
            <p className="text-xs capitalize text-slate-muted">
              {profile?.role ?? ""}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender font-mono text-xs font-bold text-teal">
            {initials}
          </div>
        </div>
      </div>
    </header>
  )
}
