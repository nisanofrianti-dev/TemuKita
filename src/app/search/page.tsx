"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Compass, Filter, RotateCcw, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ItemCard, type ItemCardData } from "@/components/items/ItemCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CAMPUS_AREAS, ITEM_CATEGORIES, ITEM_COLORS } from "@/lib/constants";

function SearchContent() {
  const { data: session } = useSession();
  const urlParams = useSearchParams();

  const [q, setQ] = useState(urlParams.get("q") ?? "");
  const [type, setType] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [campusArea, setCampusArea] = useState("ALL");
  const [color, setColor] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [sort, setSort] = useState("newest");

  const [items, setItems] = useState<ItemCardData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (type !== "ALL") params.set("type", type);
      if (category !== "ALL") params.set("category", category);
      if (campusArea !== "ALL") params.set("campusArea", campusArea);
      if (color !== "ALL") params.set("color", color);
      if (status !== "ALL") params.set("status", status);
      if (dateFrom) params.set("dateFrom", dateFrom);
      params.set("sort", sort);

      const res = await fetch(`/api/items?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, type, category, campusArea, color, status, dateFrom, sort]);

  useEffect(() => {
    (async () => {
      await fetchItems();
    })();
  }, [fetchItems]);

  function resetFilters() {
    setQ("");
    setType("ALL");
    setCategory("ALL");
    setCampusArea("ALL");
    setColor("ALL");
    setStatus("ALL");
    setDateFrom("");
    setSort("newest");
  }

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Cari Barang Kampus
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Telusuri barang hilang dan temuan berdasarkan kategori, lokasi, warna, dan tanggal.
          </p>
        </div>
        {session?.user && (
          <Link href="/matches">
            <Button variant="soft" size="sm" className="gap-1.5">
              <Sparkles className="w-4 h-4" />
              Cek Smart Matching
            </Button>
          </Link>
        )}
      </div>

      {/* Filter Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama barang, ciri khusus, atau gedung..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:bg-white focus:outline-none"
            >
              <option value="newest">Terbaru</option>
              <option value="relevance">Paling Relevan</option>
              <option value="oldest">Terlama</option>
            </select>
            <Button
              variant="outline"
              size="icon"
              onClick={resetFilters}
              title="Reset Filter"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">Semua Jenis</option>
            <option value="LOST">Barang Hilang</option>
            <option value="FOUND">Barang Ditemukan</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">Semua Kategori</option>
            {ITEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={campusArea}
            onChange={(e) => setCampusArea(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">Semua Lokasi</option>
            {CAMPUS_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

          <select
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">Semua Warna</option>
            {ITEM_COLORS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            <option value="OPEN">Aktif</option>
            <option value="MATCHED">Terindikasi Cocok</option>
            <option value="CLAIMED">Dalam Klaim</option>
            <option value="RETURNED">Dikembalikan</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium focus:outline-none"
            title="Dari tanggal"
          />
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-3xl bg-white p-4 border border-slate-200 space-y-3">
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center">
          <Filter className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">
            Tidak ada barang yang sesuai filter
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau reset filter untuk melihat semua laporan aktif.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters} className="mt-4">
            Reset Semua Filter
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );

  if (session?.user) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 glass-panel border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-slate-900">
              Temu<span className="text-blue-600">Kita</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="outline" size="sm">Masuk</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Daftar</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Memuat pencarian...</div>}>
      <SearchContent />
    </Suspense>
  );
}

