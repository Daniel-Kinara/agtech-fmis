"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Sprout, 
  Droplets, 
  Tractor, 
  Loader2, 
  Trash2, 
  History, 
  Beaker,
  Wheat,
  Layers,
  TrendingUp,
  X,
  AlertCircle,
} from "lucide-react"

import { LogActivityForm } from "./log-activity-form"
import { SoilHealthLog } from "./soil-health-log"
import { HarvestLog } from "./harvest-log"

interface Activity {
  id: string
  activity_date: string
  activity_type: string
  notes: string
  cost: number
}

interface FieldDetails {
  current_crop: string | null
  status: string
}

interface FieldActivitySidebarProps {
  fieldId: string
  fieldName: string
  isOpen: boolean
  onClose: () => void
  onFieldUpdate: () => void
  initialTab?: "activities" | "soil" | "harvest"
}

export function FieldActivitySidebar({ 
  fieldId, 
  fieldName, 
  isOpen, 
  onClose,
  onFieldUpdate,
  initialTab = "activities",
}: FieldActivitySidebarProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [fieldData, setFieldData] = useState<FieldDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const fetchFieldContext = useCallback(async () => {
    if (!fieldId) return
    setLoading(true)
    setLoadError(null)
    try {
      const activityResult = await supabase
        .from("crop_activities")
        .select("*")
        .eq("field_id", fieldId)
        .order("activity_date", { ascending: false })
      
      const fieldResult = await supabase
        .from("fields")
        .select("current_crop, status")
        .eq("id", fieldId)
        .single()

      if (activityResult.error) throw activityResult.error
      if (fieldResult.error) throw fieldResult.error
      setActivities(activityResult.data || [])
      setFieldData(fieldResult.data)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load field records.")
    } finally {
      setLoading(false)
    }
  }, [fieldId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen) fetchFieldContext()
  }, [isOpen, fetchFieldContext])

  const deleteActivity = async (id: string) => {
    setLoadError(null)
    const { error } = await supabase.from("crop_activities").delete().eq("id", id)
    if (error) {
      setLoadError(error.message)
      return
    }
    setActivities((prev) => prev.filter((act) => act.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'Planting': return <Sprout className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
      case 'Fertilizer': return <Droplets className="h-4 w-4 text-sky-700 dark:text-sky-300" />
      case 'Harvest': return <TrendingUp className="h-4 w-4 text-amber-700 dark:text-amber-300" />
      default: return <Tractor className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="flex w-full flex-col border-border bg-card p-0 text-card-foreground sm:max-w-md">
        
        {/* 1. FIXED HEADER: Stays visible regardless of scroll */}
        <div className="z-10 border-b border-border bg-muted p-6 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <Badge className="border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
              {fieldData?.status || "Active"}
            </Badge>
            <button 
              onClick={onClose} 
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <div className="space-y-1">
            <SheetTitle className="text-3xl font-black tracking-tighter text-foreground">
              {fieldName}
            </SheetTitle>
            <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">
              <Layers className="h-3 w-3 text-amber-500/80" /> 
              Live Context Analysis
            </div>
          </div>
        </div>

        {/* 2. NAVIGATION TABS: Also fixed for easy switching */}
        <Tabs defaultValue={initialTab} className="flex-1 flex flex-col min-h-0">
          <div className="bg-background px-6 py-4">
            <TabsList className="grid h-11 w-full grid-cols-3 rounded-xl border border-border bg-muted p-1">
              <TabsTrigger value="activities" className="gap-2 rounded-lg text-[9px] font-black uppercase tracking-widest data-[state=active]:bg-card data-[state=active]:text-foreground">
                <History className="h-3.5 w-3.5" /> Timeline
              </TabsTrigger>
              <TabsTrigger value="soil" className="gap-2 rounded-lg text-[9px] font-black uppercase tracking-widest data-[state=active]:bg-card data-[state=active]:text-foreground">
                <Beaker className="h-3.5 w-3.5" /> Soil
              </TabsTrigger>
              <TabsTrigger value="harvest" className="gap-2 rounded-lg text-[9px] font-black uppercase tracking-widest data-[state=active]:bg-card data-[state=active]:text-foreground">
                <Wheat className="h-3.5 w-3.5" /> Harvest
              </TabsTrigger>
            </TabsList>
          </div>

          {/* 3. SCROLLABLE CONTENT AREA */}
          <div className="flex-1 min-h-0 px-6">
            <ScrollArea className="h-full pr-4 overflow-y-auto custom-scrollbar">
              {loadError && (
                <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {loadError}
                </div>
              )}
              
              {/* TIMELINE CONTENT */}
              <TabsContent value="activities" className="mt-0 space-y-6 pb-12 animate-in slide-in-from-bottom-2 duration-300">
                {/* Form Module */}
                <LogActivityForm 
                  fieldId={fieldId} 
                  onRefresh={() => { fetchFieldContext(); onFieldUpdate(); }} 
                />
                
                {/* Visual History Log */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground">Activity history</h4>
                    <div className="ml-4 h-px flex-1 bg-border" />
                  </div>

                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
                      <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Fetching Logs...</span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {activities.length > 0 ? activities.map((item) => (
                        <div key={item.id} className="group relative flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-3.5 transition-all duration-200 hover:border-ring/40 hover:bg-muted">
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary shadow-inner transition-transform group-hover:scale-105">
                              {getIcon(item.activity_type)}
                            </div>
                            <div>
                              <p className="text-[11px] font-black uppercase tracking-wider text-foreground">{item.activity_type}</p>
                              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-tight text-muted-foreground">
                                {new Date(item.activity_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            {item.cost > 0 && (
                              <span className="text-[10px] font-black text-emerald-400/90 bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded-md">
                                KES {item.cost.toLocaleString()}
                              </span>
                            )}
                            <button 
                              onClick={() => deleteActivity(item.id)} 
                              className="rounded-lg p-2 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                              title="Purge Record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )) : (
                        <div className="rounded-2xl border border-dashed border-border bg-muted py-12 text-center">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">No activity recorded</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* SOIL CONTENT */}
              <TabsContent value="soil" className="mt-0 pb-12 animate-in slide-in-from-bottom-2 duration-300">
                <SoilHealthLog fieldId={fieldId} />
              </TabsContent>

              {/* HARVEST CONTENT */}
              <TabsContent value="harvest" className="mt-0 pb-12 animate-in slide-in-from-bottom-2 duration-300">
                <HarvestLog 
                  fieldId={fieldId} 
                  currentCrop={fieldData?.current_crop || null} 
                />
              </TabsContent>

            </ScrollArea>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
