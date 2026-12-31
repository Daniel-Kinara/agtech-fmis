"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { SESSION_IDLE_TIMEOUT_MS } from "@/lib/auth-session"

const ACTIVITY_KEY = "smartfarm:last-activity"

export function SessionIdleLogout() {
  const router = useRouter()

  useEffect(() => {
    let lastActivity = Date.now()
    let lastWrite = 0
    let loggingOut = false

    const recordActivity = () => {
      const now = Date.now()
      lastActivity = now
      if (now - lastWrite > 1000) {
        localStorage.setItem(ACTIVITY_KEY, String(now))
        lastWrite = now
      }
    }

    const syncActivity = (event: StorageEvent) => {
      if (event.key !== ACTIVITY_KEY || !event.newValue) return
      const timestamp = Number(event.newValue)
      if (Number.isFinite(timestamp)) lastActivity = Math.max(lastActivity, timestamp)
    }

    const enforceTimeout = async () => {
      if (loggingOut || Date.now() - lastActivity < SESSION_IDLE_TIMEOUT_MS) return
      loggingOut = true
      await supabase.auth.signOut({ scope: "local" })
      localStorage.removeItem(ACTIVITY_KEY)
      router.replace("/login?reason=idle")
      router.refresh()
    }

    const activityEvents = ["pointerdown", "keydown", "touchstart", "wheel"] as const
    activityEvents.forEach((eventName) => window.addEventListener(eventName, recordActivity, { passive: true }))
    window.addEventListener("storage", syncActivity)
    document.addEventListener("visibilitychange", enforceTimeout)
    const interval = window.setInterval(enforceTimeout, 15_000)

    return () => {
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, recordActivity))
      window.removeEventListener("storage", syncActivity)
      document.removeEventListener("visibilitychange", enforceTimeout)
      window.clearInterval(interval)
    }
  }, [router])

  return null
}
