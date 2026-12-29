"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  AlertCircle,
  Beef,
  CalendarDays,
  Info,
  Loader2,
  RefreshCw,
  Wallet,
  Wheat,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type CropCostEntry = {
  id: string
  activity_type: string
  activity_date: string
  cost: number | null
}

type HarvestEntry = {
  id: string
  crop_name: string
  quantity: number
  unit: string
  harvest_date: string
}

export default function UnifiedFinancials() {
  const [cropCosts, setCropCosts] = useState<CropCostEntry[]>([])
  const [harvests, setHarvests] = useState<HarvestEntry[]>([])
  const [livestockCount, setLivestockCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadFinancialRecords = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [costResult, harvestResult, livestockResult] = await Promise.all([
        supabase
          .from("crop_activities")
          .select("id, activity_type, activity_date, cost")
          .order("activity_date", { ascending: false }),
        supabase
          .from("harvests")
          .select("id, crop_name, quantity, unit, harvest_date")
          .order("harvest_date", { ascending: false }),
        supabase.from("livestock").select("id", { count: "exact", head: true }),
      ])

      if (costResult.error) throw costResult.error
      if (harvestResult.error) throw harvestResult.error
      if (livestockResult.error) throw livestockResult.error

      setCropCosts(costResult.data || [])
      setHarvests(harvestResult.data || [])
      setLivestockCount(livestockResult.count || 0)
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load financial activity records."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFinancialRecords()
  }, [loadFinancialRecords])

  const trackedCropCosts = useMemo(
    () => cropCosts.reduce((total, entry) => total + (Number(entry.cost) || 0), 0),
    [cropCosts]
  )

  const formatKES = (value: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0,
    }).format(value)

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
            Farm records
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Financial overview</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Costs and production records currently tracked in your farm modules.
          </p>
        </div>
        <Button variant="outline" onClick={() => void loadFinancialRecords()} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Refresh records
        </Button>
      </header>

      {error ? (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Financial records could not be loaded</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      ) : loading ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-label="Loading financial records" />
          </CardContent>
        </Card>
      ) : (
        <>
          <section aria-label="Recorded farm metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              label="Tracked crop costs"
              value={formatKES(trackedCropCosts)}
              detail={`${cropCosts.filter((entry) => Number(entry.cost) > 0).length} cost entries`}
              icon={Wallet}
              tone="emerald"
            />
            <MetricCard
              label="Harvest records"
              value={harvests.length.toLocaleString()}
              detail="Production entries logged"
              icon={Wheat}
              tone="amber"
            />
            <MetricCard
              label="Livestock records"
              value={livestockCount.toLocaleString()}
              detail="Animals currently in inventory"
              icon={Beef}
              tone="blue"
            />
          </section>

          <Card className="border-sky-200 bg-sky-50/70 shadow-sm dark:border-sky-900 dark:bg-sky-950/30">
            <CardContent className="flex gap-4 p-5 sm:p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm dark:bg-slate-900 dark:text-sky-300">
                <Info className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="font-semibold text-sky-950 dark:text-sky-100">Revenue and savings are not calculated</h2>
                <p className="text-sm leading-6 text-sky-900/80 dark:text-sky-200/80">
                  The app does not yet record crop sale values, livestock sales, treatment costs, or priced resource transfers. Add those records before using a profit or savings total for decisions.
                </p>
              </div>
            </CardContent>
          </Card>

          <section aria-labelledby="recent-costs-heading" className="space-y-4">
            <div>
              <h2 id="recent-costs-heading" className="text-lg font-semibold">Recent crop activity costs</h2>
              <p className="text-sm text-muted-foreground">Only costs entered with crop activities appear here.</p>
            </div>
            {cropCosts.filter((entry) => Number(entry.cost) > 0).length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                  <Wallet className="h-7 w-7 text-muted-foreground" />
                  <p className="font-medium">No crop activity costs recorded</p>
                  <p className="text-sm text-muted-foreground">Enter a cost when logging an activity to track it here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {cropCosts
                  .filter((entry) => Number(entry.cost) > 0)
                  .slice(0, 8)
                  .map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="flex items-center justify-between gap-4 p-4">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{entry.activity_type}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {new Date(`${entry.activity_date}T00:00:00`).toLocaleDateString("en-KE", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <p className="shrink-0 font-semibold">{formatKES(Number(entry.cost))}</p>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  detail: string
  icon: typeof Wallet
  tone: "emerald" | "amber" | "blue"
}) {
  const styles = {
    emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
  }

  return (
    <Card className="border-slate-200 shadow-sm dark:border-slate-800">
      <CardContent className="flex min-h-36 flex-col justify-between gap-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles[tone]}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
      </CardContent>
    </Card>
  )
}
