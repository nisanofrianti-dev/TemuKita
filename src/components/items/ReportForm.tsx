"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Sparkles, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CAMPUS_AREAS, ITEM_CATEGORIES, ITEM_COLORS } from "@/lib/constants";
import { useToast } from "@/components/ui/ToastProvider";

interface ReportFormProps {
  mode: "LOST" | "FOUND";
}

export function ReportForm({ mode }: ReportFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: "",
    category: ITEM_CATEGORIES[0] as string,
    color: ITEM_COLORS[0].name as string,
    campusArea: CAMPUS_AREAS[0] as string,
    location: "",
    dateOccurred: new Date().toISOString().slice(0, 10),
    description: "",
    contactInfo: "",
    additionalInfo: "",
  });

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          type: "error",
          title: "Gagal Mengunggah Foto",
          description: data.error,
        });
        return;
      }
      setImageUrl(data.url);
      showToast({
        type: "success",
        title: "Foto Berhasil Diunggah",
        description:
          data.provider === "cloudinary"
            ? "Tersimpan di Cloudinary."
            : "Foto siap dilampirkan pada laporan.",
      });
    } catch {
      showToast({
        type: "error",
        title: "Error Upload",
        description: "Terjadi kesalahan saat mengunggah foto.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: mode,
          ...form,
          imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast({
          type: "error",
          title: "Gagal Menyimpan Laporan",
          description: data.error,
        });
        return;
      }

      showToast({
        type: "success",
        title:
          mode === "LOST"
            ? "Laporan Kehilangan Terbit!"
            : "Laporan Penemuan Terbit!",
        description:
          data.matchesFound > 0
            ? `Smart Matching menemukan ${data.matchesFound} potensi kecocokan!`
            : "Sistem akan memberi notifikasi jika ada kecocokan baru.",
      });

      router.push(data.matchesFound > 0 ? "/matches" : `/items/${data.item.id}`);
      router.refresh();
    } catch {
      showToast({
        type: "error",
        title: "Kesalahan Jaringan",
        description: "Silakan coba beberapa saat lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const isLost = mode === "LOST";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Nama Barang *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={
              isLost
                ? "Contoh: Charger MacBook USB-C 67W Putih"
                : "Contoh: Ditemukan Dompet Kulit Hitam"
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Kategori *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Warna Dominan *
          </label>
          <select
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            {ITEM_COLORS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Area Kampus *
          </label>
          <select
            value={form.campusArea}
            onChange={(e) => setForm({ ...form, campusArea: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            {CAMPUS_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {isLost ? "Lokasi Terakhir Terlihat *" : "Lokasi Ditemukan *"}
          </label>
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Contoh: Ruang Baca Lt. 2 dekat jendela"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {isLost ? "Tanggal Kehilangan *" : "Tanggal Ditemukan *"}
          </label>
          <input
            type="date"
            required
            value={form.dateOccurred}
            onChange={(e) => setForm({ ...form, dateOccurred: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {isLost ? "Kontak Pengguna (Opsional)" : "Informasi Tambahan (Opsional)"}
          </label>
          <input
            type="text"
            value={isLost ? form.contactInfo : form.additionalInfo}
            onChange={(e) =>
              setForm(
                isLost
                  ? { ...form, contactInfo: e.target.value }
                  : { ...form, additionalInfo: e.target.value }
              )
            }
            placeholder={
              isLost
                ? "Contoh: 0812xxxx / @instagram"
                : "Contoh: Dititipkan di pos satpam"
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {isLost ? "Deskripsi Detail Barang *" : "Deskripsi Kondisi Barang *"}
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Jelaskan merek, stiker, goresan, isi, atau ciri khusus agar Smart Matching bekerja lebih akurat..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Foto Barang (Maks. 5MB)
          </label>
          {imageUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-56 bg-slate-100">
              <img
                src={imageUrl}
                alt="Preview barang"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="absolute top-3 right-3 rounded-full bg-slate-900/75 text-white p-1.5 hover:bg-slate-900"
                aria-label="Hapus foto"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-300 transition-colors py-8 px-4 cursor-pointer">
              {uploading ? (
                <Loader2 className="w-7 h-7 text-blue-600 animate-spin mb-2" />
              ) : (
                <UploadCloud className="w-7 h-7 text-blue-600 mb-2" />
              )}
              <span className="text-sm font-semibold text-slate-700">
                {uploading ? "Mengunggah foto..." : "Klik untuk unggah foto barang"}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                PNG, JPG, WEBP — Terhubung dengan Cloudinary
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100">
        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          Smart Matching akan otomatis mencari kecocokan setelah laporan dikirim.
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={submitting || uploading}
          className="w-full sm:w-auto"
        >
          {submitting
            ? "Menyimpan & Mencocokkan..."
            : isLost
            ? "Kirim Laporan Kehilangan"
            : "Kirim Laporan Penemuan"}
        </Button>
      </div>
    </form>
  );
}

