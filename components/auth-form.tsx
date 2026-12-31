"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

type AuthMode = "login" | "signup"
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function toE164Phone(value: string) {
  let phone = value.replace(/[\s()-]/g, "")
  if (phone.startsWith("00")) phone = `+${phone.slice(2)}`
  if (/^0[17]\d{8}$/.test(phone)) phone = `+254${phone.slice(1)}`
  if (/^254[17]\d{8}$/.test(phone)) phone = `+${phone}`
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null
}

export function AuthForm({ mode, nextPath }: { mode: AuthMode; nextPath: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loginIdentifier, setLoginIdentifier] = useState("")
  const isSignup = mode === "signup"
  const switchHref = `${isSignup ? "/login" : "/signup"}?next=${encodeURIComponent(nextPath)}`

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get("password") ?? "")

    try {
      if (isSignup) {
        const fullName = String(formData.get("fullName") ?? "").trim()
        const email = String(formData.get("email") ?? "").trim().toLowerCase()
        const confirmPassword = String(formData.get("confirmPassword") ?? "")
        if (fullName.length < 2) throw new Error("Enter your name using at least 2 characters.")
        if (!emailPattern.test(email)) throw new Error("Enter a valid email address.")
        if (password.length < 8) throw new Error("Choose a password with at least 8 characters.")
        if (password !== confirmPassword) throw new Error("The passwords do not match.")

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        })

        if (signUpError) {
          if (/already (registered|exists)|user with this email address already exists/i.test(signUpError.message)) {
            throw new Error("This email already has an account. Log in with it or reset the password.")
          }
          throw signUpError
        }
        if (data.user?.identities?.length === 0) {
          throw new Error("This email already has an account. Log in with it or reset the password.")
        }

        if (data.session) await supabase.auth.signOut({ scope: "local" })
        router.replace(`/login?registered=1${data.session ? "" : "&confirmation=enabled"}`)
        router.refresh()
        return
      }

      const identifier = loginIdentifier.trim()
      if (!identifier) throw new Error("Enter the email address or phone number used for your account.")
      const isEmail = identifier.includes("@")
      if (isEmail && !emailPattern.test(identifier)) throw new Error("Enter a valid email address.")
      const phone = isEmail ? null : toE164Phone(identifier)
      if (!isEmail && !phone) throw new Error("Enter a valid email address or phone number.")

      const credentials = isEmail
        ? { email: identifier.toLowerCase(), password }
        : { phone: phone!, password }
      const { error: loginError } = await supabase.auth.signInWithPassword(credentials)
      if (loginError) throw loginError
      router.replace(nextPath)
      router.refresh()
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Something went wrong. Please try again."
      setError(/error sending confirmation email/i.test(message)
        ? "Supabase is still requiring a confirmation email, but its email service failed. Disable Confirm email in Supabase Auth settings. If this email appears in Auth → Users, remove that incomplete signup before trying again."
        : message)
    } finally {
      setBusy(false)
    }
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
        <Label htmlFor={isSignup ? "email" : "loginIdentifier"} className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">
          {isSignup ? "Email address" : "Email address or phone number"}
        </Label>
        <Input
          id={isSignup ? "email" : "loginIdentifier"}
          name={isSignup ? "email" : "loginIdentifier"}
          type={isSignup ? "email" : "text"}
          autoComplete={isSignup ? "email" : "username"}
          required
          value={isSignup ? undefined : loginIdentifier}
          onChange={isSignup ? undefined : (event) => setLoginIdentifier(event.target.value)}
          placeholder={isSignup ? "you@example.com" : "you@example.com or +254712345678"}
          className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground"
        />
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
