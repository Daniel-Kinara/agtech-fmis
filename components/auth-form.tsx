"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

type AuthMode = "login" | "signup"

export function AuthForm({ mode, nextPath }: { mode: AuthMode; nextPath: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const isSignup = mode === "signup"
  const switchHref = `${isSignup ? "/login" : "/signup"}?next=${encodeURIComponent(nextPath)}`

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setConfirmationSent(false)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.")
      setBusy(false)
      return
    }

    try {
      if (isSignup) {
        const fullName = String(formData.get("fullName") ?? "").trim()
        const confirmPassword = String(formData.get("confirmPassword") ?? "")
        if (fullName.length < 2) {
          setError("Enter your name using at least 2 characters.")
          return
        }
        if (password.length < 8) {
          setError("Choose a password with at least 8 characters.")
          return
        }
        if (password !== confirmPassword) {
          setError("The passwords do not match.")
          return
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        })
        if (signUpError) throw signUpError

        if (data.session) {
          router.replace(nextPath)
          router.refresh()
        } else {
          setConfirmationSent(true)
        }
        return
      }

      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
      if (loginError) throw loginError
      router.replace(nextPath)
      router.refresh()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (confirmationSent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5" role="status">
        <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-emerald-950">Check your inbox to verify your email</h2>
        <p className="mt-2 text-sm leading-6 text-emerald-900/80">We sent an account confirmation link. Open it on this device to verify your address and finish signing in.</p>
        <p className="mt-4 text-xs leading-5 text-emerald-900/70">If you do not see the message, check your spam folder or confirm that email confirmation is enabled in your Supabase Auth settings.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div role="alert" className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {isSignup && (
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Full name</Label>
          <Input id="fullName" name="fullName" autoComplete="name" required minLength={2} placeholder="Your name" className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Email address</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Password</Label>
        <Input id="password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={isSignup ? 8 : undefined} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
      </div>
      {isSignup && (
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Confirm password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} placeholder="Enter your password again" className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
        </div>
      )}
      <Button type="submit" disabled={busy} className="mt-2 h-11 w-full rounded-xl bg-[#194d36] font-semibold text-white hover:bg-[#113c29]">
        {busy ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> {isSignup ? "Creating account…" : "Signing in…"}</> : isSignup ? "Create account" : "Log in"}
      </Button>
      <p className="pt-1 text-center text-sm text-[#718072] dark:text-muted-foreground">
        {isSignup ? "Already have an account?" : "New to SmartFarm?"}{" "}
        <Link href={switchHref} className="font-semibold text-[#287046] underline-offset-4 hover:underline dark:text-emerald-300">{isSignup ? "Log in" : "Create an account"}</Link>
      </p>
    </form>
  )
}
