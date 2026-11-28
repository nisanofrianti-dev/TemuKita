"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Palette,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/ToastProvider";
import { CLAIM_STATUS_LABELS, ITEM_STATUS_LABELS } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

interface ItemDetail {
  id: string;
  type: "LOST" | "FOUND";
  title: string;
  category: string;
  color: string;
  location: string;
  campusArea: string;
  dateOccurred: string;
  description: string;
  imageUrl?: string | null;
  contactInfo?: string | null;
  additionalInfo?: string | null;
  status: string;
  userId: string;
  user: {
    id: string;
    name: string;
    faculty: string;
    studyProgram: string;
  };
  claims: Array<{
    id: string;
    proofDescription: string;
    verificationNote?: string | null;
    status: string;
    createdAt: string;
    claimant: {
      id: string;
      name: string;
      nimNip: string;
      faculty: string;
    };
  }>;
}

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [item, setItem] = useState<ItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [proof, setProof] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadItem = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/items/${id}`);
      if (res.ok) {
        const data = await res.json();
        setItem(data.item);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    (async () => {
      await loadItem();
    })();
  }, [loadItem]);

  async function handleStartChat() {
    if (!session?.user) {
      router.push("/login");
      return;
    }
    if (!item) return;

    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUserId: item.userId,
        itemReportId: item.id,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(`/messages?c=${data.conversation.id}`);
    } else {
      showToast({ type: "error", title: "Gagal", description: data.error });
    }
  }

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      router.push("/login");
      return;
    }
    setClaiming(true);
    try {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemReportId: id,
          proofDescription: proof,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ type: "error", title: "Klaim Gagal", description: data.error });
        return;
      }
      showToast({
        type: "success",
        title: "Permintaan Klaim Terkirim",
        description: "Pelapor akan meninjau bukti kepemilikan Anda.",
      });
      setProof("");
      loadItem();
    } finally {
      setClaiming(false);
    }
  }

  async function handleUpdateClaim(claimId: string, status: string) {
    const res = await fetch(`/api/claims/${claimId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast({
        type: "success",
        title: `Klaim ${status}`,
        description: "Status klaim & barang berhasil diperbarui.",
      });
      loadItem();
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast({ type: "success", title: "Laporan Dihapus" });
        router.push("/dashboard");
      }
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  const isOwner = session?.user?.id === item?.userId;
  const isAdmin = session?.user?.role === "ADMIN";
  const statusInfo =
    ITEM_STATUS_LABELS[item?.status ?? "OPEN"] ?? ITEM_STATUS_LABELS.OPEN;

  return (
    <AppShell>
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      ) : !item ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-base font-bold text-slate-800">
            Laporan tidak ditemukan
          </p>
          <Link href="/search" className="inline-block mt-3">
            <Button variant="outline" size="sm">
              Kembali ke Pencarian
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Barang
          </Link>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Left: Photo & Details */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
                <div className="relative h-72 sm:h-96 bg-slate-100">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <Tag className="w-10 h-10 mb-2 text-blue-300" />
                      <span className="text-sm">Tidak ada foto terlampir</span>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
                        item.type === "LOST"
                          ? "bg-rose-600 text-white"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {item.type === "LOST" ? "Barang Hilang" : "Barang Ditemukan"}
                    </span>
                    <Badge className={`${statusInfo.colorClass} bg-white/95`}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <h1 className="text-2xl font-extrabold text-slate-900">
                      {item.title}
                    </h1>
                    {(isOwner || isAdmin) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteOpen(true)}
                        className="text-rose-600 hover:bg-rose-50 border-rose-200 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Tag className="w-4 h-4 text-blue-600" />
                      <span>
                        Kategori: <strong>{item.category}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Palette className="w-4 h-4 text-blue-600" />
                      <span>
                        Warna: <strong>{item.color}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span>
                        Lokasi: <strong>{item.campusArea}</strong> ({item.location})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>
                        Tanggal: <strong>{formatDateID(item.dateOccurred)}</strong>
                      </span>
                    </div>
                  </div>

                  {(item.contactInfo || item.additionalInfo) && (
                    <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 text-xs text-blue-900">
                      <p className="font-bold mb-1">Informasi Tambahan:</p>
                      <p>{item.contactInfo || item.additionalInfo}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Reporter, Chat & Claim Verification */}
            <div className="lg:col-span-5 space-y-6">
              {/* Reporter Card */}
              <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  Informasi Pelapor
                </h2>
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {item.user.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.user.faculty} • {item.user.studyProgram}
                  </p>
                </div>

                {!isOwner && (
                  <Button onClick={handleStartChat} className="w-full gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Hubungi Pelapor via Chat
                  </Button>
                )}
              </div>

              {/* Claim Submission for Non-Owner */}
              {!isOwner && item.status !== "RETURNED" && (
                <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Ajukan Klaim & Verifikasi Barang
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Merasa ini barang Anda atau menemukan pemiliknya? Jelaskan
                    bukti kepemilikan atau ciri khusus yang tidak tercantum di
                    foto.
                  </p>
                  <form onSubmit={handleClaimSubmit} className="space-y-3">
                    <textarea
                      rows={3}
                      required
                      minLength={10}
                      value={proof}
                      onChange={(e) => setProof(e.target.value)}
                      placeholder="Contoh: Di dalam dompet terdapat KTM atas nama saya dan stiker..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                    <Button
                      type="submit"
                      disabled={claiming}
                      className="w-full gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {claiming ? "Mengirim Klaim..." : "Kirim Permintaan Klaim"}
                    </Button>
                  </form>
                </div>
              )}

              {/* Claims List for Owner / Admin */}
              {(isOwner || isAdmin) && (
                <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Permintaan Klaim Masuk ({item.claims.length})
                  </h2>

                  {item.claims.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada permintaan klaim untuk laporan ini.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {item.claims.map((c) => {
                        const cInfo =
                          CLAIM_STATUS_LABELS[c.status] ??
                          CLAIM_STATUS_LABELS.MENUNGGU;
                        return (
                          <div
                            key={c.id}
                            className="rounded-2xl border border-slate-200 p-4 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-slate-900">
                                  {c.claimant.name}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {c.claimant.nimNip} • {c.claimant.faculty}
                                </p>
                              </div>
                              <Badge className={cInfo.colorClass}>
                                {cInfo.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-2.5">
                              {c.proofDescription}
                            </p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {c.status === "MENUNGGU" && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleUpdateClaim(c.id, "DISETUJUI")
                                    }
                                  >
                                    Setujui Klaim
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleUpdateClaim(c.id, "DITOLAK")
                                    }
                                  >
                                    Tolak
                                  </Button>
                                </>
                              )}
                              {c.status === "DISETUJUI" && (
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleUpdateClaim(c.id, "SELESAI")
                                  }
                                >
                                  Tandai Barang Dikembalikan
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <ConfirmDialog
            open={deleteOpen}
            title="Hapus Laporan Barang?"
            description="Laporan beserta data pencocokan terkait akan dihapus secara permanen."
            confirmLabel="Ya, Hapus"
            variant="destructive"
            loading={deleting}
            onConfirm={handleDelete}
            onCancel={() => setDeleteOpen(false)}
          />
        </div>
      )}
    </AppShell>
  );
}
