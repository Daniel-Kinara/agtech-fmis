"use client"

import { useState, useEffect } from 'react'
import { Suspense } from 'react'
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
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true)
  }, [])

  if (!isMounted) return null

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <div className="group flex flex-col gap-1.5 rounded-lg p-2 transition-colors hover:bg-accent">
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all group-hover:w-4" />
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all" />
          <div className="h-0.5 w-6 rounded-full bg-foreground transition-all group-hover:w-5" />
        </div>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="h-dvh w-72 overflow-hidden border-sidebar-border bg-sidebar p-0">
        {/* Fix for DialogTitle Error */}
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
          <Suspense fallback={<div className="h-full w-full bg-sidebar" aria-hidden="true" />}>
            <Sidebar onNavigate={() => setIsOpen(false)} />
          </Suspense>
      </SheetContent>
    </Sheet>
  )
}
