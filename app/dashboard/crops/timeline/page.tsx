"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  FlaskConical,
  Hammer,
  Loader2,
  MapPin,
  Plus,
  Sprout,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

type Field = {
  id: string
  name: string
}

type CropActivity = {
  id: string
  field_id: string
  activity_type: string
  notes: string | null
  cost: number | null
  activity_date: string
}

const activityOptions = [
  { value: "Irrigation", label: "Irrigation", icon: Droplets },
  { value: "Fertilizer", label: "Fertilizer", icon: FlaskConical },
  { value: "Pest Scouting", label: "Pest scouting", icon: Sprout },
  { value: "Maintenance", label: "Maintenance", icon: Hammer },
]

const today = () => new Date().toISOString().slice(0, 10)

export default function ActivityTimeline() {
  const [fields, setFields] = useState<Field[]>([])
  const [activities, setActivities] = useState<CropActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [fieldId, setFieldId] = useState("")
  const [activityType, setActivityType] = useState("")
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const fieldNames = useMemo(
    () => new Map(fields.map((field) => [field.id, field.name])),
    [fields]
  )

  const loadTimeline = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const [fieldsResult, activitiesResult] = await Promise.all([
        supabase.from("fields").select("id, name").order("name"),
        supabase
          .from("crop_activities")
          .select("id, field_id, activity_type, notes, cost, activity_date")
          .order("activity_date", { ascending: false }),
      ])

      if (fieldsResult.error) throw fieldsResult.error
      if (activitiesResult.error) throw activitiesResult.error

      setFields(fieldsResult.data || [])
      setActivities(activitiesResult.data || [])
    } catch (loadError) {
      setLoadError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load the crop activity timeline."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTimeline()
  }, [loadTimeline])

  async function handleLogActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    setNotice(null)

    if (!fieldId || !activityType) {
      setSubmitError("Choose a field and activity type before saving.")
      return
    }

    const form = event.currentTarget
    const formData = new FormData(form)
    const quantity = String(formData.get("quantity") || "").trim()
    const notes = String(formData.get("notes") || "").trim()
    const costValue = String(formData.get("cost") || "").trim()
    const cost = costValue ? Number(costValue) : 0

    if (!Number.isFinite(cost) || cost < 0) {
      setSubmitError("Enter a valid cost of zero or more.")
      return
    }

    const noteParts = [
      quantity ? `Quantity: ${quantity}` : "",
      notes,
    ].filter(Boolean)

    setSubmitting(true)
    try {
      const { error: insertError } = await supabase
        .from("crop_activities")
        .insert({
          field_id: fieldId,
          activity_type: activityType,
          notes: noteParts.join("\n") || null,
          cost,
          activity_date: formData.get("date") || today(),
        })

      if (insertError) throw insertError

      form.reset()
      setFieldId("")
      setActivityType("")
      setSheetOpen(false)
      setNotice("Activity saved to the crop timeline.")
      void loadTimeline()
    } catch (saveError) {
      setSubmitError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this activity. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge className="gap-2 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            <ClipboardCheck className="h-3.5 w-3.5" /> Farm records
          </Badge>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Crop timeline</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              A dated activity history for each field.
            </p>
          </div>
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button className="h-11 bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" disabled={fields.length === 0}>
              <Plus className="mr-2 h-4 w-4" /> Log activity
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
            <SheetHeader>
              <SheetTitle className="text-2xl font-bold">Log farm activity</SheetTitle>
              <SheetDescription>
                Save the activity to a field&apos;s permanent crop history.
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={handleLogActivity} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="activity-field">Field</Label>
                <Select value={fieldId} onValueChange={setFieldId}>
                  <SelectTrigger id="activity-field" className="h-11 w-full">
                    <SelectValue placeholder="Choose a field" />
                  </SelectTrigger>
                  <SelectContent>
                    {fields.map((field) => (
                      <SelectItem key={field.id} value={field.id}>
                        {field.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="activity-type">Activity type</Label>
                <Select value={activityType} onValueChange={setActivityType}>
                  <SelectTrigger id="activity-type" className="h-11 w-full">
                    <SelectValue placeholder="Choose an activity" />
                  </SelectTrigger>
                  <SelectContent>
                    {activityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <option.icon className="h-4 w-4 text-emerald-600" />
                          {option.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="activity-date">Date</Label>
                  <Input id="activity-date" name="date" type="date" defaultValue={today()} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activity-cost">Cost (KES)</Label>
                  <Input id="activity-cost" name="cost" type="number" min="0" step="0.01" placeholder="0" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="activity-quantity">Input quantity</Label>
                <Input id="activity-quantity" name="quantity" placeholder="e.g. 200 L water or 50 kg fertilizer" />
                <p className="text-xs text-muted-foreground">
                  Quantity is saved with the activity notes.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="activity-notes">Observation notes</Label>
                <Textarea
                  id="activity-notes"
                  name="notes"
                  placeholder="Describe the work completed or crop observations."
                  className="min-h-28 resize-y"
                />
              </div>

              {submitError && (
                <div role="alert" className="flex gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <Button type="submit" className="h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={submitting}>
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ClipboardCheck className="mr-2 h-4 w-4" />}
                {submitting ? "Saving activity…" : "Save activity"}
              </Button>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
        </div>
      )}

      {loadError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" /> {loadError}
        </div>
      )}

      <section aria-labelledby="activity-history-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="activity-history-heading" className="text-lg font-semibold">Activity history</h2>
            <p className="text-sm text-muted-foreground">Recent work recorded across your fields.</p>
          </div>
          {loading && <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-label="Loading activities" />}
        </div>

        {!loading && fields.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <MapPin className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">Add a field to start a timeline</p>
                <p className="mt-1 text-sm text-muted-foreground">Crop activities are linked to a field in your registry.</p>
              </div>
              <Button asChild variant="outline">
                <Link href="/dashboard/crops">Open crop management</Link>
              </Button>
            </CardContent>
          </Card>
        ) : !loading && activities.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <CalendarDays className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="font-medium">No activities recorded yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Log your first activity to build a field history.</p>
              </div>
              <Button variant="outline" onClick={() => setSheetOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Log an activity
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <Card key={activity.id}>
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                      {activityOptions.find((option) => option.value === activity.activity_type)?.icon
                        ? (() => {
                            const Icon = activityOptions.find((option) => option.value === activity.activity_type)!.icon
                            return <Icon className="h-5 w-5" />
                          })()
                        : <ClipboardCheck className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold">{activity.activity_type}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {fieldNames.get(activity.field_id) || "Field"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {new Date(`${activity.activity_date}T00:00:00`).toLocaleDateString("en-KE", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </p>
                      {activity.notes && (
                        <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{activity.notes}</p>
                      )}
                    </div>
                  </div>
                  {Number(activity.cost) > 0 && (
                    <Badge variant="secondary" className="w-fit shrink-0">
                      KES {Number(activity.cost).toLocaleString("en-KE")}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
