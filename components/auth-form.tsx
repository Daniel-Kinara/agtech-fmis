"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, LoaderCircle, Mail, MessageSquareText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

type AuthMode = "login" | "signup"
type SignupVerification = "email-link" | "email-code" | "sms-code"

type PendingVerification = {
  method: SignupVerification
  destination: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function toE164Phone(value: string) {
  let phone = value.replace(/[\s()-]/g, "")

  if (phone.startsWith("00")) phone = `+${phone.slice(2)}`
  if (/^0[17]\d{8}$/.test(phone)) phone = `+254${phone.slice(1)}`
  if (/^254[17]\d{8}$/.test(phone)) phone = `+${phone}`

  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null
}

export function AuthForm({
  mode,
  nextPath,
  verificationFailed = false,
}: {
  mode: AuthMode
  nextPath: string
  verificationFailed?: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [signupVerification, setSignupVerification] = useState<SignupVerification>("email-link")
  const [pendingVerification, setPendingVerification] = useState<PendingVerification | null>(null)
  const [otp, setOtp] = useState("")
  const [loginIdentifier, setLoginIdentifier] = useState("")
  const isSignup = mode === "signup"
  const switchHref = `${isSignup ? "/login" : "/signup"}?next=${encodeURIComponent(nextPath)}`

  function emailCallbackUrl() {
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
  }

  function continueToDashboard() {
    router.replace(nextPath)
    router.refresh()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setNotice(null)

    const formData = new FormData(event.currentTarget)
    const password = String(formData.get("password") ?? "")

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

        const metadata = {
          data: {
            full_name: fullName,
            verification_method: signupVerification,
          },
        }
        const isSms = signupVerification === "sms-code"
        let destination = String(formData.get(isSms ? "phone" : "email") ?? "").trim()

        if (isSms) {
          const normalizedPhone = toE164Phone(destination)
          if (!normalizedPhone) {
            setError("Enter a valid phone number, such as +254712345678 or 0712 345 678.")
            return
          }
          destination = normalizedPhone
        } else {
          destination = destination.toLowerCase()
          if (!emailPattern.test(destination)) {
            setError("Enter a valid email address.")
            return
          }
        }

        const { data, error: signUpError } = isSms
          ? await supabase.auth.signUp({
              phone: destination,
              password,
              options: { ...metadata, channel: "sms" },
            })
          : await supabase.auth.signUp({
              email: destination,
              password,
              options: { ...metadata, emailRedirectTo: emailCallbackUrl() },
            })

        if (signUpError) throw signUpError

        if (data.session) {
          continueToDashboard()
        } else {
          setOtp("")
          setPendingVerification({ method: signupVerification, destination })
        }
        return
      }

      const identifier = loginIdentifier.trim()
      if (!identifier) {
        setError("Enter the email address or phone number used for your account.")
        return
      }

      const isEmail = identifier.includes("@")
      if (isEmail && !emailPattern.test(identifier)) {
        setError("Enter a valid email address.")
        return
      }
      const phone = isEmail ? null : toE164Phone(identifier)
      if (!isEmail && !phone) {
        setError("Enter a valid email address or phone number.")
        return
      }

      const credentials = isEmail
        ? { email: identifier.toLowerCase(), password }
        : { phone: phone!, password }
      const { error: loginError } = await supabase.auth.signInWithPassword(credentials)
      if (loginError) throw loginError
      continueToDashboard()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pendingVerification) return

    setBusy(true)
    setError(null)
    setNotice(null)

    try {
      const token = otp.trim()
      if (!/^\d{6}$/.test(token)) {
        setError("Enter the 6-digit code from your message.")
        return
      }

      const result = pendingVerification.method === "sms-code"
        ? await supabase.auth.verifyOtp({
            phone: pendingVerification.destination,
            token,
            type: "sms",
          })
        : await supabase.auth.verifyOtp({
            email: pendingVerification.destination,
            token,
            type: "email",
          })

      if (result.error) throw result.error
      continueToDashboard()
    } catch (verificationError) {
      setError(verificationError instanceof Error
        ? verificationError.message
        : "That code could not be verified. Request a new code and try again.")
    } finally {
      setBusy(false)
    }
  }

  async function handleResend() {
    setBusy(true)
    setError(null)
    setNotice(null)

    try {
      if (pendingVerification?.method === "sms-code") {
        const { error: resendError } = await supabase.auth.resend({
          type: "sms",
          phone: pendingVerification.destination,
        })
        if (resendError) throw resendError
        setNotice("A new SMS code has been sent.")
        return
      }

      const email = pendingVerification?.destination || loginIdentifier.trim().toLowerCase()
      if (!emailPattern.test(email)) {
        setError("Enter the email address used when creating the account.")
        return
      }

      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: emailCallbackUrl() },
      })
      if (resendError) throw resendError
      setNotice(pendingVerification?.method === "email-code"
        ? "A new email code has been sent."
        : "A new confirmation email has been sent.")
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : "Could not resend the verification message.")
    } finally {
      setBusy(false)
    }
  }

  if (pendingVerification) {
    const isSms = pendingVerification.method === "sms-code"
    const isLink = pendingVerification.method === "email-link"
    const destinationLabel = isSms ? "phone" : "email"

    return (
      <section className="space-y-4" aria-live="polite">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
          {isLink ? (
            <Mail className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          ) : isSms ? (
            <MessageSquareText className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          )}
          <h3 className="mt-3 text-base font-semibold text-emerald-950 dark:text-emerald-100">
            {isLink ? "Check your email for the confirmation link" : `Enter the code sent to your ${destinationLabel}`}
          </h3>
          <p className="mt-2 break-words text-sm leading-6 text-emerald-900/80 dark:text-emerald-200/80">
            {isLink
              ? `Open the message sent to ${pendingVerification.destination} and follow its link in this browser to finish signing in.`
              : `We sent a 6-digit code to ${pendingVerification.destination}.`}
          </p>
        </div>

        {!isLink && (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="verification-code">Verification code</Label>
              <Input
                id="verification-code"
                name="token"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit code"
                required
                className="h-12 text-center text-lg tracking-[0.45em]"
              />
            </div>
            <Button type="submit" disabled={busy || otp.length !== 6} className="h-11 w-full rounded-xl bg-[#194d36] font-semibold text-white hover:bg-[#113c29]">
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
              Verify and continue
            </Button>
          </form>
        )}

        {error && (
          <div role="alert" className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {notice && <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">{notice}</p>}

        <div className="flex flex-col items-center gap-2 text-sm">
          <button type="button" onClick={handleResend} disabled={busy} className="font-semibold text-[#287046] underline-offset-4 hover:underline disabled:opacity-60 dark:text-emerald-300">
            Resend {isSms ? "SMS code" : isLink ? "confirmation email" : "email code"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPendingVerification(null)
              setOtp("")
              setError(null)
              setNotice(null)
            }}
            className="text-muted-foreground underline-offset-4 hover:underline"
          >
            Change sign-up details
          </button>
        </div>
      </section>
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
      {notice && <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">{notice}</p>}

      {isSignup && (
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Full name</Label>
          <Input id="fullName" name="fullName" autoComplete="name" required minLength={2} placeholder="Your name" className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
        </div>
      )}

      {isSignup && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Choose how to verify your account</legend>
          <div className="grid gap-2">
            <VerificationChoice
              selected={signupVerification === "email-link"}
              onSelect={() => setSignupVerification("email-link")}
              icon={<Mail className="h-4 w-4" aria-hidden="true" />}
              title="Email confirmation link"
              detail="Open the link in your email to finish signing up."
            />
            <VerificationChoice
              selected={signupVerification === "email-code"}
              onSelect={() => setSignupVerification("email-code")}
              icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              title="Email one-time code"
              detail="Enter a 6-digit code sent to your email."
            />
            <VerificationChoice
              selected={signupVerification === "sms-code"}
              onSelect={() => setSignupVerification("sms-code")}
              icon={<MessageSquareText className="h-4 w-4" aria-hidden="true" />}
              title="SMS one-time code"
              detail="Enter a 6-digit code sent to your phone."
            />
          </div>
        </fieldset>
      )}

      {isSignup && signupVerification === "sms-code" ? (
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-semibold text-[#33483a] dark:text-card-foreground">Phone number</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" required placeholder="+254712345678" className="h-11 rounded-xl border-[#dce4da] bg-white text-[#183521] focus-visible:ring-[#50855a] dark:border-border dark:bg-background dark:text-foreground" />
          <p className="text-xs text-muted-foreground">Use an international number or a Kenyan number such as 0712 345 678.</p>
        </div>
      ) : (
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
      )}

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

      {!isSignup && verificationFailed && (
        <Button type="button" variant="link" onClick={handleResend} disabled={busy} className="h-auto px-0 text-sm font-semibold text-[#287046] dark:text-emerald-300">
          Resend email confirmation
        </Button>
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

function VerificationChoice({
  selected,
  onSelect,
  icon,
  title,
  detail,
}: {
  selected: boolean
  onSelect: () => void
  icon: React.ReactNode
  title: string
  detail: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? "border-[#4b8155] bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30" : "border-border bg-background hover:bg-muted"}`}
    >
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" : "bg-muted text-muted-foreground"}`}>
        {icon}
      </span>
      <span>
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{detail}</span>
      </span>
    </button>
  )
}
