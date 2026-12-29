"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { Label } from "@/components/ui/label"
import { AddSoilTestForm } from "./add-soil-test-form"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertCircle, Trash2, Loader2, FlaskConical, Droplets } from "lucide-react"
import { cn } from "@/lib/utils"

export function SoilHealthLog({ fieldId }: { fieldId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchSoilData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from("soil_health")
        .select("*")
        .eq("field_id", fieldId)
        .order("test_date", { ascending: false })
      if (queryError) throw queryError
      setLogs(data || [])
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load soil test records.")
    } finally {
      setLoading(false)
    }
  }, [fieldId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSoilData()
  }, [fetchSoilData])

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const { error } = await supabase
        .from("soil_health")
        .delete()
        .eq("id", id)

      if (error) throw error
      
      setLogs((prev) => prev.filter(log => log.id !== id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this soil test.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <AddSoilTestForm fieldId={fieldId} onRefresh={fetchSoilData} />

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {/* Tactical Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <Label className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
            <FlaskConical className="h-3 w-3" /> Latest pH
          </Label>
          <div className="mt-1 text-2xl font-black text-card-foreground">
            {logs[0]?.ph_level == null ? "--" : Number(logs[0].ph_level).toFixed(1)}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <Label className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-[#52775b] dark:text-[#9fcca5]">
            <Droplets className="h-3 w-3" /> Moisture
          </Label>
          <div className="mt-1 text-2xl font-black text-card-foreground">
            {logs[0]?.moisture_percentage == null ? "--" : `${logs[0].moisture_percentage}%`}
          </div>
        </div>
      </div>

      {/* Professional Data Grid */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader className="border-b border-border bg-muted">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="py-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Analysis Date</TableHead>
              <TableHead className="py-3 text-center text-[9px] font-black uppercase tracking-widest text-muted-foreground">pH</TableHead>
              <TableHead className="py-3 text-center text-[9px] font-black uppercase tracking-widest text-muted-foreground">N | P | K</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-500 mx-auto" />
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  No telemetry recorded
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id} className="group border-b border-border transition-colors hover:bg-muted">
                  <TableCell className="text-[11px] font-bold text-muted-foreground">
                    {new Date(log.test_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </TableCell>
                  <TableCell className="text-center text-xs font-black text-foreground">
                    {log.ph_level}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                      {log.nitrogen_level?.[0] || "—"} · {log.phosphorus_level?.[0] || "—"} · {log.potassium_level?.[0] || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right pr-4">
                    <button 
                      onClick={() => handleDelete(log.id)}
                      disabled={deletingId === log.id}
                      className={cn(
                        "p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100",
                        deletingId === log.id 
                          ? "bg-muted text-muted-foreground"
                          : "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      )}
                    >
                      {deletingId === log.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
