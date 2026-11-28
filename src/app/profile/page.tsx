"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Building2,
  GraduationCap,
  IdCard,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ItemCard, type ItemCardData } from "@/components/items/ItemCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { CLAIM_STATUS_LABELS } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

interface ClaimRecord {
  id: string;
  proofDescription: string;
  status: string;
  createdAt: string;
  claimantId: string;
  ownerId: string;
  itemReport: {
    id: string;
    title: string;
    type: string;
    campusArea: string;
  };
  claimant: { name: string; nimNip: string };
  owner: { name: string };
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const { showToast } = useToast();

  const [myItems, setMyItems] = useState<ItemCardData[]>([]);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, claimsRes] = await Promise.all([
        fetch("/api/items?mine=true"),
        fetch("/api/claims"),
      ]);
      if (itemsRes.ok) {
        const d = await itemsRes.json();
        setMyItems(d.items ?? []);
      }
      if (claimsRes.ok) {
        const c = await claimsRes.json();
        setClaims(c.claims ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadProfileData();
    })();
  }, [loadProfileData]);

  async function updateClaimStatus(claimId: string, status: string) {
    const res = await fetch(`/api/claims/${claimId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast({
        type: "success",
        title: "Status Klaim Diperbarui",
        description: `Status kini menjadi ${status}.`,
      });
      loadProfileData();
    }
  }

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Identity Card */}
        <section className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shrink-0">
              <User className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {session?.user?.name ?? "Pengguna"}
                </h1>
                <Badge className="bg-blue-50 text-blue-700 border-blue-200">
                  {session?.user?.role === "ADMIN" ? "Administrator" : "Sivitas Kampus"}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  {session?.user?.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IdCard className="w-3.5 h-3.5 text-blue-600" />
                  NIM/NIP: {session?.user?.nimNip}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  {session?.user?.faculty}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                  {session?.user?.studyProgram}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Claims Section */}
        <section className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            Riwayat Klaim & Verifikasi Barang
          </h2>

          {loading ? (
            <Skeleton className="h-28 w-full rounded-2xl" />
          ) : claims.length === 0 ? (
            <p className="text-xs text-slate-500">
              Belum ada aktivitas klaim barang.
            </p>
          ) : (
            <div className="space-y-3">
              {claims.map((c) => {
                const cInfo =
                  CLAIM_STATUS_LABELS[c.status] ?? CLAIM_STATUS_LABELS.MENUNGGU;
                const isOwner = c.ownerId === session?.user?.id;
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/items/${c.itemReport.id}`}
                          className="text-sm font-bold text-slate-900 hover:text-blue-600"
                        >
                          {c.itemReport.title}
                        </Link>
                        <Badge className={cInfo.colorClass}>{cInfo.label}</Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        Bukti: {c.proofDescription}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Pengklaim: {c.claimant.name} ({c.claimant.nimNip}) •{" "}
                        {formatDateID(c.createdAt)}
                      </p>
                    </div>

                    {isOwner && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {c.status === "MENUNGGU" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => updateClaimStatus(c.id, "DISETUJUI")}
                            >
                              Setujui
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateClaimStatus(c.id, "DITOLAK")}
                            >
                              Tolak
                            </Button>
                          </>
                        )}
                        {c.status === "DISETUJUI" && (
                          <Button
                            size="sm"
                            onClick={() => updateClaimStatus(c.id, "SELESAI")}
                          >
                            Selesaikan Serah Terima
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Reports */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Laporan Saya ({myItems.length})
            </h2>
            <div className="flex gap-2">
              <Link href="/report/lost">
                <Button size="sm" variant="outline">
                  + Lapor Hilang
                </Button>
              </Link>
              <Link href="/report/found">
                <Button size="sm">+ Lapor Temuan</Button>
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
          ) : myItems.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Anda belum membuat laporan barang hilang atau temuan.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {myItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
