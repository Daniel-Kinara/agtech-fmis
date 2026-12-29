"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2, Syringe, History, AlertCircle, Trash2, ShieldCheck } from "lucide-react"
import { AddTreatmentForm } from "./add-treatment-form"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface Treatment {
  id: string
  treatment_date: string
  medicine_name: string
  dosage: string
  reason: string
}

interface TreatmentHistoryProps {
  animalId: string
  animalTag: string
  isOpen: boolean
  onClose: () => void
}

export function TreatmentHistory({ 
  animalId, 
  animalTag, 
  isOpen, 
  onClose 
}: TreatmentHistoryProps) {
  const [treatments, setTreatments] = useState<Treatment[]>([])
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchTreatments = useCallback(async () => {
    if (!animalId) return
    try {
      setLoading(true)
      setError(null)
      const { data, error: supabaseError } = await supabase
        .from("treatments")
        .select("*")
        .eq("animal_id", animalId)
        .order("treatment_date", { ascending: false })

      if (supabaseError) throw supabaseError
      setTreatments(data || [])
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [animalId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen) fetchTreatments()
  }, [isOpen, fetchTreatments])

  // EFFECTIVE DELETE HANDLER
  async function handleDelete(id: string) {
    try {
      setDeletingId(id)
      const { error: deleteError } = await supabase
        .from("treatments")
        .delete()
        .eq("id", id)

      if (deleteError) throw deleteError
      
      // Update local state immediately for a "snappy" feel
      setTreatments((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error("Delete failed:", err)
      setError("Failed to purge medical record. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="flex w-full flex-col overflow-hidden border-border bg-card p-0 text-card-foreground sm:max-w-md">
        
        {/* Fixed Header */}
        <div className="z-10 shrink-0 border-b border-border bg-muted p-8 backdrop-blur-xl">
          <div className="mb-3 flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <Syringe className="h-4 w-4 fill-emerald-400/20" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Bio-Medical Telemetry</span>
          </div>
          <SheetTitle className="text-3xl font-black tracking-tighter text-foreground">
            Tag {animalTag}
          </SheetTitle>
          <SheetDescription className="mt-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            Health Intervention Archive
          </SheetDescription>
        </div>

        {/* Scrollable Log */}
        <ScrollArea className="flex-1">
          <div className="px-8 py-6 space-y-10">
            
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Record treatment</h4>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="rounded-2xl border border-border bg-muted p-4 shadow-inner">
                <AddTreatmentForm animalId={animalId} onRefresh={fetchTreatments} />
              </div>
            </section>

            <section className="space-y-4 pb-12">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                  <History className="h-3 w-3" /> Protocol Logs
                </h4>
                <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-black text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {treatments.length} UNITS
                </span>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[10px] font-bold uppercase tracking-tight text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {error}
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
                <Table>
                  <TableHeader className="border-b border-border bg-muted">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="py-3 pl-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Date</TableHead>
                      <TableHead className="py-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Details</TableHead>
                      <TableHead className="py-3 text-right text-[9px] font-black uppercase tracking-widest text-muted-foreground">Dose</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading && treatments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="py-20 text-center">
                          <Loader2 className="h-5 w-5 animate-spin text-emerald-500 mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : treatments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="py-20 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          Empty Log
                        </TableCell>
                      </TableRow>
                    ) : (
                      treatments.map((t) => (
                        <TableRow key={t.id} className="group border-b border-border transition-colors hover:bg-muted">
                          <TableCell className="py-4 pl-4 text-[10px] font-bold text-muted-foreground">
                            {new Date(t.treatment_date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="line-clamp-1 text-[11px] font-black uppercase tracking-tight text-foreground">{t.medicine_name}</div>
                            <div className="mt-0.5 line-clamp-1 text-[9px] font-bold uppercase text-muted-foreground">{t.reason}</div>
                          </TableCell>
                          <TableCell className="text-right py-4">
                            <span className="text-[10px] font-mono font-black text-emerald-700 dark:text-emerald-300">
                              {t.dosage}
                            </span>
                          </TableCell>
                          <TableCell className="text-right py-4 pr-3">
                            <button 
                              onClick={() => handleDelete(t.id)}
                              disabled={deletingId === t.id}
                              className={cn(
                                "p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50",
                                deletingId === t.id 
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              )}
                            >
                              {deletingId === t.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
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
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
