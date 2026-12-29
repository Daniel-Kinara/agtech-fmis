import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Beef,
  CalendarDays,
  Check,
  ChevronDown,
  Cloud,
  Leaf,
  LineChart,
  LockKeyhole,
  Map,
  Menu,
  ShieldCheck,
  Sprout,
  Store,
  Tractor,
  Wheat,
} from "lucide-react"

const services = [
  {
    title: "Fields & crops",
    description: "Map your plots, record planting and field work, and keep each crop cycle in view.",
    href: "/dashboard/crops",
    icon: Sprout,
    tone: "emerald",
    detail: "Field register · Crop timeline",
  },
  {
    title: "Livestock",
    description: "Keep animal profiles, weights, health status, and treatment history together.",
    href: "/dashboard/livestock",
    icon: Beef,
    tone: "amber",
    detail: "Herd records · Animal care",
  },
  {
    title: "Mixed farming",
    description: "Track how resources move between crops and livestock, from fodder to manure.",
    href: "/dashboard/mixed",
    icon: Tractor,
    tone: "orange",
    detail: "Resource flows · Farm synergy",
  },
  {
    title: "Harvest records",
    description: "Log what you harvest by crop, field, quantity, unit, and date.",
    href: "/dashboard/crops?service=harvest",
    icon: Wheat,
    tone: "lime",
    detail: "Yield history · Crop records",
  },
  {
    title: "Marketplace",
    description: "Prepare farm assets for listing and keep your sales inventory organized.",
    href: "/dashboard/marketplace",
    icon: Store,
    tone: "violet",
    detail: "Listings · Available assets",
  },
  {
    title: "Farm analytics",
    description: "Bring activity costs and harvest information together for clearer decisions.",
    href: "/dashboard/analytics",
    icon: BarChart3,
    tone: "blue",
    detail: "Costs · Performance overview",
  },
  {
    title: "Market prices",
    description: "Open the price workspace to review the market information available to your farm.",
    href: "/dashboard/prices",
    icon: LineChart,
    tone: "cyan",
    detail: "Price workspace · Market context",
  },
  {
    title: "Soil health",
    description: "Keep soil test readings and notes alongside the plots they describe.",
    href: "/dashboard/crops?service=soil",
    icon: Map,
    tone: "rose",
    detail: "Soil tests · Plot history",
  },
]

const toneClasses: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-800 ring-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900",
  amber: "bg-amber-50 text-amber-800 ring-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900",
  orange: "bg-orange-50 text-orange-800 ring-orange-100 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-900",
  lime: "bg-lime-50 text-lime-800 ring-lime-100 dark:bg-lime-950/60 dark:text-lime-300 dark:ring-lime-900",
  violet: "bg-violet-50 text-violet-800 ring-violet-100 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-900",
  blue: "bg-blue-50 text-blue-800 ring-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-900",
  cyan: "bg-cyan-50 text-cyan-800 ring-cyan-100 dark:bg-cyan-950/60 dark:text-cyan-300 dark:ring-cyan-900",
  rose: "bg-rose-50 text-rose-800 ring-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900",
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#f8f8f3] text-[#15251c] dark:bg-background dark:text-foreground">
      <header className="home-glass sticky top-0 z-50 border-b border-[#dfe5dc] bg-[#f8f8f3]/85">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="SmartFarm home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#164d37] text-white shadow-sm">
              <Cloud className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-black tracking-[-0.06em] text-[#173522] dark:text-foreground">
              smart<span className="text-[#de8c35]">farm</span>
              <span className="ml-1.5 align-middle text-[9px] font-bold uppercase tracking-[0.18em] text-[#718071] dark:text-muted-foreground">FMIS</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-[#5c6b5f] dark:text-muted-foreground lg:flex">
            <a className="transition hover:text-[#17613e]" href="#services">Services</a>
            <a className="transition hover:text-[#17613e]" href="#how-it-works">How it works</a>
            <a className="transition hover:text-[#17613e]" href="#about">Why SmartFarm</a>
          </nav>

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
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Open navigation</span>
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
        </div>
      </header>

      <section className="home-aurora relative isolate border-b border-[#e6e9e1]">
            <div className="pointer-events-none absolute -right-44 -top-56 -z-10 h-[660px] w-[660px] rounded-full bg-[#e4efdf] blur-[1px] dark:bg-emerald-300/5" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-12 lg:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#cbdacb] bg-white/75 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[#376847] shadow-sm dark:border-border dark:bg-card dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-[#4a9a57]" />
              One clear view of your farm
            </div>
            <h1 className="mt-7 text-[clamp(3.3rem,7vw,6.4rem)] font-semibold leading-[.98] tracking-[-0.075em] text-[#173522] dark:text-foreground">
              Run your farm with <span className="font-serif italic font-medium text-[#397b4b] dark:text-emerald-300">clarity.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-[#5e6c60] dark:text-muted-foreground sm:text-lg sm:leading-8">
              SmartFarm brings field work, crops, livestock, harvests, and farm finances into one practical workspace, so you can understand what is happening and plan what comes next.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="button-sheen inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#194d36] px-6 text-sm font-semibold text-white shadow-md shadow-[#164d37]/15 transition hover:-translate-y-0.5 hover:bg-[#113c29]">
                Get started <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#services" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c8] bg-white/70 px-6 text-sm font-semibold text-[#31533b] transition hover:bg-white dark:border-border dark:bg-card/70 dark:text-foreground dark:hover:bg-accent">
                Explore services <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#687568] dark:text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#4b8d58]" /> Private account access</span>
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-[#4b8d58]" /> Records organized by date</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
            <div className="absolute -left-5 top-10 h-24 w-24 rounded-full border border-[#d9e5d7] sm:-left-9" />
            <div className="absolute -bottom-7 right-7 h-20 w-20 rounded-full bg-[#f0dbb9]" />
            <div className="home-glass relative rounded-[2rem] border border-white/70 p-3 sm:rounded-[2.3rem] sm:p-4">
              <div className="rounded-[1.5rem] bg-[#f5f7f2] p-4 dark:bg-muted sm:rounded-[1.8rem] sm:p-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#e2e8df] pb-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e0eee1] text-[#2c7142] dark:bg-emerald-950/60 dark:text-emerald-300"><Leaf className="h-5 w-5" /></span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#7b897b] dark:text-muted-foreground">Farm workspace</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#203d2a] dark:text-foreground">Your operation, organized</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-[#64816a] ring-1 ring-[#e0e8dc] dark:bg-card dark:text-muted-foreground dark:ring-border">Preview</span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <PreviewTile label="Fields" value="Crop records" icon={Map} color="green" />
                  <PreviewTile label="Livestock" value="Health & care" icon={Beef} color="amber" />
                  <PreviewTile label="Harvest" value="Yield history" icon={Wheat} color="orange" />
                  <PreviewTile label="Activity" value="Costs & dates" icon={CalendarDays} color="blue" />
                </div>
                <div className="mt-4 rounded-2xl border border-[#e0e7dc] bg-white p-4 dark:border-border dark:bg-card sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#36513c] dark:text-card-foreground">A connected farm record</p>
                      <p className="mt-1 text-[11px] leading-5 text-[#829082] dark:text-muted-foreground">From field activity to harvest and review</p>
                    </div>
                    <BarChart3 className="h-4 w-4 text-[#508b5c]" />
                  </div>
                  <div className="mt-5 flex h-20 items-end gap-2" aria-label="Illustration of farm activity over time">
                    {[36, 52, 42, 70, 57, 82, 66, 92, 74, 100, 82, 94].map((height, index) => (
                      <div key={index} className={`flex-1 rounded-t-md ${index > 8 ? "bg-[#e4a35b]" : "bg-[#5a9a67]"}`} style={{ height: `${height}%` }} />
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-[9px] font-medium uppercase tracking-wider text-[#9aa49a] dark:text-muted-foreground"><span>Plan</span><span>Record</span><span>Review</span></div>
                </div>
              </div>
            </div>
            <div className="absolute -left-1 bottom-8 hidden items-center gap-2 rounded-2xl border border-[#e3e9df] bg-white px-4 py-3 text-xs font-semibold text-[#34533c] shadow-lg dark:border-border dark:bg-card dark:text-card-foreground sm:flex sm:-left-8">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e7f1e7]"><Check className="h-4 w-4 text-[#357344]" /></span>
              A home for your farm records
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#e3e9e0] bg-white dark:border-border dark:bg-background">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 py-9 sm:px-8 md:grid-cols-[1fr_auto] md:items-center">
          <p className="max-w-2xl text-sm leading-6 text-[#5d6c60] dark:text-muted-foreground">
            <span className="mr-2 font-bold text-[#214b31] dark:text-foreground">Built for the whole operation.</span>
            Keep farm records in one place, then use them to make the next decision with better context.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#42614a] dark:text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Sprout className="h-4 w-4 text-[#538c5a]" /> Crops</span>
            <span className="inline-flex items-center gap-2"><Beef className="h-4 w-4 text-[#c78442]" /> Livestock</span>
            <span className="inline-flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#6283a0]" /> Planning</span>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#56815d] dark:text-emerald-300">Your farm toolkit</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-.055em] text-[#173522] dark:text-foreground sm:text-5xl">The work you do, connected.</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#687568] dark:text-muted-foreground">Choose a service to see how SmartFarm helps you keep the details clear and the records useful.</p>
            </div>
            <p className="max-w-xs text-xs leading-5 text-[#798579] dark:text-muted-foreground">A free account is required to open a service and save farm information.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon
              return (
                <article key={service.title} className="group flex min-h-[278px] flex-col rounded-[1.6rem] border border-[#e0e6dc] bg-white p-5 shadow-[0_10px_35px_-28px_rgba(20,50,28,.45)] transition duration-200 hover:-translate-y-1 hover:border-[#afc8b1] hover:shadow-[0_20px_44px_-30px_rgba(20,50,28,.35)] dark:border-border dark:bg-card dark:hover:border-primary/60 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${toneClasses[service.tone]}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    <LockKeyhole className="mt-1 h-4 w-4 text-[#a5b0a5] dark:text-muted-foreground" aria-label="Account required" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#213c29] dark:text-card-foreground">{service.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#6b786c] dark:text-muted-foreground">{service.description}</p>
                  <div className="mt-5 border-t border-[#edf0eb] pt-4 dark:border-border">
                    <p className="text-[10px] font-semibold uppercase tracking-[.11em] text-[#899489] dark:text-muted-foreground">{service.detail}</p>
                    <Link href={service.href} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#287046] transition group-hover:gap-3 dark:text-emerald-300">
                      Explore service <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-[#dfe8dc] bg-[#eef3eb] px-5 py-20 dark:border-border dark:bg-muted sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#56815d] dark:text-emerald-300">A simple rhythm</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-.055em] text-[#173522] dark:text-foreground sm:text-5xl">From daily notes to a clearer plan.</h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            <StepCard number="01" title="Create your account" text="Register with your email, verify the address from your inbox, and sign in to your private farm workspace." icon={ShieldCheck} />
            <StepCard number="02" title="Record the work" text="Add fields, crop activity, animals, treatments, harvests, and resource transfers as your operation changes." icon={CalendarDays} />
            <StepCard number="03" title="Review and decide" text="Use your own records to understand current activity, costs, yields, and the next steps for your farm." icon={BarChart3} />
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#56815d] dark:text-emerald-300">Why SmartFarm</p>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-.055em] text-[#173522] dark:text-foreground sm:text-5xl">Your operation is more than a set of spreadsheets.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#687568] dark:text-muted-foreground">A farm connects land, animals, people, inputs, harvest, and money. SmartFarm gives those records a shared place so you can follow the work across the season.</p>
            <Link href="/signup" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#287046] dark:text-emerald-300">Start your farm workspace <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ValueCard icon={Leaf} title="Made for real farm workflows" text="Capture the practical details behind field, crop, livestock, and mixed-farming work." />
            <ValueCard icon={CalendarDays} title="Keep the story over time" text="Organize activity and care records around dates, fields, animals, and harvests." />
            <ValueCard icon={BarChart3} title="See useful context" text="Bring operational and financial information together to support everyday choices." />
            <ValueCard icon={ShieldCheck} title="Personal account space" text="Sign in to work with your farm records. Data access is protected by account-level policies." />
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#26372e] text-white shadow-[0_28px_70px_-40px_rgba(18,40,27,.52)] sm:rounded-[2.5rem]">
          <div className="grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1fr_auto] lg:px-16">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#c9e4c9]"><LockKeyhole className="h-3.5 w-3.5" /> Your next step starts here</div>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Bring your farm records into one place.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#d2e1d4]">Create an account to get started, or log in to continue working in your farm workspace.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/signup" className="button-sheen inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#f1c078] px-6 text-sm font-bold text-[#213b29] transition hover:bg-[#ffd18d]">Create your account <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10">Log in to SmartFarm</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#dfe5dc] bg-white px-5 py-8 dark:border-border dark:bg-background sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-black tracking-tight text-[#173522] dark:text-foreground"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#164d37] text-white"><Cloud className="h-4 w-4" /></span>smart<span className="-ml-2 text-[#de8c35]">farm</span><span className="text-[9px] uppercase tracking-[.15em] text-[#899489] dark:text-muted-foreground">FMIS</span></Link>
          <p className="text-xs leading-5 text-[#7b887b] dark:text-muted-foreground">Farm operations, connected in one workspace.</p>
          <div className="flex gap-5 text-xs font-semibold text-[#59715f] dark:text-muted-foreground"><Link href="/login" className="hover:text-[#1d633d] dark:hover:text-emerald-300">Log in</Link><Link href="/signup" className="hover:text-[#1d633d] dark:hover:text-emerald-300">Create account</Link></div>
        </div>
      </footer>
    </main>
  )
}

function PreviewTile({ label, value, icon: Icon, color }: { label: string; value: string; icon: typeof Map; color: "green" | "amber" | "orange" | "blue" }) {
  const styles = {
    green: "bg-[#e7f1e7] text-[#397b4b] dark:bg-emerald-950/60 dark:text-emerald-300",
    amber: "bg-[#f6ecd9] text-[#b78137] dark:bg-amber-950/60 dark:text-amber-300",
    orange: "bg-[#f8e8dc] text-[#c07843] dark:bg-orange-950/60 dark:text-orange-300",
    blue: "bg-[#e5edf2] text-[#5c8295] dark:bg-sky-950/60 dark:text-sky-300",
  }
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#e3e9e0] bg-white p-3 dark:border-border dark:bg-card">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${styles[color]}`}><Icon className="h-4 w-4" /></span>
      <span className="min-w-0"><span className="block text-[9px] font-bold uppercase tracking-[.13em] text-[#97a097] dark:text-muted-foreground">{label}</span><span className="mt-0.5 block truncate text-[11px] font-semibold text-[#36513c] dark:text-card-foreground">{value}</span></span>
    </div>
  )
}

function StepCard({ number, title, text, icon: Icon }: { number: string; title: string; text: string; icon: typeof ShieldCheck }) {
  return (
    <article className="rounded-[1.6rem] border border-[#dce6da] bg-white p-6 dark:border-border dark:bg-card sm:p-7">
      <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.16em] text-[#88a38a] dark:text-muted-foreground">{number}</span><Icon className="h-5 w-5 text-[#538a5d] dark:text-emerald-300" /></div>
      <h3 className="mt-8 text-lg font-semibold text-[#25412d] dark:text-card-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#6b786c] dark:text-muted-foreground">{text}</p>
    </article>
  )
}

function ValueCard({ icon: Icon, title, text }: { icon: typeof Leaf; title: string; text: string }) {
  return (
    <article className="rounded-[1.5rem] border border-[#e1e7de] bg-white p-5 dark:border-border dark:bg-card sm:p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf2e8] text-[#4d8659] dark:bg-emerald-950/60 dark:text-emerald-300"><Icon className="h-5 w-5" /></span>
      <h3 className="mt-4 text-sm font-semibold text-[#28432f] dark:text-card-foreground">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-[#738073] dark:text-muted-foreground">{text}</p>
    </article>
  )
}
