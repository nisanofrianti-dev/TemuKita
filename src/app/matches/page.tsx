"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Tag,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { getClassificationLabel } from "@/lib/matching";

interface MatchItem {
  id: string;
  title: string;
  category: string;
  color: string;
  campusArea: string;
  imageUrl?: string | null;
  userId: string;
  user: { id: string; name: string; faculty: string };
}

interface MatchRecord {
  id: string;
  score: number;
  categoryScore: number;
  locationScore: number;
  colorScore: number;
  descriptionScore: number;
  classification: string;
  reasons: string[];
  lostItem: MatchItem;
  foundItem: MatchItem;
}

export default function MatchesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/matches");
      if (res.ok) {
        const data = await res.json();
        setMatches(data.matches ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadMatches();
    })();
  }, [loadMatches]);

  async function handleRecalculate() {
    setRecalculating(true);
    try {
      const res = await fetch("/api/matches", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        showToast({
          type: "success",
          title: "Smart Matching Selesai",
          description: `${data.matchesProcessed} pasangan laporan berhasil dievaluasi.`,
        });
        loadMatches();
      }
    } finally {
      setRecalculating(false);
    }
  }

  async function handleContact(match: MatchRecord) {
    const isLostOwner = session?.user?.id === match.lostItem.userId;
    const targetUserId = isLostOwner
      ? match.foundItem.userId
      : match.lostItem.userId;
    const itemReportId = isLostOwner ? match.foundItem.id : match.lostItem.id;

    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId, itemReportId }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(`/messages?c=${data.conversation.id}`);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              Kecocokan Saya (Smart Matching)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Dihitung otomatis berdasarkan bobot Kategori (35%), Lokasi (25%),
              Warna (20%), dan Deskripsi (20%).
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleRecalculate}
            disabled={recalculating}
            className="gap-2 self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-4 h-4 ${recalculating ? "animate-spin" : ""}`}
            />
            {recalculating ? "Menghitung..." : "Hitung Ulang Kecocokan"}
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-52 w-full rounded-3xl" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center">
            <Sparkles className="w-10 h-10 text-blue-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">
              Belum ada kecocokan ditemukan
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Buat laporan kehilangan atau penemuan terlebih dahulu agar algoritma
              Smart Matching dapat membandingkan dengan database kampus.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Link href="/report/lost">
                <Button size="sm">Laporkan Kehilangan</Button>
              </Link>
              <Link href="/report/found">
                <Button variant="outline" size="sm">
                  Laporkan Penemuan
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {matches.map((m) => {
              const cls = getClassificationLabel(m.classification);
              const isLostOwner = session?.user?.id === m.lostItem.userId;
              const targetItemId = isLostOwner ? m.foundItem.id : m.lostItem.id;

              return (
                <div
                  key={m.id}
                  className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-base shadow-sm">
                        {Math.round(m.score)}%
                      </div>
                      <div>
                        <Badge className={cls.badgeClass}>{cls.label}</Badge>
                        <p className="text-xs text-slate-500 mt-1">
                          Kategori {Math.round(m.categoryScore)}% • Lokasi{" "}
                          {Math.round(m.locationScore)}% • Warna{" "}
                          {Math.round(m.colorScore)}% • Deskripsi{" "}
                          {Math.round(m.descriptionScore)}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/items/${targetItemId}`}>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          Lihat Detail
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        onClick={() => handleContact(m)}
                        className="gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Hubungi Pengguna
                      </Button>
                    </div>
                  </div>

                  {/* Dual Item Comparison */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      { label: "Laporan Kehilangan", data: m.lostItem, color: "text-rose-600" },
                      { label: "Laporan Penemuan", data: m.foundItem, color: "text-emerald-600" },
                    ].map((side) => (
                      <div
                        key={side.label}
                        className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-3.5 flex gap-3.5 items-center"
                      >
                        <div className="h-20 w-20 rounded-xl bg-slate-200 overflow-hidden shrink-0">
                          {side.data.imageUrl ? (
                            <img
                              src={side.data.imageUrl}
                              alt={side.data.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <Tag className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className={`text-[11px] font-bold uppercase ${side.color}`}>
                            {side.label}
                          </span>
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {side.data.title}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {side.data.category} • {side.data.color} •{" "}
                            {side.data.campusArea}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Oleh: {side.data.user.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reasons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Alasan Kecocokan:
                    </span>
                    {m.reasons.map((reason, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-medium text-blue-800"
                      >
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

