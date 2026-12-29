"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import { AlertCircle, Loader2, Wheat, Trash2, TrendingUp, Calendar, Scale } from "lucide-react"

export function HarvestLog({ fieldId, currentCrop }: { fieldId: string, currentCrop: string | null }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [harvests, setHarvests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchHarvests = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from("harvests")
        .select("*")
        .eq("field_id", fieldId)
        .order("harvest_date", { ascending: false })
      if (queryError) throw queryError
      setHarvests(data || [])
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load harvest records.")
    } finally {
      setLoading(false)
    }
  }, [fieldId])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchHarvests() }, [fetchHarvests])

  async function handleAddHarvest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const quantity = Number(formData.get("qty"))
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Enter a harvest quantity greater than zero.")
      return
    }
    setError(null)
    setSaving(true)
    
    const payload = {
      field_id: fieldId,
      crop_name: currentCrop || "Unknown",
      quantity,
      unit: formData.get("unit"),
      harvest_date: formData.get("date"),
    }

    try {
      const { error: insertError } = await supabase.from("harvests").insert([payload])
      if (insertError) throw insertError
      await fetchHarvests()
      form.reset()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this harvest.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    setError(null)
    setDeletingId(id)
    try {
      const { error: deleteError } = await supabase.from("harvests").delete().eq("id", id)
      if (deleteError) throw deleteError
      setHarvests((prev) => prev.filter(h => h.id !== id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this harvest.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      {/* 1. Tactical Entry Form */}
      {currentCrop ? (
        <form onSubmit={handleAddHarvest} className="space-y-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <Wheat className="h-4 w-4 fill-amber-400/20" />
            <span className="text-[11px] font-black uppercase tracking-widest">Record {currentCrop} Harvest</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="ml-1 flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                <Scale className="h-3 w-3" /> Quantity
              </Label>
              <Input name="qty" type="number" min="0.1" step="0.1" required className="h-9 rounded-xl border-border bg-background text-xs text-foreground" placeholder="0.00" />
            </div>
            <div className="space-y-1.5">
              <Label className="ml-1 text-[10px] font-bold text-muted-foreground">Unit</Label>
              <Select name="unit" defaultValue="KGs">
                <SelectTrigger className="h-9 rounded-xl border-border bg-background text-xs text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover text-popover-foreground">
                  <SelectItem value="KGs">KGs</SelectItem>
                  <SelectItem value="Bags">Bags</SelectItem>
                  <SelectItem value="Crates">Crates</SelectItem>
                  <SelectItem value="Tonnes">Tonnes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="ml-1 flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
              <Calendar className="h-3 w-3" /> Harvest Date
            </Label>
            <Input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} className="h-9 rounded-xl border-border bg-background text-xs text-foreground dark:[color-scheme:dark]" />
          </div>

          <Button 
            type="submit" 
            className="h-10 w-full rounded-2xl bg-[#de8c35] text-[10px] font-black uppercase tracking-[0.15em] text-[#173522] shadow-sm transition-all hover:bg-[#c77927] active:scale-[0.98]"
            disabled={saving}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log Yield"}
          </Button>
        </form>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-muted p-8 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">No active crop detected</p>
        </div>
      )}

      {/* 2. Production History List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground">
            <TrendingUp className="h-3 w-3" /> Production History
          </h4>
          <div className="ml-4 h-px flex-1 bg-border" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableBody>
              {loading ? (
                <TableRow><TableCell className="h-20 text-center"><Loader2 className="h-5 w-5 animate-spin text-amber-500 mx-auto" /></TableCell></TableRow>
              ) : harvests.length === 0 ? (
                <TableRow><TableCell className="h-20 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">Archive Empty</TableCell></TableRow>
              ) : harvests.map((h) => (
                <TableRow key={h.id} className="group border-b border-border transition-colors hover:bg-muted">
                  <TableCell className="py-3">
                    <div className="text-[11px] font-black uppercase text-foreground">{h.crop_name}</div>
                    <div className="mt-0.5 text-[9px] font-bold uppercase text-muted-foreground">
                      {new Date(h.harvest_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-[11px] font-black text-amber-500 bg-amber-500/5 px-2 py-1 rounded-md border border-amber-500/10">
                      {h.quantity} {h.unit}
                    </span>
                  </TableCell>
                  <TableCell className="w-[50px] text-right pr-4">
                    <button 
                      onClick={() => handleDelete(h.id)}
                      disabled={deletingId === h.id}
                      className="rounded-lg p-2 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    >
                      {deletingId === h.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
