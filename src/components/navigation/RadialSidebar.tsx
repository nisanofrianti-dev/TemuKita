"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Home,
  Search,
  FileWarning,
  PackageCheck,
  Sparkles,
  MessageSquare,
  Bell,
  User,
  ShieldCheck,
  Compass,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RadialNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  tooltip: string;
}

interface RadialSidebarProps {
  isAdmin?: boolean;
  unreadMessages?: number;
  unreadNotifications?: number;
}

export function RadialSidebar({
  isAdmin = false,
  unreadMessages = 0,
  unreadNotifications = 0,
}: RadialSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close on click outside or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const navItems: RadialNavItem[] = [
    {
      label: "Beranda",
      href: "/dashboard",
      icon: Home,
      tooltip: "Ringkasan & aktivitas utama",
    },
    {
      label: "Cari Barang",
      href: "/search",
      icon: Search,
      tooltip: "Telusuri barang hilang & ditemukan",
    },
    {
      label: "Laporkan Kehilangan",
      href: "/report/lost",
      icon: FileWarning,
      tooltip: "Buat laporan barang hilang",
    },
    {
      label: "Laporkan Penemuan",
      href: "/report/found",
      icon: PackageCheck,
      tooltip: "Laporkan barang yang ditemukan",
    },
    {
      label: "Kecocokan Saya",
      href: "/matches",
      icon: Sparkles,
      tooltip: "Hasil Smart Matching otomatis",
    },
    {
      label: "Pesan",
      href: "/messages",
      icon: MessageSquare,
      badge: unreadMessages,
      tooltip: "Chat langsung pemilik & penemu",
    },
    {
      label: "Notifikasi",
      href: "/notifications",
      icon: Bell,
      badge: unreadNotifications,
      tooltip: "Pemberitahuan sistem & klaim",
    },
    {
      label: "Profil",
      href: "/profile",
      icon: User,
      tooltip: "Akun, laporan saya & verifikasi klaim",
    },
  ];

  if (isAdmin) {
    navItems.push({
      label: "Dashboard Admin",
      href: "/admin",
      icon: ShieldCheck,
      tooltip: "Panel moderasi & statistik admin",
    });
  }

  return (
    <>
      {/* Subtle backdrop only on click-outside area when open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/15 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        ref={containerRef}
        className="fixed bottom-5 left-5 sm:bottom-7 sm:left-7 z-50"
      >
        {/* Navigation menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.nav
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              aria-label="Navigasi utama"
              className="absolute bottom-[calc(100%_+_0.75rem)] left-0 max-h-[calc(100dvh_-_7rem)] w-[min(24rem,calc(100vw_-_2.5rem))] overflow-y-auto overscroll-contain rounded-2xl border border-white/70 bg-white/95 p-3 shadow-2xl shadow-slate-950/20 backdrop-blur-xl"
            >
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={item.tooltip}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors",
                        isActive
                          ? "border-blue-200 bg-blue-50 text-blue-800"
                          : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      )}
                    >
                      <span
                        className={cn(
                          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isActive
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        {typeof item.badge === "number" && item.badge > 0 && (
                          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                            {item.badge > 9 ? "9+" : item.badge}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 break-words text-xs font-semibold leading-tight">
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Main floating menu button */}
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Tutup navigasi" : "Buka navigasi"}
          className={cn(
            "relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full shadow-xl transition-all duration-300 cursor-pointer border-2",
            isOpen
              ? "bg-slate-900 text-white border-slate-700 shadow-slate-900/30"
              : "bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white border-white/80 shadow-blue-700/35"
          )}
        >
          {/* Pulse ring when closed */}
          {!isOpen && (
            <span className="absolute inset-0 rounded-full animate-ping bg-blue-500/20 pointer-events-none" />
          )}

          <motion.div
            animate={{ rotate: isOpen ? 135 : 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Compass className="w-7 h-7" />
            )}
          </motion.div>

          {/* Total unread indicator dot on closed button */}
          {!isOpen && unreadMessages + unreadNotifications > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unreadMessages + unreadNotifications > 9
                ? "9+"
                : unreadMessages + unreadNotifications}
            </span>
          )}
        </motion.button>
      </div>
    </>
  );
}

