"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { motion } from "motion/react";
import {
  Bell,
  LogOut,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { RadialSidebar } from "@/components/navigation/RadialSidebar";
import { Button } from "@/components/ui/button";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [counts, setCounts] = useState({ messages: 0, notifications: 0 });

  useEffect(() => {
    let active = true;
    async function loadCounts() {
      try {
        const res = await fetch("/api/notifications/summary");
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setCounts({
            messages: data.unreadMessages ?? 0,
            notifications: data.unreadNotifications ?? 0,
          });
        }
      } catch {
        // Ignore silent polling errors
      }
    }
    if (session?.user) {
      loadCounts();
      const interval = setInterval(loadCounts, 20000);
      return () => {
        active = false;
        clearInterval(interval);
      };
    }
    return () => {
      active = false;
    };
  }, [session?.user]);

  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Minimalist Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white shadow-sm shadow-blue-700/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Temu<span className="text-blue-600">Kita</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                Smart Campus
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/search" className="hidden md:block">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Search className="w-4 h-4 text-slate-500" />
                Cari Barang
              </Button>
            </Link>
            <Link href="/report/lost" className="hidden sm:block">
              <Button size="sm" className="gap-1.5">
                <PlusCircle className="w-4 h-4" />
                Buat Laporan
              </Button>
            </Link>

            <Link
              href="/messages"
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Pesan"
            >
              <MessageSquare className="w-5 h-5" />
              {counts.messages > 0 && (
                <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </Link>

            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {counts.notifications > 0 && (
                <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
              )}
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Page Transition */}
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28"
      >
        {children}
      </motion.main>

      {/* Floating Navigation Menu */}
      <RadialSidebar
        isAdmin={isAdmin}
        unreadMessages={counts.messages}
        unreadNotifications={counts.notifications}
      />
    </div>
  );
}

