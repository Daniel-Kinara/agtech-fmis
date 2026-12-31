import Link from "next/link"
import { ArrowLeft, Cloud, Leaf, ShieldCheck } from "lucide-react"
import { AuthForm } from "@/components/auth-form"

export function AuthPageShell({ mode, nextPath, sessionExpired, accountCreated, confirmationEnabled }: { mode: "login" | "signup"; nextPath: string; sessionExpired?: boolean; accountCreated?: boolean; confirmationEnabled?: boolean }) {
  const isSignup = mode === "signup"
  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#183521] dark:bg-background dark:text-foreground">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="SmartFarm home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#164d37] text-white"><Cloud className="h-5 w-5" /></span>
          <span className="text-lg font-black tracking-[-.06em]">smart<span className="text-[#de8c35]">farm</span><span className="ml-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#778477] dark:text-muted-foreground">FMIS</span></span>
        </Link>
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#667568] transition hover:text-[#24613b] dark:text-muted-foreground dark:hover:text-emerald-300"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
      </header>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-5 sm:px-8 lg:grid-cols-[1fr_.85fr] lg:gap-20 lg:pb-24 lg:pt-12">
        <section className="hidden max-w-xl lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d8e4d6] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#4e7a57] dark:border-border dark:bg-card dark:text-emerald-300"><Leaf className="h-3.5 w-3.5" /> Farm work, in one place</div>
          <h1 className="mt-7 text-5xl font-semibold leading-[1.04] tracking-[-.06em]">{isSignup ? "Start with a clearer view of your farm." : "Welcome back to your farm workspace."}</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#667568] dark:text-muted-foreground">{isSignup ? "Create your account to organize crop, livestock, harvest, and financial records around the way your farm works." : "Sign in to continue with your fields, animals, crop activity, and farm records."}</p>
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#dce6da] bg-white p-4 dark:border-border dark:bg-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f1e7] text-[#4b8155] dark:bg-emerald-950/60 dark:text-emerald-300"><ShieldCheck className="h-5 w-5" /></span>
            <div><p className="text-sm font-semibold text-[#35513b] dark:text-card-foreground">Private account access</p><p className="mt-1 text-xs text-[#7a877b] dark:text-muted-foreground">Create an account with your email and password, then log in.</p></div>
          </div>
        </section>
        <section className="mx-auto w-full max-w-[480px] rounded-[1.8rem] border border-[#e0e7de] bg-white p-6 shadow-[0_24px_70px_-45px_rgba(26,60,37,.38)] dark:border-border dark:bg-card dark:shadow-2xl sm:p-9">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#54815c] dark:text-emerald-300">{isSignup ? "Create your workspace" : "Your account"}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#193924] dark:text-card-foreground">{isSignup ? "Create an account" : "Log in"}</h2>
            <p className="mt-2 text-sm leading-6 text-[#748075] dark:text-muted-foreground">{isSignup ? "Create your account with your email and password. You will be sent to log in after signup." : "Enter your email or phone number and password to open your SmartFarm workspace."}</p>
          </div>
          {sessionExpired && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-5 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200" role="status">
              You were signed out after 30 minutes without activity. Log in again to continue.
            </div>
          )}
          {accountCreated && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm leading-5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200" role="status">
              {confirmationEnabled
                ? "Account created. Supabase still requires email confirmation before login. Disable Confirm email in the Supabase Auth settings to allow immediate login."
                : "Account created. Log in with the email and password you just chose."}
            </div>
          )}
          <AuthForm mode={mode} nextPath={nextPath} />
          <p className="mt-6 text-center text-[11px] leading-5 text-[#909a90] dark:text-muted-foreground">By continuing, you agree to use SmartFarm to manage information for your own farm operation.</p>
        </section>
      </div>
    </main>
  )
}
