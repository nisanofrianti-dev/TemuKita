export const ITEM_CATEGORIES = [
  "Elektronik",
  "Aksesori",
  "Dokumen",
  "Alat Tulis",
  "Pakaian",
  "Tas",
  "Dompet",
  "Kunci",
  "Lainnya",
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const CAMPUS_AREAS = [
  "Perpustakaan Pusat",
  "Gedung Rektorat",
  "Fakultas Teknik",
  "Fakultas Ekonomi & Bisnis",
  "Fakultas Ilmu Komputer",
  "Fakultas Hukum",
  "Fakultas Kedokteran",
  "Kantin Pusat",
  "Masjid Kampus",
  "Auditorium / Student Center",
  "Area Parkir Utama",
  "Halte / Taman Kampus",
] as const;

export const ITEM_COLORS = [
  { name: "Hitam", hex: "#0F172A" },
  { name: "Putih", hex: "#F8FAFC" },
  { name: "Biru", hex: "#2563EB" },
  { name: "Navy", hex: "#1E3A8A" },
  { name: "Abu-abu", hex: "#64748B" },
  { name: "Merah", hex: "#DC2626" },
  { name: "Hijau", hex: "#16A34A" },
  { name: "Kuning", hex: "#EAB308" },
  { name: "Cokelat", hex: "#92400E" },
  { name: "Silver / Metalik", hex: "#94A3B8" },
  { name: "Lainnya", hex: "#CBD5E1" },
] as const;

export const FACULTIES = [
  "Fakultas Ilmu Komputer",
  "Fakultas Teknik",
  "Fakultas Ekonomi & Bisnis",
  "Fakultas Hukum",
  "Fakultas Kedokteran",
  "Fakultas Ilmu Sosial & Politik",
  "Fakultas MIPA",
  "Staf / Unit Kerja Kampus",
] as const;

export const ITEM_STATUS_LABELS: Record<
  string,
  { label: string; colorClass: string }
> = {
  OPEN: {
    label: "Aktif",
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  MATCHED: {
    label: "Terindikasi Cocok",
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  CLAIMED: {
    label: "Dalam Klaim",
    colorClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  RETURNED: {
    label: "Dikembalikan",
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  ARCHIVED: {
    label: "Diarsipkan",
    colorClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const CLAIM_STATUS_LABELS: Record<
  string,
  { label: string; colorClass: string }
> = {
  MENUNGGU: {
    label: "Menunggu",
    colorClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  DIPROSES: {
    label: "Diproses",
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  DISETUJUI: {
    label: "Disetujui",
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  DITOLAK: {
    label: "Ditolak",
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  SELESAI: {
    label: "Selesai",
    colorClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
};

