"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  ChartNoAxesCombined,
  ExternalLink,
  Info,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Sprout,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type HarvestRecord = {
  id: string
  crop_name: string
  quantity: number
  unit: string
  harvest_date: string
}

type MarketPrice = {
  date: string
  county: string | null
  subCounty: string | null
  market: string
  commodity: string
  unit: string
  price: number
  currency: string
  priceType: string
}

type MarketPriceResponse = {
  source: string
  sourceUrl: string
  datasetUpdatedAt: string | null
  retrievedAt: string
  prices: MarketPrice[]
  error?: string
}

export default function MarketPricesPage() {
  const [inventory, setInventory] = useState<HarvestRecord[]>([])
  const [loadingHarvests, setLoadingHarvests] = useState(true)
  const [harvestError, setHarvestError] = useState<string | null>(null)
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>([])
  const [marketLoading, setMarketLoading] = useState(true)
  const [marketError, setMarketError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [selectedCounty, setSelectedCounty] = useState("all")
  const [selectedCommodity, setSelectedCommodity] = useState("all")
  const [sourceUrl, setSourceUrl] = useState("https://data.humdata.org/dataset/wfp-food-prices-for-kenya")
  const [datasetUpdatedAt, setDatasetUpdatedAt] = useState<string | null>(null)

  const fetchInventory = useCallback(async () => {
    setLoadingHarvests(true)
    setHarvestError(null)

    try {
      const { data, error: queryError } = await supabase
        .from("harvests")
        .select("id, crop_name, quantity, unit, harvest_date")
        .order("harvest_date", { ascending: false })

      if (queryError) throw queryError
      setInventory(data || [])
    } catch (fetchError) {
      setHarvestError(fetchError instanceof Error ? fetchError.message : "Could not load crop inventory.")
    } finally {
      setLoadingHarvests(false)
    }
  }, [])

  const fetchMarketPrices = useCallback(async () => {
    setMarketLoading(true)
    setMarketError(null)

    try {
      const response = await fetch("/api/market-prices", { cache: "no-store" })
      const result = (await response.json()) as MarketPriceResponse
      if (!response.ok) throw new Error(result.error || "Could not load market prices.")
      setMarketPrices(result.prices || [])
      setSourceUrl(result.sourceUrl)
      setDatasetUpdatedAt(result.datasetUpdatedAt)
    } catch (fetchError) {
      setMarketError(fetchError instanceof Error ? fetchError.message : "Could not load market prices.")
    } finally {
      setMarketLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchInventory()
    void fetchMarketPrices()
  }, [fetchInventory, fetchMarketPrices])

  const counties = useMemo(
    () => [...new Set(marketPrices.map((item) => item.county).filter((county): county is string => Boolean(county)))].sort(),
    [marketPrices]
  )
  const commodities = useMemo(
    () => [...new Set(marketPrices.map((item) => item.commodity))].sort(),
    [marketPrices]
  )
  const latestObservation = useMemo(
    () => marketPrices.reduce<string | null>((latest, item) => !latest || item.date > latest ? item.date : latest, null),
    [marketPrices]
  )
  const filteredPrices = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return marketPrices.filter((item) => {
      const matchesCounty = selectedCounty === "all" || item.county === selectedCounty
      const matchesCommodity = selectedCommodity === "all" || item.commodity === selectedCommodity
      const searchable = `${item.commodity} ${item.market} ${item.county || ""} ${item.subCounty || ""}`.toLowerCase()
      return matchesCounty && matchesCommodity && (!normalizedSearch || searchable.includes(normalizedSearch))
    })
  }, [marketPrices, search, selectedCommodity, selectedCounty])

  const handleRefresh = () => {
    void Promise.all([fetchMarketPrices(), fetchInventory()])
  }

  const formatPrice = (price: number, currency: string) => {
    try {
      return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(price)
    } catch {
      return `${currency} ${price.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="outline" className="gap-2 border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <ChartNoAxesCombined className="h-3.5 w-3.5" /> Market intelligence
          </Badge>
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Kenya market prices</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Recent commodity observations by market, county, unit, and price type.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={marketLoading || loadingHarvests}>
          {(marketLoading || loadingHarvests) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Refresh data
        </Button>
      </header>

      <Card className="border-sky-200 bg-sky-50/70 shadow-sm dark:border-sky-900 dark:bg-sky-950/30">
        <CardContent className="flex gap-4 p-5 sm:p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background text-sky-700 shadow-sm dark:text-sky-300">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-semibold text-sky-950 dark:text-sky-100">Reported market observations</h2>
            <p className="text-sm leading-6 text-sky-900/80 dark:text-sky-200/80">
              Prices come from the World Food Programme dataset published through HDX. Observations are generally monthly and can lag current offers. Check the date on each row before using a price for a sale or purchase decision.
            </p>
            {datasetUpdatedAt && (
              <p className="text-xs text-sky-900/70 dark:text-sky-200/70">
                HDX dataset metadata updated {new Date(datasetUpdatedAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}. Showing the latest reported row per market, commodity, unit, and price type from the last 24 months.
              </p>
            )}
            <a href={sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-sky-800 underline-offset-4 hover:underline dark:text-sky-200">
              Open WFP dataset <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="market-data-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="market-data-heading" className="text-lg font-semibold">Market observations</h2>
            <p className="text-sm text-muted-foreground">
              {latestObservation
                ? `Latest observation in the results is ${new Date(`${latestObservation}T00:00:00`).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })}.`
                : "Prices shown here are published market observations, not estimates."}
            </p>
          </div>
          {!marketLoading && !marketError && <span className="text-sm text-muted-foreground">{filteredPrices.length} of {marketPrices.length} rows</span>}
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_240px]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search commodity or market" aria-label="Search market prices" className="pl-9" />
          </label>
          <select value={selectedCounty} onChange={(event) => setSelectedCounty(event.target.value)} aria-label="Filter market prices by county" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="all">All counties</option>
            {counties.map((county) => <option key={county} value={county}>{county}</option>)}
          </select>
          <select value={selectedCommodity} onChange={(event) => setSelectedCommodity(event.target.value)} aria-label="Filter market prices by commodity" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="all">All commodities</option>
            {commodities.map((commodity) => <option key={commodity} value={commodity}>{commodity}</option>)}
          </select>
        </div>

        {marketError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{marketError}</span>
          </div>
        )}

        {marketLoading ? (
          <Card aria-busy="true">
            <CardContent className="space-y-3 p-5">
              <div className="skeleton-shimmer h-10 rounded-lg bg-muted" />
              <div className="skeleton-shimmer h-12 rounded-lg bg-muted" />
              <div className="skeleton-shimmer h-12 rounded-lg bg-muted" />
              <div className="skeleton-shimmer h-12 rounded-lg bg-muted" />
            </CardContent>
          </Card>
        ) : marketError ? null : marketPrices.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <ChartNoAxesCombined className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="font-medium">No recent price observations were returned</p>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                  The source file may not contain observations from the last 24 months. Check the WFP dataset for its latest coverage.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : filteredPrices.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">No market observations match these filters.</CardContent></Card>
        ) : (
          <Card className="overflow-hidden border-border bg-card shadow-sm">
            <div className="max-h-[680px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-muted">
                  <TableRow>
                    <TableHead>Commodity</TableHead>
                    <TableHead>Market</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Price type</TableHead>
                    <TableHead className="text-right">Reported price</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrices.map((item, index) => (
                    <TableRow key={`${item.commodity}-${item.market}-${item.priceType}-${item.unit}-${item.date}-${index}`}>
                      <TableCell className="min-w-40 font-semibold">{item.commodity}</TableCell>
                      <TableCell className="min-w-36">{item.market}</TableCell>
                      <TableCell className="min-w-32">{item.county || item.subCounty || "Not reported"}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">{item.priceType}</TableCell>
                      <TableCell className="min-w-36 text-right font-semibold tabular-nums">
                        {formatPrice(item.price, item.currency)}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">/ {item.unit}</span>
                      </TableCell>
                      <TableCell className="min-w-32 text-muted-foreground">
                        {new Date(`${item.date}T00:00:00`).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </section>

      <section id="harvests" aria-labelledby="harvest-records-heading" className="space-y-4 scroll-mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="harvest-records-heading" className="text-lg font-semibold">Your recorded harvests</h2>
            <p className="text-sm text-muted-foreground">Harvest quantities recorded by field activity.</p>
          </div>
          {!loadingHarvests && <span className="text-sm text-muted-foreground">{inventory.length} records</span>}
        </div>

        {harvestError && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" /> {harvestError}
          </div>
        )}

        {loadingHarvests ? (
          <Card><CardContent className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-label="Loading crop inventory" /></CardContent></Card>
        ) : harvestError ? null : inventory.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Sprout className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">No harvest records found</p>
                <p className="mt-1 text-sm text-muted-foreground">Log a harvest from a field to see its recorded quantity here.</p>
              </div>
              <Button asChild variant="outline"><Link href="/dashboard/crops?service=harvest">Open harvest records</Link></Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inventory.map((item) => (
              <Card key={item.id} className="border-border bg-card shadow-sm">
                <CardContent className="flex items-start justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.crop_name || "Unnamed crop"}</p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      Harvested {new Date(`${item.harvest_date}T00:00:00`).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <p className="mt-1 text-xl font-bold">{Number(item.quantity || 0).toLocaleString("en-KE", { maximumFractionDigits: 2 })} {item.unit}</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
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
