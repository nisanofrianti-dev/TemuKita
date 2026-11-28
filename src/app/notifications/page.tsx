"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, MessageSquare, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTimeID } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadNotifications();
    })();
  }, [loadNotifications]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    loadNotifications();
  }

  function getIcon(type: string) {
    switch (type) {
      case "MATCH":
        return <Sparkles className="w-4 h-4 text-blue-600" />;
      case "MESSAGE":
        return <MessageSquare className="w-4 h-4 text-indigo-600" />;
      case "CLAIM_REQUEST":
      case "CLAIM_UPDATE":
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Notifikasi
            </h1>
            <p className="text-sm text-slate-600">
              Pembaruan Smart Matching, pesan masuk, dan status klaim barang.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            className="gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            Tandai Semua Dibaca
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">
              Belum ada notifikasi
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <Link
                key={n.id}
                href={n.link || "/dashboard"}
                className={`block rounded-2xl border p-4 transition-all ${
                  n.isRead
                    ? "bg-white border-slate-200/80"
                    : "bg-blue-50/70 border-blue-200 shadow-xs"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatRelativeTimeID(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

