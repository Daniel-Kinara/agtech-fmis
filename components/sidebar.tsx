"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  ArrowRightLeft,
  Beef,
  Cloud,
  FlaskConical,
  History,
  House,
  LayoutDashboard,
  LineChart,
  LogOut,
  Map,
  MonitorOff,
  Store,
  Wallet,
  Wheat,
} from "lucide-react"
import { supabase } from "@/lib/supabase"

const primaryRoutes = [
  { label: "Home", href: "/", icon: House, color: "text-[#f0b76d]" },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, color: "text-[#a9c9b1]" },
]

const serviceGroups = [
  {
    label: "Crops & fields",
    routes: [
      { label: "Field registry", href: "/dashboard/crops", icon: Map, color: "text-[#a9c9b1]" },
      { label: "Crop timeline", href: "/dashboard/crops/timeline", icon: History, color: "text-[#b7c6dc]" },
      { label: "Harvest records", href: "/dashboard/crops?service=harvest", icon: Wheat, color: "text-[#f0b76d]" },
      { label: "Soil health", href: "/dashboard/crops?service=soil", icon: FlaskConical, color: "text-[#9fc9cf]" },
    ],
  },
  {
    label: "Livestock",
    routes: [
      { label: "Herd records", href: "/dashboard/livestock", icon: Beef, color: "text-[#f0b76d]" },
      { label: "Health & treatments", href: "/dashboard/livestock?service=treatments", icon: FlaskConical, color: "text-[#b7c6dc]" },
    ],
  },
  {
    label: "Markets",
    routes: [
      { label: "Market prices", href: "/dashboard/prices", icon: LineChart, color: "text-[#9fc9cf]" },
      { label: "Marketplace", href: "/dashboard/marketplace", icon: Store, color: "text-[#f0b76d]" },
    ],
  },
  {
    label: "Farm planning",
    routes: [
      { label: "Financial overview", href: "/dashboard/analytics", icon: Wallet, color: "text-[#b7c6dc]" },
      { label: "Mixed farming", href: "/dashboard/mixed", icon: ArrowRightLeft, color: "text-[#a9c9b1]" },
    ],
  },
]

function isActiveRoute(href: string, pathname: string, service: string | null) {
  const [routePath, routeQuery] = href.split("?")
  if (routePath !== pathname) return false
  const expectedService = routeQuery?.match(/(?:^|&)service=([^&]+)/)?.[1]
  if (expectedService) return service === expectedService
  if (routePath === "/dashboard/crops" || routePath === "/dashboard/livestock") return service === null
  return true
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void } = {}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const [sessionFeedback, setSessionFeedback] = useState<string | null>(null)
  const [sessionFeedbackIsError, setSessionFeedbackIsError] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    setSessionFeedback(null)
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" })
      if (error) throw error
      router.replace("/")
      router.refresh()
    } catch (error) {
      setSessionFeedbackIsError(true)
      setSessionFeedback(`Could not finish signing out: ${error instanceof Error ? error.message : "Please try again."}`)
    } finally {
      setSigningOut(false)
    }
  }

  async function handleSignOutOtherSessions() {
    setSigningOut(true)
    setSessionFeedback(null)
    try {
      const { error } = await supabase.auth.signOut({ scope: "others" })
      if (error) throw error
      setSessionFeedbackIsError(false)
      setSessionFeedback("Other sessions can no longer refresh. They will end when their current access token expires.")
    } catch (error) {
      setSessionFeedbackIsError(true)
      setSessionFeedback(`Could not end other sessions: ${error instanceof Error ? error.message : "Please try again."}`)
    } finally {
      setSigningOut(false)
    }
  }

  const renderRoute = (route: { label: string; href: string; icon: typeof House; color: string }) => {
    const active = isActiveRoute(route.href, pathname, searchParams.get("service"))
    return (
      <Link
        key={route.href}
        href={route.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "group flex w-full items-center rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.11em] transition-colors duration-200",
          active
            ? "rounded-l-none border-l-[3px] border-[#e5a45d] bg-white/[0.09] pl-[9px] text-white"
            : "text-[#c5d0dc] hover:bg-white/[0.06] hover:text-white"
        )}
      >
        <route.icon className={cn("mr-3 h-[18px] w-[18px] shrink-0 transition-colors", route.color)} aria-hidden="true" />
        <span className="truncate">{route.label}</span>
      </Link>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 scrollbar-hide sm:px-5">
        <Link href="/" className="group mb-6 flex items-center gap-2.5 px-1" aria-label="SmartFarm home">
          <span className="rounded-lg bg-[#de8c35] p-1.5 shadow-sm transition-transform group-hover:rotate-3">
            <Cloud className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <span className="text-xl font-black uppercase tracking-tighter">
            Smart<span className="text-[#f0b76d]">Farm</span>
          </span>
        </Link>

        <nav aria-label="Dashboard navigation" className="space-y-5 pb-3">
          <div className="space-y-1">{primaryRoutes.map(renderRoute)}</div>

          {serviceGroups.map((group) => (
            <section key={group.label} aria-label={group.label} className="space-y-1">
              <h2 className="px-3 pb-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-sidebar-foreground/45">
                {group.label}
              </h2>
              {group.routes.map(renderRoute)}
            </section>
          ))}
        </nav>
      </div>

      <div className="shrink-0 border-t border-sidebar-border bg-sidebar/95 px-4 pb-4 pt-3 backdrop-blur-sm">
        {sessionFeedback && (
          <p role={sessionFeedbackIsError ? "alert" : "status"} className={`mb-2 px-3 text-xs leading-5 ${sessionFeedbackIsError ? "text-rose-300" : "text-emerald-300"}`}>
            {sessionFeedback}
          </p>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.11em] text-[#c5d0dc] transition hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
        >
          <LogOut className="mr-3 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {signingOut ? "Logging out…" : "Log out"}
        </button>
        <button
          type="button"
          onClick={handleSignOutOtherSessions}
          disabled={signingOut}
          className="mt-1 flex w-full items-center rounded-xl px-3 py-2 text-left text-[10px] font-semibold tracking-wide text-sidebar-foreground/60 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
        >
          <MonitorOff className="mr-3 h-4 w-4 shrink-0" aria-hidden="true" />
          {signingOut ? "Updating sessions…" : "Sign out other sessions"}
        </button>
      </div>
    </div>
  )
}
