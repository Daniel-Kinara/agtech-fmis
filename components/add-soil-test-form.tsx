"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, Loader2, Beaker, X, Plus } from "lucide-react"

export function AddSoilTestForm({ fieldId, onRefresh }: { fieldId: string, onRefresh: () => void }) {
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const phLevel = Number(formData.get("ph"))
    const moistureValue = String(formData.get("moisture") || "").trim()
    const moisturePercentage = moistureValue ? Number(moistureValue) : null
    if (!Number.isFinite(phLevel) || phLevel < 0 || phLevel > 14) {
      setError("Enter a pH value between 0 and 14.")
      return
    }
    if (moisturePercentage !== null && (!Number.isInteger(moisturePercentage) || moisturePercentage < 0 || moisturePercentage > 100)) {
      setError("Moisture must be a whole number from 0 to 100 percent.")
      return
    }

    setError(null)
    setLoading(true)
    const payload = {
      field_id: fieldId,
      ph_level: phLevel,
      moisture_percentage: moisturePercentage,
      nitrogen_level: formData.get("nitrogen"),
      phosphorus_level: formData.get("phosphorus"),
      potassium_level: formData.get("potassium"),
      notes: formData.get("notes"),
      test_date: formData.get("date")
    }

    try {
      const { error: saveError } = await supabase.from("soil_health").insert([payload])
      if (saveError) throw saveError
      setShowForm(false)
      onRefresh()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this soil analysis.")
    } finally {
      setLoading(false)
    }
  }

  if (!showForm) {
    return (
      <Button onClick={() => setShowForm(true)} variant="outline" className="w-full border-emerald-200 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100">
        <Plus className="mr-2 h-4 w-4" /> New Soil Analysis
      </Button>
    )
  }

  return (
    <div className="relative rounded-xl border border-border bg-muted p-4 shadow-inner animate-in fade-in zoom-in duration-200">
      <button onClick={() => setShowForm(false)} className="absolute right-2 top-2 text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-2.5 text-xs text-destructive"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{error}</p>}
        <div className="flex items-center gap-2 text-emerald-600 mb-2">
          <Beaker className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-tighter">Lab Results</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold">pH Level</Label>
            <Input name="ph" type="number" min="0" max="14" step="0.1" placeholder="6.5" required className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold">Moisture %</Label>
            <Input name="moisture" type="number" min="0" max="100" step="1" placeholder="40" className="h-8 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['Nitrogen', 'Phosphorus', 'Potassium'].map((nutrient) => (
            <div key={nutrient} className="space-y-1">
              <Label className="text-[10px] font-bold">{nutrient[0]}</Label>
              <Select name={nutrient.toLowerCase()} defaultValue="Medium">
                <SelectTrigger className="h-8 text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Med</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <Label className="text-[10px] font-bold">Test Date</Label>
          <Input name="date" type="date" className="h-8 text-xs" defaultValue={new Date().toISOString().split('T')[0]} />
        </div>

        <Button type="submit" size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Soil Data"}
        </Button>
      </form>
    </div>
  )
}
