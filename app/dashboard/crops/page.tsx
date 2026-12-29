"use client"

import React, { Suspense, useEffect, useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  Loader2, Sprout, Map as MapIcon, ChevronRight, 
  Layers, TrendingUp, Wheat, Trash2 
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AddFieldForm } from "@/components/add-field-form"
import { FieldActivitySidebar } from "@/components/field-activity-sidebar"
export default function CropsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-amber-600" /></div>}>
      <CropsPageContent />
    </Suspense>
  )
}

function CropsPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const requestedService = searchParams.get("service")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [fields, setFields] = useState<any[]>([])
  const [totalHarvestByUnit, setTotalHarvestByUnit] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [manualField, setManualField] = useState<{id: string, name: string} | null>(null)
  const [manualActivityTab, setManualActivityTab] = useState<"activities" | "soil" | "harvest">("activities")

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError(null)
      const [fieldsResult, harvestResult] = await Promise.all([
        supabase.from("fields").select("*").order("name"),
        supabase.from("harvests").select("quantity, unit"),
      ])
      if (fieldsResult.error) throw fieldsResult.error
      if (harvestResult.error) throw harvestResult.error
      const harvestTotals = (harvestResult.data || []).reduce<Record<string, number>>((totals, harvest) => {
        const unit = String(harvest.unit || "Unspecified")
        totals[unit] = (totals[unit] || 0) + (Number(harvest.quantity) || 0)
        return totals
      }, {})
      setFields(fieldsResult.data || [])
      setTotalHarvestByUnit(harvestTotals)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load crop records.")
    } finally {
      setLoading(false)
    }
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchData() }, [fetchData])

  const deleteField = async (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation()
    if (!confirm(`Delete "${name}"?`)) return
    await supabase.from("fields").delete().eq("id", id)
    fetchData()
  }

  const totalAcres = fields.reduce((acc, f) => acc + (Number(f.size_acres) || 0), 0)
  const activeFields = fields.filter(f => f.status === 'Active').length
  const harvestSummary = Object.entries(totalHarvestByUnit)
    .map(([unit, total]) => `${total.toLocaleString("en-KE", { maximumFractionDigits: 2 })} ${unit}`)
    .join(" · ") || "0"
  const shortcutTab = requestedService === "soil" || requestedService === "harvest" ? requestedService : null
  const shortcutField = shortcutTab ? fields[0] : null
  const selectedField = manualField || (shortcutField ? { id: shortcutField.id, name: shortcutField.name } : null)
  const initialActivityTab = manualField ? manualActivityTab : shortcutTab || "activities"

  if (loading && fields.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background transition-colors duration-300">
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Crop Management</h2>
            <p className="text-sm text-muted-foreground">Monitor field cycles and production.</p>
          </div>
          <div className="w-full sm:w-auto">
            <AddFieldForm onRefresh={fetchData} />
          </div>
        </div>

        {loadError && (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            Crop records could not be loaded. {loadError}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Land" value={`${totalAcres.toFixed(1)} Ac`} icon={<Layers className="text-muted-foreground" />} />
          <StatCard title="Active Plots" value={activeFields} icon={<Sprout className="text-emerald-500" />} />
          <StatCard title="Recorded harvests" value={harvestSummary} icon={<Wheat className="text-amber-500" />} />
          <StatCard title="Avg Size" value={`${(totalAcres / (fields.length || 1)).toFixed(1)} Ac`} icon={<TrendingUp className="text-blue-500" />} />
        </div>

        {/* Registry Card */}
        <Card className="overflow-hidden border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-lg font-bold text-card-foreground">Field Registry</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="text-muted-foreground">Field Name</TableHead>
                    <TableHead className="text-muted-foreground">Crop</TableHead>
                    <TableHead className="text-muted-foreground">Size</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field) => (
                    <TableRow 
                      key={field.id} 
                      className="cursor-pointer border-border hover:bg-muted"
                      onClick={() => {
                        setManualActivityTab("activities")
                        setManualField({ id: field.id, name: field.name })
                      }}
                    >
                      <TableCell className="font-bold text-foreground">
                        <div className="flex items-center gap-2">
                          <MapIcon className="h-4 w-4 text-muted-foreground" />
                          {field.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800">
                          {field.current_crop || "Fallow"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{field.size_acres} Ac</TableCell>
                      <TableCell>
                        <StatusBadge status={field.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <button onClick={(e) => deleteField(e, field.id, field.name)} className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      <FieldActivitySidebar
        key={`${selectedField?.id || "closed"}-${initialActivityTab}`}
        fieldId={selectedField?.id || ""}
        fieldName={selectedField?.name || ""}
        isOpen={!!selectedField}
        onClose={() => {
          setManualField(null)
          if (shortcutTab) router.replace("/dashboard/crops", { scroll: false })
        }}
        onFieldUpdate={fetchData}
        initialTab={initialActivityTab}
      />
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function StatCard({ title, value, icon }: any) {
  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-bold uppercase text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-card-foreground">{value}</div>
      </CardContent>
    </Card>
  )
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === 'Active'
  return (
    <div className="flex items-center gap-2">
      <div className={`h-2 w-2 rounded-full ${isActive ? "bg-emerald-500 animate-pulse" : "bg-slate-300 dark:bg-slate-600"}`} />
      <span className="text-[10px] font-bold uppercase text-foreground">{status}</span>
    </div>
  )
}
