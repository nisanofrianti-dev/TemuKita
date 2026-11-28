"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  FileWarning,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { ITEM_STATUS_LABELS } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

interface AdminStats {
  totalUsers: number;
  totalLost: number;
  totalFound: number;
  totalReturned: number;
  totalMatches: number;
  totalClaims: number;
}

interface AdminReport {
  id: string;
  type: "LOST" | "FOUND";
  title: string;
  category: string;
  campusArea: string;
  status: string;
  isModerated: boolean;
  createdAt: string;
  user: { name: string; email: string; nimNip: string };
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  nimNip: string;
  faculty: string;
  role: "USER" | "ADMIN";
  _count: { itemReports: number; claimsSubmitted: number };
}

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const { showToast } = useToast();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState<
    Array<{ category: string; count: number }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/users"),
      ]);
      const failedRequests: string[] = [];
      if (!statsRes.ok) {
        failedRequests.push(`statistik (HTTP ${statsRes.status})`);
      }
      if (!usersRes.ok) {
        failedRequests.push(`pengguna (HTTP ${usersRes.status})`);
      }

      if (failedRequests.length > 0) {
        throw new Error(
          `Gagal mengambil ${failedRequests.join(" dan ")} dari server.`
        );
      }

      const [s, u] = await Promise.all([statsRes.json(), usersRes.json()]);
      setStats(s.stats);
      setReports(s.recentReports ?? []);
      setCategoryBreakdown(s.categoryBreakdown ?? []);
      setUsers(u.users ?? []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil data terbaru.";
      setLoadError(message);
      showToast({
        type: "error",
        title: "Gagal Memuat Data Admin",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    (async () => {
      await loadAdminData();
    })();
  }, [loadAdminData]);

  async function handleReportUpdate(
    reportId: string,
    payload: { status?: string; isModerated?: boolean }
  ) {
    const res = await fetch(`/api/items/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast({ type: "success", title: "Laporan Diperbarui" });
      loadAdminData();
    }
  }

  async function handleToggleUserRole(user: AdminUser) {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, role: nextRole }),
    });
    if (res.ok) {
      showToast({
        type: "success",
        title: "Peran Pengguna Diperbarui",
        description: `${user.name} kini berperan sebagai ${nextRole}.`,
      });
      loadAdminData();
    }
  }

  if (session?.user && session.user.role !== "ADMIN") {
    return (
      <AppShell>
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Akses Ditolak — Khusus Administrator
          </p>
        </div>
      </AppShell>
    );
  }

  const maxCatCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Control Center
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              Dashboard Admin TemuKita
            </h1>
            <p className="text-sm text-slate-600">
              Pantau statistik platform, moderasi laporan, dan kelola pengguna.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadAdminData()}
            className="shrink-0 gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </Button>
        </div>

        {/* Admin Stat Cards */}
        {loading || !stats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Pengguna",
                value: stats.totalUsers,
                icon: Users,
                color: "bg-blue-50 text-blue-600",
              },
              {
                label: "Laporan Kehilangan",
                value: stats.totalLost,
                icon: FileWarning,
                color: "bg-rose-50 text-rose-600",
              },
              {
                label: "Laporan Penemuan",
                value: stats.totalFound,
                icon: PackageCheck,
                color: "bg-indigo-50 text-indigo-600",
              },
              {
                label: "Barang Dikembalikan",
                value: stats.totalReturned,
                icon: CheckCircle2,
                color: "bg-emerald-50 text-emerald-600",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center ${card.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Activity & Category Breakdown */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            Distribusi Laporan per Kategori
          </h2>
          {loading && categoryBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500">Memuat kategori laporan...</p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map((item) => (
              <div key={item.category} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">{item.category}</span>
                  <span className="text-blue-700">{item.count} laporan</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
                    style={{ width: `${(item.count / maxCatCount) * 100}%` }}
                  />
                </div>
              </div>
              ))}
              {!loading && categoryBreakdown.length === 0 && (
                <p className="text-sm text-slate-500">
                  {loadError ?? "Belum ada kategori laporan."}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Report Moderation Table */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Manajemen & Moderasi Laporan
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Barang</th>
                  <th className="py-3 pr-4">Pelapor</th>
                  <th className="py-3 pr-4">Jenis</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Visibilitas</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-500">
                      {loading
                        ? "Memuat laporan..."
                        : loadError
                        ? "Laporan gagal dimuat. Tekan Muat Ulang untuk mencoba lagi."
                        : "Belum ada laporan."}
                    </td>
                  </tr>
                )}
                {reports.map((r) => {
                  const st =
                    ITEM_STATUS_LABELS[r.status] ?? ITEM_STATUS_LABELS.OPEN;
                  return (
                    <tr key={r.id}>
                      <td className="py-3 pr-4">
                        <Link
                          href={`/items/${r.id}`}
                          className="font-bold text-slate-900 hover:text-blue-600"
                        >
                          {r.title}
                        </Link>
                        <p className="text-[11px] text-slate-400">
                          {r.campusArea} • {formatDateID(r.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">
                          {r.user.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {r.user.nimNip}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`font-bold ${r.type === "LOST"
                              ? "text-rose-600"
                              : "text-emerald-600"
                            }`}
                        >
                          {r.type}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={r.status}
                          onChange={(e) =>
                            handleReportUpdate(r.id, { status: e.target.value })
                          }
                          className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${st.colorClass}`}
                        >
                          <option value="OPEN">Aktif</option>
                          <option value="MATCHED">Terindikasi Cocok</option>
                          <option value="CLAIMED">Dalam Klaim</option>
                          <option value="RETURNED">Dikembalikan</option>
                          <option value="ARCHIVED">Diarsipkan</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          className={
                            r.isModerated
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }
                        >
                          {r.isModerated ? "Publik" : "Disembunyikan"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleReportUpdate(r.id, {
                              isModerated: !r.isModerated,
                            })
                          }
                        >
                          {r.isModerated ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Management */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Manajemen Pengguna ({users.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Nama</th>
                  <th className="py-3 pr-4">NIM/NIP</th>
                  <th className="py-3 pr-4">Fakultas</th>
                  <th className="py-3 pr-4">Laporan</th>
                  <th className="py-3 pr-4">Peran</th>
                  <th className="py-3 text-right">Ubah Peran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-500">
                      {loading
                        ? "Memuat pengguna..."
                        : loadError
                        ? "Pengguna gagal dimuat. Tekan Muat Ulang untuk mencoba lagi."
                        : "Belum ada pengguna."}
                    </td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">{u.nimNip}</td>
                    <td className="py-3 pr-4">{u.faculty}</td>
                    <td className="py-3 pr-4">{u._count.itemReports}</td>
                    <td className="py-3 pr-4">
                      <Badge
                        className={
                          u.role === "ADMIN"
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={u.id === session?.user?.id}
                        onClick={() => handleToggleUserRole(u)}
                      >
                        Jadikan {u.role === "ADMIN" ? "USER" : "ADMIN"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

