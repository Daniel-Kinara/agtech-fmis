"use client"

import { useState, Suspense } from "react"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Sidebar } from "@/components/sidebar"
import { cn } from "@/lib/utils"

export function ModuleDrawer({ className, showLabel = true }: { className?: string; showLabel?: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label="Open SmartFarm navigation"
          aria-expanded={open}
          className={cn(
            "h-10 rounded-xl border-[#dfe5dc] bg-white/80 px-3 text-[#294b36] shadow-sm hover:bg-white dark:border-border dark:bg-card dark:text-card-foreground dark:hover:bg-accent",
            className
          )}
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          {showLabel && <span className="hidden sm:inline">Modules</span>}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="h-dvh w-[min(20rem,86vw)] overflow-hidden border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>SmartFarm navigation</SheetTitle>
        </SheetHeader>
        <Suspense fallback={<div className="h-full w-full bg-sidebar" aria-hidden="true" />}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </Suspense>
      </SheetContent>
    </Sheet>
  )
}
