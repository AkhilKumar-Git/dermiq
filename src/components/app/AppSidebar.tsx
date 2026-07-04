"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  ScanFace,
  Shirt,
  MessageCircle,
  User,
  Users,
  ClipboardList,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

interface NavItem {
  href: string
  label: string
  icon: typeof LayoutDashboard
  disabled?: boolean
}

const consumerNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis", label: "Facial Analysis", icon: ScanFace },
  { href: "/wardrobe", label: "Wardrobe", icon: Shirt },
  { href: "/chat", label: "AI Chat", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: User },
]

const proNav: NavItem[] = [
  { href: "/pro/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pro/clients", label: "Clients", icon: Users },
  { href: "/pro/sessions", label: "Sessions", icon: ClipboardList },
  { href: "/pro/profile", label: "Profile", icon: User },
]

interface AppSidebarProps {
  variant: "consumer" | "pro"
}

export const AppSidebar = ({ variant }: AppSidebarProps) => {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navItems = variant === "pro" ? proNav : consumerNav

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const sidebarContent = (
    <>
      <Link href="/" className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal">
          <span className="text-sm font-bold text-white">D</span>
        </div>
        <span className="text-xl font-bold text-teal">DermIQ</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const classes = cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            item.disabled
              ? "cursor-not-allowed text-slate-muted/50"
              : isActive
                ? "bg-teal/10 text-teal"
                : "text-slate-muted hover:bg-slate-50 hover:text-slate"
          )

          if (item.disabled) {
            return (
              <span key={item.label} className={classes}>
                <item.icon className="h-5 w-5" />
                {item.label}
                <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-muted">
                  Soon
                </span>
              </span>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={classes}
              onClick={() => setMobileOpen(false)}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-muted transition-colors hover:bg-red-50 hover:text-red-600"
      >
        <LogOut className="h-5 w-5" />
        Log out
      </button>
    </>
  )

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-50 rounded-lg border border-slate-200 bg-white p-2 shadow-sm lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-100 bg-white p-6 transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
