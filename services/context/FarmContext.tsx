"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export type LivestockRecord = {
  id: string
  tag_number: string
  species: string
  breed: string | null
  status: string | null
  weight: number | null
  market_status: string | null
}

export type FieldRecord = {
  id: string
  name: string
  current_crop: string | null
  size_acres: number | null
  status: string | null
}

type FarmContextValue = {
  livestock: LivestockRecord[]
  fields: FieldRecord[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const FarmContext = createContext<FarmContextValue | null>(null)

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const [farmData, setFarmData] = useState<Omit<FarmContextValue, "refresh">>({
    livestock: [],
    fields: [],
    loading: true,
    error: null,
  })

  const syncFarm = useCallback(async () => {
    setFarmData((current) => ({ ...current, loading: true, error: null }))

    try {
      const [livestockResult, fieldsResult] = await Promise.all([
        supabase
          .from("livestock")
          .select("id, tag_number, species, breed, status, weight, market_status")
          .order("created_at", { ascending: false }),
        supabase
          .from("fields")
          .select("id, name, current_crop, size_acres, status")
          .order("name"),
      ])

      if (livestockResult.error) throw livestockResult.error
      if (fieldsResult.error) throw fieldsResult.error

      setFarmData({
        livestock: livestockResult.data || [],
        fields: fieldsResult.data || [],
        loading: false,
        error: null,
      })
    } catch (loadError) {
      setFarmData((current) => ({
        ...current,
        loading: false,
        error: loadError instanceof Error ? loadError.message : "Could not load farm records.",
      }))
    }
  }, [])

  useEffect(() => {
    void syncFarm()
  }, [syncFarm])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setFarmData({ livestock: [], fields: [], loading: false, error: null })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <FarmContext.Provider value={{ ...farmData, refresh: syncFarm }}>
      {children}
    </FarmContext.Provider>
  )
}

export function useFarm() {
  const context = useContext(FarmContext)
  if (!context) {
    throw new Error("useFarm must be used inside a FarmProvider")
  }
  return context
}
