"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Plus, X, Banknote, Calendar as CalendarIcon, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface LogActivityFormProps {
  fieldId: string
  onRefresh: () => void
}

export function LogActivityForm({ fieldId, onRefresh }: LogActivityFormProps) {
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [selectedType, setSelectedType] = useState("Planting")
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const type = formData.get("type") as string
    const cropName = formData.get("crop_name") as string
    const newStatus = formData.get("status") as string

    setError(null)
    let activitySaved = false
    try {
      const { error: activityError } = await supabase
        .from("crop_activities")
        .insert([{
          field_id: fieldId,
          activity_type: type,
          notes: formData.get("notes"),
          cost: parseFloat(formData.get("cost") as string || "0"),
          activity_date: formData.get("date")
        }])

      if (activityError) throw activityError
      activitySaved = true

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updateData: any = { status: newStatus }
      if (type === "Planting") updateData.current_crop = cropName
      if (type === "Harvest") updateData.current_crop = null

      const { error: fieldError } = await supabase
        .from("fields")
        .update(updateData)
        .eq("id", fieldId)

      if (fieldError) throw fieldError

      setShowForm(false)
      onRefresh()
    } catch (err) {
      const details = err instanceof Error ? err.message : "Please try again."
      setError(activitySaved
        ? `The activity was saved, but the field status could not be updated. ${details}`
        : `Could not save this activity. ${details}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn(
      "overflow-hidden border border-border transition-all duration-300 ease-in-out",
      showForm ? "rounded-[1.2rem] bg-muted p-4 shadow-lg" : "rounded-full bg-card p-1.5 pr-4"
    )}>
      
      {/* Ultra-Compact Trigger Bar */}
      <div 
        className={cn(
          "flex items-center justify-between cursor-pointer",
          !showForm && "transition-colors hover:bg-accent"
        )}
        onClick={() => !showForm && setShowForm(true)}
      >
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex items-center justify-center rounded-full transition-all duration-300",
            "h-7 w-7 bg-primary text-primary-foreground",
            showForm && "h-6 w-6"
          )}>
            {showForm ? <Zap className="h-3 w-3" /> : <Plus className="h-4 w-4" />}
          </div>
          <span className={cn(
            "font-black uppercase tracking-[0.15em] transition-all",
            showForm ? "text-[9px] text-muted-foreground" : "text-[10px] text-foreground"
          )}>
            {showForm ? "New Entry Mode" : "Log Activity"}
          </span>
        </div>
        
        {showForm && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={(e) => { e.stopPropagation(); setShowForm(false); }}
            className="h-6 w-6 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Form Content: Tight spacing to keep 'Save' visible */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
          {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-2 text-xs text-destructive">{error}</p>}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <Label className="ml-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground">Type</Label>
              <Select name="type" defaultValue={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="h-8 rounded-lg border-border bg-background text-[10px] font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planting">Planting</SelectItem>
                  <SelectItem value="Fertilizer">Fertilizer</SelectItem>
                  <SelectItem value="Pesticide">Pesticide</SelectItem>
                  <SelectItem value="Harvest">Harvest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="ml-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground">Status</Label>
              <Select name="status" defaultValue="Active">
                <SelectTrigger className="h-8 rounded-lg border-border bg-background text-[10px] font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Preparation">Preparation</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Harvesting">Harvesting</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedType === "Planting" && (
            <div className="space-y-1 animate-in zoom-in-95">
              <Label className="ml-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground">Crop Name</Label>
              <Input name="crop_name" className="h-8 rounded-lg border-border bg-background text-[10px] font-bold" placeholder="Maize, etc." required />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <Label className="ml-1 flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                <Banknote className="h-2.5 w-2.5" /> Cost
              </Label>
              <Input name="cost" type="number" className="h-8 rounded-lg border-border bg-background text-[10px] font-bold" placeholder="0.00" />
            </div>
            <div className="space-y-1">
              <Label className="ml-1 flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                <CalendarIcon className="h-2.5 w-2.5" /> Date
              </Label>
              <Input name="date" type="date" className="h-8 rounded-lg border-border bg-background text-[10px] font-bold dark:[color-scheme:dark]" defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <Button 
            type="submit" 
            className="h-9 w-full rounded-lg bg-primary text-[9px] font-black uppercase tracking-[0.2em] text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save Activity"}
          </Button>
        </form>
      )}
    </div>
  )
}
