import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  FileWarning,
  PackageCheck,
  Search,
  Sparkles,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { ItemCard } from "@/components/items/ItemCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getClassificationLabel } from "@/lib/matching";
import { formatRelativeTimeID } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;

  const [
    lostCount,
    foundCount,
    returnedCount,
    recommendedMatches,
    latestItems,
    recentNotifications,
  ] = await Promise.all([
    prisma.itemReport.count({ where: { type: "LOST", isModerated: true } }),
    prisma.itemReport.count({ where: { type: "FOUND", isModerated: true } }),
    prisma.itemReport.count({ where: { status: "RETURNED" } }),
    prisma.match.findMany({
      where: {
        score: { gte: 50 },
        OR: [{ lostItem: { userId } }, { foundItem: { userId } }],
      },
      include: {
        lostItem: true,
        foundItem: true,
      },
      orderBy: { score: "desc" },
      take: 3,
    }),
    prisma.itemReport.findMany({
      where: { isModerated: true },
      include: {
        user: { select: { id: true, name: true, faculty: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Greeting & Quick Search Header */}
        <section className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-6 sm:p-8 shadow-xl shadow-blue-900/15 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
                <Sparkles className="w-3.5 h-3.5" />
                {session.user.faculty} • {session.user.studyProgram}
              </span>
              <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Halo, {session.user.name}!
              </h1>
              <p className="mt-1 text-sm text-blue-100 max-w-xl">
                Pantau laporan barang hilang, temuan terbaru di kampus, dan
                rekomendasi Smart Matching Anda hari ini.
              </p>
            </div>

            <form
              action="/search"
              method="GET"
              className="flex items-center gap-2 bg-white/95 rounded-2xl p-1.5 shadow-lg w-full lg:w-96"
            >
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                name="q"
                placeholder="Cari barang hilang atau ditemukan..."
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-2 px-1"
              />
              <Button type="submit" size="sm" className="rounded-xl">
                Cari
              </Button>
            </form>
          </div>

          {/* Shortcuts */}
          <div className="relative z-10 mt-6 flex flex-wrap gap-3">
            <Link href="/report/lost">
              <Button
                variant="outline"
                className="bg-white/10 border-white/25 text-white hover:bg-white/20 hover:text-white gap-2"
              >
                <FileWarning className="w-4 h-4" />
                Laporkan Kehilangan
              </Button>
            </Link>
            <Link href="/report/found">
              <Button
                variant="outline"
                className="bg-white text-blue-700 border-white hover:bg-blue-50 gap-2"
              >
                <PackageCheck className="w-4 h-4" />
                Laporkan Penemuan
              </Button>
            </Link>
          </div>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Total Barang Hilang
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {lostCount}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <FileWarning className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Total Barang Ditemukan
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {foundCount}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Berhasil Dikembalikan
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                {returnedCount}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </section>

        {/* Smart Matching Recommendations & Recent Activity */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Rekomendasi Smart Matching
              </h2>
              <Link
                href="/matches"
                className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                Lihat Semua
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recommendedMatches.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-6 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Belum ada rekomendasi kecocokan untuk laporan Anda
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Buat laporan kehilangan atau penemuan agar Smart Matching dapat
                  bekerja otomatis.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendedMatches.map((m) => {
                  const cls = getClassificationLabel(m.classification);
                  return (
                    <Link
                      key={m.id}
                      href="/matches"
                      className="block rounded-2xl border border-slate-200/80 p-4 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {m.lostItem.title} ↔ {m.foundItem.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {m.reasons.join(" • ")}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="text-base font-extrabold text-blue-700">
                            {Math.round(m.score)}%
                          </span>
                          <div>
                            <Badge className={cls.badgeClass}>{cls.label}</Badge>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                Aktivitas Terbaru
              </h2>
              <Link
                href="/notifications"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Semua Notifikasi
              </Link>
            </div>

            {recentNotifications.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-6 text-center">
                <p className="text-xs text-slate-500">
                  Belum ada aktivitas terbaru.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentNotifications.map((notif) => (
                  <Link
                    key={notif.id}
                    href={notif.link || "/notifications"}
                    className="block rounded-2xl bg-slate-50/80 hover:bg-blue-50/50 p-3.5 transition-colors border border-slate-100"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {formatRelativeTimeID(notif.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {notif.message}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Latest Reported Items */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Barang Terbaru Dilaporkan
              </h2>
              <p className="text-xs text-slate-500">
                Laporan kehilangan & penemuan terbaru di lingkungan kampus
              </p>
            </div>
            <Link href="/search">
              <Button variant="outline" size="sm" className="gap-1.5">
                Jelajahi Semua
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {latestItems.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Belum ada laporan barang tercatat.
              </p>
              <Link href="/report/lost" className="inline-block mt-3">
                <Button size="sm">Buat Laporan Pertama</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {latestItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

