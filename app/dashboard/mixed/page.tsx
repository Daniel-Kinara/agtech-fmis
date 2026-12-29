"use client"

import { useState, useEffect } from "react"
import { generateUniversalReport } from "@/lib/report-generator"
import { supabase } from "@/lib/supabase"
import { MixedFarmingOverview } from "@/components/mixed-farming-overview"
import { LogSynergyForm } from "@/components/log-synergy-form"
import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from "@/components/ui/card"
import { 
  Recycle, 
  Sparkles, 
  Info, 
  Beef,
  Sprout,
  Loader2,
  Download,
  AlertCircle
} from "lucide-react"

type FieldRecord = {
  id: string
  name: string
  current_crop: string | null
  size_acres: number | null
  status: string | null
}

type LivestockRecord = {
  id: string
  tag_number: string
  species: string
  status: string | null
  weight: number | null
}

export default function MixedFarmingPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [inventory, setInventory] = useState({
    crops: [] as FieldRecord[],
    livestock: [] as LivestockRecord[],
    loading: true,
    error: null as string | null,
  })

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    fetchInventory()
  }
  const onExport = () => {
    generateUniversalReport({
      title: "Mixed Farming Report",
      livestock: inventory.livestock,
      crops: inventory.crops,
    })
  }

  const fetchInventory = async () => {
    setInventory((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const [fieldsResult, livestockResult] = await Promise.all([
        supabase
          .from("fields")
          .select("id, name, current_crop, size_acres, status")
          .order("name"),
        supabase
          .from("livestock")
          .select("id, tag_number, species, status, weight")
          .order("tag_number"),
      ])

      if (fieldsResult.error) throw fieldsResult.error
      if (livestockResult.error) throw livestockResult.error

      setInventory({
        crops: fieldsResult.data || [],
        livestock: livestockResult.data || [],
        loading: false,
        error: null,
      })
    } catch (fetchError) {
      setInventory((prev) => ({
        ...prev,
        loading: false,
        error: fetchError instanceof Error ? fetchError.message : "Could not load farm inventory.",
      }))
    }
  }

  useEffect(() => {
    fetchInventory()
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background transition-colors duration-300">
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        
        {/* Header Section */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
              <Recycle className="h-5 w-5 animate-spin-[spin_8s_linear_infinite]" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Synergy Dashboard</span>
            </div>
            <h2 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">Mixed Farming</h2>
            <p className="text-sm text-muted-foreground">
              Tracking the circular flow of resources across your farm ecosystem.
            </p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
             <Button variant="outline" className="h-11" onClick={onExport} disabled={inventory.loading}>
               <Download className="mr-2 h-4 w-4" /> Export report
             </Button>
             <LogSynergyForm onRefresh={handleRefresh} />
          </div>
        </div>

        {/* Global Overview Stats */}
        <div className="w-full">
            <MixedFarmingOverview key={refreshKey} />
        </div>

        {/* Intelligence Grid */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-7">
          <Card className="relative overflow-hidden rounded-[2rem] border-border bg-card shadow-lg md:col-span-4">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-lg font-bold">
                    <Sparkles className="h-5 w-5" /> 
                    Resource tracking
                </CardTitle>
              </div>
              <CardDescription className="text-muted-foreground">Recorded transfers between crop and livestock operations.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Use the transfer ledger below to review resources moved between fields and livestock. Efficiency and savings are not estimated until the required input and cost records are available.
              </p>
              
              <div className="flex items-center gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                 <div className="rounded-xl bg-background p-2 shadow-sm">
                    <Info className="h-6 w-6 text-emerald-600" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Measured records</p>
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Transfer quantities come from your activity ledger.</p>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden rounded-[2rem] border-border bg-card shadow-lg md:col-span-3">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-500 text-lg font-bold">
                <Info className="h-5 w-5" /> 
                Resource Legend
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <FlowItem color="bg-emerald-500" label="Fodder" route="Crops → Cows" />
                <FlowItem color="bg-orange-500" label="Manure" route="Cows → Fields" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* REAL-TIME ASSET REGISTRY: THE SECTION FROM image_567842.png */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          {inventory.error && (
            <div role="alert" className="md:col-span-2 flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" /> {inventory.error}
            </div>
          )}
          {/* LIVESTOCK ASSETS */}
          <Card className="overflow-hidden rounded-[2rem] border-border bg-card shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-sm font-black uppercase tracking-tighter text-muted-foreground">
                  <Beef className="h-4 w-4 text-orange-500" /> Livestock Inventory
                </CardTitle>
              </div>
              {inventory.loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </CardHeader>
            <CardContent>
              <div className="space-y-3 min-h-[80px]">
                {!inventory.loading && inventory.livestock.length > 0 ? (
                  inventory.livestock.map((live) => (
                    <InventoryItem 
                      key={live.id} 
                      title={live.species || "Livestock"}
                      subtitle={live.tag_number}
                      value={live.weight ? `${live.weight} kg` : "Weight not recorded"}
                      status={live.status || "Status not recorded"}
                      color="text-orange-500" 
                    />
                  ))
                ) : !inventory.loading ? (
                  <p className="p-2 text-xs italic text-muted-foreground">No livestock data found.</p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {/* CROP ASSETS */}
          <Card className="overflow-hidden rounded-[2rem] border-border bg-card shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-sm font-black uppercase tracking-tighter text-muted-foreground">
                  <Sprout className="h-4 w-4 text-emerald-500" /> Active Acreage
                </CardTitle>
              </div>
              {inventory.loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </CardHeader>
            <CardContent>
              <div className="space-y-3 min-h-[80px]">
                {!inventory.loading && inventory.crops.length > 0 ? (
                  inventory.crops.map((crop) => (
                    <InventoryItem 
                      key={crop.id} 
                      title={crop.current_crop || crop.name}
                      subtitle={crop.name}
                      value={`${crop.size_acres ?? "—"} Acres`}
                      status={crop.status || "Status not recorded"}
                      color="text-emerald-500" 
                    />
                  ))
                ) : !inventory.loading ? (
                  <p className="p-2 text-xs italic text-muted-foreground">No crop data found.</p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function FlowItem({ color, label, route }: { color: string, label: string, route: string }) {
    return (
        <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-muted">
            <div className="flex items-center gap-3">
                <div className={`h-2.5 w-2.5 rounded-full ${color} shadow-[0_0_8px_rgba(0,0,0,0.1)]`} />
                <span className="text-sm font-bold text-foreground">{label}</span>
            </div>
            <span className="rounded bg-secondary px-2 py-1 font-mono text-[10px] font-black text-muted-foreground">
                {route}
            </span>
        </div>
    )
}

function InventoryItem({ title, subtitle, value, status, color }: { title: string, subtitle?: string, value: string, status: string, color: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-muted p-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        <p className="text-sm font-black uppercase text-foreground">{title}</p>
        {subtitle && <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">{subtitle}</p>}
        <p className={`text-[10px] font-bold ${color} uppercase tracking-widest`}>{status}</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-black text-foreground">{value}</p>
      </div>
    </div>
  )
}
