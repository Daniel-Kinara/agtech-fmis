"use client"

import React from "react"
import Link from "next/link"
import { Cloud } from "lucide-react"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-amber-500 p-1.5 rounded-lg shadow-lg group-hover:rotate-3 transition-transform">
            <Cloud className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-black tracking-tighter text-foreground">
            SMART<span className="text-primary">FARM</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink href="/dashboard/crops">Crops</NavLink>
          <NavLink href="/dashboard/livestock">Livestock</NavLink>
          <NavLink href="/dashboard/mixed">Mixed Farming</NavLink>
        </div>

        {/* Mobile Menu & Theme-Aware Hamburger */}
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="group h-10 w-10 rounded-xl transition-colors hover:bg-accent"
              >
                {/* Custom Hamburger Lines for perfect theme visibility */}
                <div className="space-y-1.5">
                  <div className="h-0.5 w-6 rounded-full bg-foreground transition-colors group-hover:w-4"></div>
                  <div className="h-0.5 w-6 rounded-full bg-foreground transition-colors"></div>
                  <div className="h-0.5 w-6 rounded-full bg-foreground transition-colors group-hover:w-5"></div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="mt-2 w-56 rounded-2xl border-border bg-popover text-popover-foreground shadow-2xl">
              <DropdownMenuItem asChild className="rounded-xl focus:bg-accent focus:text-accent-foreground">
                <Link href="/dashboard/crops" className="w-full font-bold text-xs uppercase tracking-widest py-3">Crop Dashboard</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-xl focus:bg-accent focus:text-accent-foreground">
                <Link href="/dashboard/livestock" className="w-full font-bold text-xs uppercase tracking-widest py-3">Livestock Dashboard</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-xl focus:bg-accent focus:text-accent-foreground">
                <Link href="/dashboard/mixed" className="w-full font-bold text-xs uppercase tracking-widest py-3">Mixed Farming</Link>
              </DropdownMenuItem>
              <div className="mx-2 my-1 h-px bg-border" />
              <DropdownMenuItem asChild className="rounded-xl">
                <Link href="/" className="w-full py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Switch Module</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </div>
    </nav>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className="text-xs font-black uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
    >
      {children}
    </Link>
  )
}
