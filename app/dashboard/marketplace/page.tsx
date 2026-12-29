"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertCircle,
  Info,
  Loader2,
  MapPin,
  PackageOpen,
  RefreshCw,
  ShoppingCart,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type MarketplaceListing = {
  id: string
  asset_type: string
  asset_name: string
  price_ksh: number
  quantity: string
  location: string | null
}

export default function MarketplacePage() {
  const [listings, setListings] = useState<MarketplaceListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchListings = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: queryError } = await supabase
        .from("marketplace_listings")
        .select("id, asset_type, asset_name, price_ksh, quantity, location")
        .eq("status", "active")
        .order("created_at", { ascending: false })

      if (queryError) throw queryError
      setListings(data || [])
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Could not load marketplace listings."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchListings()
  }, [fetchListings])

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="outline" className="gap-2 border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShoppingCart className="h-3.5 w-3.5" /> Farm exchange
          </Badge>
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Marketplace</h1>
            <p className="mt-1 text-sm text-muted-foreground">Browse active listings from farm producers.</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => void fetchListings()} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Refresh listings
        </Button>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-sky-950 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Checkout is not available yet. The app does not have a payment flow or seller contact details connected, so listings can be browsed but not purchased here.
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-label="Loading listings" />
          </CardContent>
        </Card>
      ) : error ? null : listings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <PackageOpen className="h-9 w-9 text-muted-foreground" />
            <div>
              <p className="font-medium">No active listings</p>
              <p className="mt-1 text-sm text-muted-foreground">Listings will appear here when producers make farm assets available.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <section aria-label="Active marketplace listings" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((item) => (
            <Card key={item.id} className="flex flex-col border-slate-200 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800">
              <CardHeader className="gap-3 pb-3">
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="outline" className="capitalize">{item.asset_type}</Badge>
                  <span className="shrink-0 text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    KES {Number(item.price_ksh).toLocaleString("en-KE")}
                  </span>
                </div>
                <CardTitle className="text-xl">{item.asset_name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {item.location || "Location not provided"}
                </div>
                <div className="flex items-center justify-between border-y py-3 text-sm">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="font-semibold">{item.quantity}</span>
                </div>
                <div className="mt-auto flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Contact and payment details are not available for this listing yet.
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}
