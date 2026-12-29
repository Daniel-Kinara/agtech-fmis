"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, ChevronDown, Cloud, LayoutDashboard, LogOut } from "lucide-react"
import { ModuleDrawer } from "@/components/module-drawer"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { supabase } from "@/lib/supabase"
import { toHomeViewer, type HomeViewer } from "@/lib/home-viewer"

export function HomeNavigation({ initialViewer }: { initialViewer: HomeViewer | null }) {
  const [viewer, setViewer] = useState(initialViewer)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setViewer(session?.user ? toHomeViewer(session.user) : null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <header className="home-glass sticky top-0 z-50 border-b border-[#dfe5dc] bg-[#f8f8f3]/90 dark:border-border dark:bg-background/85">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="SmartFarm home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#164d37] text-white shadow-sm">
            <Cloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-black tracking-[-0.06em] text-[#173522] dark:text-foreground">
            smart<span className="text-[#de8c35]">farm</span>
            <span className="ml-1.5 align-middle text-[9px] font-bold uppercase tracking-[0.18em] text-[#718071] dark:text-muted-foreground">FMIS</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-sm font-medium text-[#5c6b5f] dark:text-muted-foreground lg:flex">
          <a className="transition hover:text-[#17613e] dark:hover:text-emerald-300" href="#services">Services</a>
          <a className="transition hover:text-[#17613e] dark:hover:text-emerald-300" href="#how-it-works">How it works</a>
          <a className="transition hover:text-[#17613e] dark:hover:text-emerald-300" href="#about">Why SmartFarm</a>
        </nav>

        {viewer ? (
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <ModuleDrawer />
            <HomeProfileMenu viewer={viewer} />
          </div>
        ) : (
          <>
            <div className="hidden items-center gap-3 sm:flex">
              <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#34463a] transition hover:bg-white dark:text-foreground dark:hover:bg-accent">
                Log in
              </Link>
              <Link href="/signup" className="button-sheen inline-flex items-center gap-2 rounded-full bg-[#194d36] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#113c29]">
                Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <details className="group relative sm:hidden">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-[#dfe5dc] bg-white text-[#294b36] dark:border-border dark:bg-card dark:text-card-foreground [&::-webkit-details-marker]:hidden">
                <span className="sr-only">Open navigation</span>
                <span className="flex flex-col gap-1.5" aria-hidden="true">
                  <span className="h-0.5 w-5 rounded-full bg-current" />
                  <span className="h-0.5 w-5 rounded-full bg-current" />
                  <span className="h-0.5 w-5 rounded-full bg-current" />
                </span>
              </summary>
              <nav aria-label="Mobile navigation" className="absolute right-0 top-12 flex w-56 flex-col gap-1 rounded-2xl border border-[#dfe5dc] bg-white p-2 shadow-xl dark:border-border dark:bg-card dark:text-card-foreground">
                <a href="#services" className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f1f5ef] dark:hover:bg-accent">Services</a>
                <a href="#how-it-works" className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f1f5ef] dark:hover:bg-accent">How it works</a>
                <a href="#about" className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f1f5ef] dark:hover:bg-accent">Why SmartFarm</a>
                <div className="my-1 border-t border-[#e7ebe4] dark:border-border" />
                <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#f1f5ef] dark:hover:bg-accent">Log in</Link>
                <Link href="/signup" className="button-sheen rounded-xl bg-[#194d36] px-3 py-2.5 text-sm font-semibold text-white">Create account</Link>
              </nav>
            </details>
          </>
        )}
      </div>
    </header>
  )
}

function HomeProfileMenu({ viewer }: { viewer: HomeViewer }) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSignOut() {
    setSigningOut(true)
    setError(null)

    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" })
      if (signOutError) throw signOutError

      router.replace("/")
      router.refresh()
    } catch {
      setError("This browser may be signed out, but the server could not confirm revocation.")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label={`Open account menu for ${viewer.name}`}
            className="h-11 max-w-[min(13rem,48vw)] gap-2 rounded-full border border-[#dfe5dc] bg-white/75 px-2.5 text-left text-[#233b2a] shadow-sm hover:bg-white dark:border-border dark:bg-card dark:text-card-foreground dark:hover:bg-accent sm:gap-2.5 sm:px-3"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e5eee2] text-xs font-bold text-[#2d6940] ring-1 ring-[#d5e3d2] dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-800">
              {viewer.initials}
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block truncate text-xs font-semibold leading-4">{viewer.name}</span>
              <span className="block max-w-28 truncate text-[10px] leading-4 text-[#7b887b] dark:text-muted-foreground">{viewer.contact}</span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[#748075] dark:text-muted-foreground" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-2xl border-border bg-popover p-2 text-popover-foreground shadow-xl">
          <DropdownMenuLabel className="px-3 py-2">
            <span className="block truncate text-sm font-semibold text-foreground">{viewer.name}</span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{viewer.contact}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5">
            <Link href="/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" aria-hidden="true" />Open dashboard</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={signingOut}
            onSelect={() => void handleSignOut()}
            className="cursor-pointer rounded-xl px-3 py-2.5"
          >
            <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
            {signingOut ? "Signing out…" : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {error && (
        <p role="alert" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 shadow-lg dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
          {error}
        </p>
      )}
    </div>
  )
}
