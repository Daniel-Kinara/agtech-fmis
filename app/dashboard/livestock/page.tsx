"use client"

import React, { Suspense, useEffect, useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Trash2, ChevronRight, Store, Loader2, AlertCircle } from "lucide-react"
import { LivestockStats } from "@/components/livestock-stats"
import { supabase } from "@/lib/supabase"
import { AddLivestockForm } from "@/components/add-livestock-form"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TreatmentHistory } from "@/components/treatment-history"
import { Button } from "@/components/ui/button"
import { ListAssetModal } from "@/components/marketPlace/ListAssestModal" 

export default function LivestockPage() {
  return (
    <Suspense fallback={<div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-amber-600" /></div>}>
      <LivestockPageContent />
    </Suspense>
  )
}

function LivestockPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const requestedService = searchParams.get("service")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [livestock, setLivestock] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedAnimal, setSelectedAnimal] = useState<{id: string, tag: string} | null>(null)
  
  // State for Marketplace Modal
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [listingAnimal, setListingAnimal] = useState<any | null>(null)

  const fetchLivestock = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError(null)
      const { data, error } = await supabase.from("livestock").select("*").order("created_at", { ascending: false })
      if (error) throw error
      setLivestock(data || [])
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load livestock records.")
    } finally {
      setLoading(false)
    }
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchLivestock() }, [fetchLivestock])

  const treatmentShortcutAnimal = requestedService === "treatments"
    ? livestock[0]
    : null
  const activeAnimal = selectedAnimal || (treatmentShortcutAnimal
    ? { id: treatmentShortcutAnimal.id, tag: treatmentShortcutAnimal.tag_number }
    : null)
  
  const deleteField = async (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation()
    if (!confirm(`Delete "${name}"?`)) return 
    const { error } = await supabase.from("livestock").delete().eq("id", id)
    if (error) {
      setLoadError(error.message)
      return
    }
    await fetchLivestock()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background transition-colors duration-300">
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Livestock Inventory</h2>
            <p className="text-sm text-muted-foreground">Herd records and health monitoring.</p>
          </div>
          <div className="w-full sm:w-auto">
            <AddLivestockForm onRefresh={fetchLivestock} />
          </div>
        </div>

        <LivestockStats data={livestock} />

        <Card className="overflow-hidden rounded-2xl border-border bg-card shadow-sm">
          <CardHeader className="bg-card p-6">
            <CardTitle className="text-card-foreground">Herd Management</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Animal records and health status for your herd.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 md:p-6 md:pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="text-[10px] font-bold uppercase text-muted-foreground">Tag</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-muted-foreground">Species</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-muted-foreground">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-bold uppercase text-muted-foreground">Weight</TableHead>
                    <TableHead className="text-center text-[10px] font-bold uppercase text-muted-foreground">Marketplace</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-sm text-muted-foreground">
                        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-emerald-600" />
                        Loading livestock records…
                      </TableCell>
                    </TableRow>
                  ) : loadError ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-sm text-destructive">
                        <AlertCircle className="mx-auto mb-2 h-5 w-5" />
                        {loadError}
                      </TableCell>
                    </TableRow>
                  ) : livestock.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-sm text-muted-foreground">
                        No livestock records yet. Add an animal to start your herd registry.
                      </TableCell>
                    </TableRow>
                  ) : livestock.map((animal) => (
                    <TableRow 
                      key={animal.id} 
                      className="cursor-pointer border-border hover:bg-muted"
                      onClick={() => setSelectedAnimal({ id: animal.id, tag: animal.tag_number })}
                    >
                      <TableCell className="font-black text-foreground">{animal.tag_number}</TableCell>
                      <TableCell className="text-muted-foreground">{animal.species}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          animal.status === 'Healthy' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        }`}>
                          {animal.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {animal.weight ? `${animal.weight}kg` : "-"}
                      </TableCell>
                      
                      <TableCell className="text-center">
                        <Button 
                          size="sm"
                          variant={animal.market_status === 'listed' ? "secondary" : "outline"}
                          className="h-7 text-[10px] font-bold uppercase gap-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            setListingAnimal(animal) // Open Modal
                          }}
                          disabled={animal.market_status === 'listed'}
                        >
                          <Store className="h-3 w-3 text-emerald-600" />
                          {animal.market_status === 'listed' ? 'Listed' : 'Enlist'}
                        </Button>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <button onClick={(e) => deleteField(e, animal.id, animal.tag_number)} className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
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

      {/* Modals Section */}
      <TreatmentHistory 
        isOpen={!!activeAnimal}
        onClose={() => {
          setSelectedAnimal(null)
          if (requestedService === "treatments") router.replace("/dashboard/livestock", { scroll: false })
        }}
        animalId={activeAnimal?.id || ""}
        animalTag={activeAnimal?.tag || ""}
      />

      <ListAssetModal 
        isOpen={!!listingAnimal} 
        onClose={() => setListingAnimal(null)} 
        asset={listingAnimal} 
        onSuccess={fetchLivestock} // Re-fetches database on success
      />
    </div>
  )
}
