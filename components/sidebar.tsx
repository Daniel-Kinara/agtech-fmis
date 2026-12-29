"use client"

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Beef, 
  Sprout, 
  Store, 
  LineChart, 
  Wallet,
  House,
  History,
  ArrowRightLeft,
  Cloud,
  LogOut
} from "lucide-react"
import { supabase } from '@/lib/supabase'

const routes = [
  { label: "Home", icon: House, href: "/", color: "text-[#f0b76d]" },
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard", color: "text-[#8fc99a]" },
  { label: "Livestock", icon: Beef, href: "/dashboard/livestock", color: "text-[#efaa68]" },
  { label: "Crops", icon: Sprout, href: "/dashboard/crops", color: "text-[#8fc99a]" },
  { label: "Crop Timeline", icon: History, href: "/dashboard/crops/timeline", color: "text-[#b5d5a8]" },
  { label: "Market Prices", icon: LineChart, href: "/dashboard/prices", color: "text-[#a7c7ad]" },
  { label: "Marketplace", icon: Store, href: "/dashboard/marketplace", color: "text-[#efbd7e]" },
  { label: "Financials", icon: Wallet, href: "/dashboard/analytics", color: "text-[#9cc8a2]" },
  { label: "Mixed Farming", icon: ArrowRightLeft, href: "/dashboard/mixed", color: "text-[#e6a454]" },
]
export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    const { error } = await supabase.auth.signOut()
    if (error) {
      setSigningOut(false)
      window.alert(`Could not log out: ${error.message}`)
      return
    }
    router.replace('/')
    router.refresh()
  }

  return (
    <div className="flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-colors duration-300">
      
      <div className="flex-1 overflow-y-auto px-5 py-6 scrollbar-hide sm:px-6">
        <Link href="/" className="flex items-center gap-2 mb-8 group">
          <div className="rounded-lg bg-[#de8c35] p-1.5 shadow-lg transition-transform group-hover:rotate-3">
            <Cloud className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-black uppercase tracking-tighter">
            Smart<span className="text-[#f0b76d]">Farm</span>
          </span>
        </Link>
        
        <nav aria-label="Dashboard navigation" className="space-y-1">
          {routes.map((route) => {
            const isActive = pathname === route.href
            return (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  "group flex w-full cursor-pointer justify-start rounded-xl p-3 text-[11px] font-black uppercase tracking-widest transition-all duration-200",
                  isActive 
                    ? "rounded-l-none border-l-4 border-[#e5a45d] bg-white/10 text-white shadow-sm"
                    : "text-[#c5d4c6] hover:bg-white/[0.07] hover:text-white"
                )}
              >
                <div className="flex items-center flex-1">
                  <route.icon className={cn("h-5 w-5 mr-3 transition-colors", route.color)} />
                  {route.label}
                </div>
              </Link>
            )
          })}
        </nav>
      </div>
      
      {/* 2. Fixed Bottom Section */}
      <div className="mt-auto border-t border-sidebar-border bg-sidebar/95 px-4 pb-6 backdrop-blur-sm">
        <div className="space-y-1 pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="group flex w-full items-center justify-start rounded-xl p-3 text-[11px] font-black uppercase tracking-widest text-[#c5d4c6] transition hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            <LogOut className="h-5 w-5 mr-3" />
            {signingOut ? "Logging out…" : "Log out"}
          </button>
        </div>

      </div>

    </div>
  )
}
