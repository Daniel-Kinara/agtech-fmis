"use client"

import React from 'react';
import { Suspense } from 'react';
import { Sidebar } from "@/components/sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { FarmProvider } from '@/services/context/FarmContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FarmProvider>
      <div className="relative flex min-h-screen bg-background text-foreground transition-colors duration-300">
        <aside className="fixed inset-y-0 z-[80] hidden min-h-0 border-r border-sidebar-border bg-sidebar md:flex md:w-72 md:flex-col">
          <Suspense fallback={<div className="h-full w-full bg-sidebar" aria-hidden="true" />}>
            <Sidebar />
          </Suspense>
        </aside>

        <main className="flex-1 md:pl-72">
          <header className="sticky top-0 z-50 flex items-center border-b border-border bg-background/95 p-4 backdrop-blur-md md:hidden">
            <MobileNav />

            <div className="ml-4 flex items-center gap-2">
              <span className="text-xl font-black uppercase tracking-tighter text-foreground">
                Smart<span className="text-[#de8c35]">Farm</span>
              </span>
            </div>

          </header>

          <div className="mx-auto min-h-[calc(100vh-64px)] max-w-7xl p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </FarmProvider>
  );
}
