"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { AlertCircle, ChartNoAxesCombined, Info, Loader2, Package, Sprout } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type HarvestRecord = {
  id: string
  crop_name: string
  quantity: number
  unit: string
  harvest_date: string
}

export default function MarketPricesPage() {
  const [inventory, setInventory] = useState<HarvestRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInventory = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: queryError } = await supabase
        .from("harvests")
        .select("id, crop_name, quantity, unit, harvest_date")
        .order("harvest_date", { ascending: false })

      if (queryError) throw queryError
      setInventory(data || [])
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Could not load crop inventory."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchInventory()
  }, [fetchInventory])

  const formatQuantity = (quantity: number | null) =>
    Number(quantity || 0).toLocaleString("en-KE", { maximumFractionDigits: 2 })

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="outline" className="gap-2 border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <ChartNoAxesCombined className="h-3.5 w-3.5" /> Market intelligence
          </Badge>
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Market prices</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review recorded crop stock and available pricing data.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => void fetchInventory()} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sprout className="mr-2 h-4 w-4" />}
          Refresh harvests
        </Button>
      </header>

      <Card className="border-amber-200 bg-amber-50/70 shadow-sm dark:border-amber-900 dark:bg-amber-950/30">
        <CardContent className="flex gap-4 p-5 sm:p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm dark:bg-slate-900 dark:text-amber-300">
            <Info className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-semibold text-amber-950 dark:text-amber-100">Verified market prices are not connected</h2>
            <p className="text-sm leading-6 text-amber-900/80 dark:text-amber-200/80">
              This deployment does not have a verified Kenyan market-price feed configured. Price estimates and selling recommendations are hidden until reliable rates are available.
            </p>
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="harvest-records-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="harvest-records-heading" className="text-lg font-semibold">Recorded harvests</h2>
            <p className="text-sm text-muted-foreground">Harvest quantities recorded by field activity.</p>
          </div>
          {!loading && <span className="text-sm text-muted-foreground">{inventory.length} records</span>}
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-label="Loading crop inventory" />
            </CardContent>
          </Card>
        ) : error ? null : inventory.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Sprout className="h-8 w-8 text-muted-foreground" />
              <div>
              <p className="font-medium">No harvest records found</p>
              <p className="mt-1 text-sm text-muted-foreground">Log a harvest from a field to see its recorded quantity here.</p>
              </div>
              <Button asChild variant="outline">
                <Link href="/dashboard/crops">Open crop management</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inventory.map((item) => (
              <Card key={item.id} className="border-slate-200 shadow-sm dark:border-slate-800">
                <CardContent className="flex items-start justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.crop_name || "Unnamed crop"}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Harvested {new Date(`${item.harvest_date}T00:00:00`).toLocaleDateString("en-KE", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-0.5 text-xl font-bold">{formatQuantity(item.quantity)} {item.unit}</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Package className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
