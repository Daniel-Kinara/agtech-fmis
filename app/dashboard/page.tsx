"use client"

import { AlertCircle, Beef, Scale, Sprout, Store } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useFarm } from "@/services/context/FarmContext"

export default function SmartFarmDashboard() {
  const { livestock: animals, fields, loading, error } = useFarm()
  const totalWeight = animals.reduce(
    (total, animal) => total + (Number(animal.weight) || 0),
    0
  )
  const listedAssets = animals.filter((animal) => animal.market_status === "listed").length

  const summaryStats = [
    {
      label: "Livestock records",
      value: animals.length.toLocaleString(),
      detail: "Animals in your inventory",
      icon: Beef,
      color: "text-blue-700 dark:text-blue-300",
      background: "bg-blue-50 dark:bg-blue-950/50",
    },
    {
      label: "Registered fields",
      value: fields.length.toLocaleString(),
      detail: "Plots in the field registry",
      icon: Sprout,
      color: "text-emerald-700 dark:text-emerald-300",
      background: "bg-emerald-50 dark:bg-emerald-950/50",
    },
    {
      label: "Recorded herd weight",
      value: `${totalWeight.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`,
      detail: "Sum of weights on animal records",
      icon: Scale,
      color: "text-amber-700 dark:text-amber-300",
      background: "bg-amber-50 dark:bg-amber-950/50",
    },
    {
      label: "Listed for sale",
      value: listedAssets.toLocaleString(),
      detail: "Livestock marked as listed",
      icon: Store,
      color: "text-violet-700 dark:text-violet-300",
      background: "bg-violet-50 dark:bg-violet-950/50",
    },
  ]

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="space-y-2">
          <div className="h-8 w-64 animate-pulse rounded bg-muted" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryStats.map((stat) => (
            <Card key={stat.label} className="h-36 animate-pulse bg-muted/40" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
          Farm overview
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          Your operation at a glance
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Review your current crop and livestock records, then open a module to update your farm.
        </p>
      </header>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Some farm records could not be refreshed: {error}</span>
        </div>
      )}

      <section aria-label="Farm summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryStats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="border-slate-200 shadow-sm dark:border-slate-800">
              <CardContent className="flex h-full min-h-36 flex-col justify-between gap-5 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">{stat.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <Card className="overflow-hidden border-emerald-200 bg-gradient-to-br from-emerald-50 to-white shadow-sm dark:border-emerald-900 dark:from-emerald-950/40 dark:to-slate-900">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Keep your farm records current</h2>
            <p className="text-sm text-muted-foreground">
              Crop activities, health treatments, and marketplace listings are managed in their modules.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            {animals.length + fields.length} records loaded
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
