"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger, 
  SheetTitle, // Add this
  SheetHeader  // Add this
} from "@/components/ui/sheet"
import { Sidebar } from "@/components/sidebar"

export function MobileNav() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true)
  }, [])

  if (!isMounted) return null

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <div className="group flex flex-col gap-1.5 rounded-lg p-2 transition-colors hover:bg-accent">
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all group-hover:w-4" />
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all" />
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all group-hover:w-5" />
        </div>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0">
        {/* Fix for DialogTitle Error */}
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <Sidebar />
      </SheetContent>
    </Sheet>
  )
}
