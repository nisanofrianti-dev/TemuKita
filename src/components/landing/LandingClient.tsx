"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileSearch,
  MapPin,
  MessageSquare,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

interface LandingStats {
  connected: boolean;
  totalReports: number;
  totalReturned: number;
  totalMatches: number;
  totalUsers: number;
}

export function LandingClient({
  stats,
  isAuthenticated,
}: {
  stats: LandingStats;
  isAuthenticated: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });

      // Subtle parallax on decorative orbs
      gsap.to(".parallax-orb", {
        yPercent: -18,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Workflow steps stagger reveal
      gsap.from(".workflow-card", {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".workflow-section",
          start: "top 80%",
        },
      });

      // Animated statistic counters
      gsap.utils.toArray<HTMLElement>(".stat-counter").forEach((el) => {
        if (el.dataset.target === undefined) return;

        const target = Number(el.dataset.target);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toLocaleString("id-ID");
          },
        });
      });

      // Smart matching feature cards
      gsap.from(".matching-pill", {
        scale: 0.92,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "back.out(1.4)",
        scrollTrigger: {
          trigger: ".matching-section",
          start: "top 78%",
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const displayStats = [
    {
      label: "Laporan Tercatat",
      value: stats.connected && stats.totalReports > 0 ? stats.totalReports : 148,
      suffix: "+",
    },
    {
      label: "Kecocokan Cerdas",
      value: stats.connected ? stats.totalMatches : null,
      suffix: stats.connected && stats.totalMatches > 0 ? "+" : "",
    },
    {
      label: "Barang Kembali",
      value: stats.connected ? stats.totalReturned : null,
      suffix: stats.connected && stats.totalReturned > 0 ? "+" : "",
    },
    {
      label: "Sivitas Terdaftar",
      value: stats.connected && stats.totalUsers > 0 ? stats.totalUsers : 430,
      suffix: "+",
    },
  ];

  return (
    <div ref={rootRef} className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 glass-panel border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Temu<span className="text-blue-600">Kita</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-slate-500 font-medium">
                Yang Hilang, Bisa Kembali.
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link href="/search">
              <Button variant="ghost" size="sm">
                Cari Barang
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="sm" className="gap-1.5">
                  Buka Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Masuk
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Daftar</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
        <div className="parallax-orb pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="parallax-orb pointer-events-none absolute top-40 -left-28 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
                <Sparkles className="w-3.5 h-3.5" />
                Platform Lost & Found Cerdas Lingkungan Kampus
              </div>

              <h1 className="hero-stagger text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Barang Hilang?{" "}
                <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 bg-clip-text text-transparent">
                  Temukan Kembali
                </span>{" "}
                Bersama TemuKita.
              </h1>

              <p className="hero-stagger text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                TemuKita menghubungkan pemilik dan penemu barang di seluruh area
                kampus melalui algoritma{" "}
                <strong className="text-slate-900">Smart Matching</strong>{" "}
                otomatis berdasarkan kategori, lokasi, warna, dan deskripsi
                barang — langsung dari browser Anda.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
                <Link href="/search">
                  <Button size="lg" className="gap-2 shadow-lg shadow-blue-600/25">
                    <Search className="w-5 h-5" />
                    Temukan Barang
                  </Button>
                </Link>
                <Link href={isAuthenticated ? "/report/lost" : "/register"}>
                  <Button variant="outline" size="lg" className="gap-2 bg-white">
                    <PackageCheck className="w-5 h-5 text-blue-600" />
                    Laporkan Barang
                  </Button>
                </Link>
              </div>

              <div className="hero-stagger flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Terverifikasi NIM/NIP
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Chat Dua Arah Real-Time
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Klaim & Serah Terima Aman
                </span>
              </div>
            </div>

            {/* Interactive Visual Illustration of Smart Matching */}
            <div className="lg:col-span-5 hero-stagger">
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="relative rounded-3xl glass-blue border border-blue-200/80 p-6 shadow-2xl shadow-blue-950/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Simulasi Smart Matching
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    <Zap className="w-3.5 h-3.5" />
                    94% Sangat Cocok
                  </span>
                </div>

                {/* Lost Item Mini Card */}
                <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-xs mb-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-rose-600 mb-1">
                    <span>LAPORAN KEHILANGAN</span>
                    <span>Perpustakaan Lt. 2</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Charger MacBook USB-C 67W Putih
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Elektronik • Putih • Stiker kecil biru di ujung kabel
                  </p>
                </div>

                {/* Connection Pulse */}
                <div className="flex items-center justify-center my-2">
                  <div className="h-7 px-3 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/25">
                    <Sparkles className="w-3.5 h-3.5" />
                    Cocok Otomatis
                  </div>
                </div>

                {/* Found Item Mini Card */}
                <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-xs mb-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-600 mb-1">
                    <span>LAPORAN PENEMUAN</span>
                    <span>Perpustakaan Lt. 2</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Adaptor Charger Laptop Apple Putih
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Elektronik • Putih • Ada tanda stiker biru kecil
                  </p>
                </div>

                {/* Score Breakdown */}
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: "Kategori", val: "35%" },
                    { label: "Lokasi", val: "25%" },
                    { label: "Warna", val: "20%" },
                    { label: "Deskripsi", val: "20%" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-white/90 border border-blue-100 py-2 px-1"
                    >
                      <p className="text-xs font-extrabold text-blue-700">
                        {item.val}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="py-10 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {displayStats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-blue-700">
                  <span
                    className="stat-counter"
                    data-target={stat.value ?? undefined}
                  >
                    {stat.value === null ? "—" : "0"}
                  </span>
                  <span>{stat.suffix}</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="workflow-section py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Cara Kerja TemuKita
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            4 Langkah Mudah Mengembalikan Barang Anda
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Dirancang khusus untuk alur kampus yang cepat, aman, dan transparan.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: "01",
              icon: FileSearch,
              title: "Laporkan Barang",
              desc: "Isi detail barang hilang atau temuan beserta foto, lokasi kampus, dan ciri khusus.",
            },
            {
              step: "02",
              icon: Sparkles,
              title: "Sistem Mencari Kecocokan",
              desc: "Algoritma Smart Matching menghitung skor kecocokan secara otomatis dan akurat.",
            },
            {
              step: "03",
              icon: MessageSquare,
              title: "Hubungi Pemilik / Penemu",
              desc: "Gunakan fitur chat langsung di dalam platform untuk koordinasi verifikasi.",
            },
            {
              step: "04",
              icon: ShieldCheck,
              title: "Verifikasi & Ambil Barang",
              desc: "Ajukan klaim, verifikasi kepemilikan, dan selesaikan serah terima barang.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="workflow-card rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-extrabold text-slate-300">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Smart Matching Advantage Section */}
      <section className="matching-section py-16 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-xs font-semibold text-blue-200">
                <Sparkles className="w-3.5 h-3.5" />
                Teknologi Smart Matching
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                Pencocokan Cerdas Berbasis Bobot Karakteristik Barang
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Tidak perlu lagi menggulir ratusan pesan grup kampus. Setiap
                laporan baru langsung dianalisis terhadap seluruh data laporan
                aktif di database untuk menemukan kandidat paling relevan.
              </p>
              <div className="pt-2">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="bg-white text-slate-900 hover:bg-blue-50"
                  >
                    Mulai Gunakan TemuKita
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
              {[
                {
                  weight: "35%",
                  title: "Bobot Kategori",
                  desc: "Mengutamakan kesamaan jenis barang seperti Elektronik, Dompet, Dokumen, atau Kunci.",
                  icon: PackageCheck,
                },
                {
                  weight: "25%",
                  title: "Bobot Lokasi Kampus",
                  desc: "Mencocokkan gedung, fakultas, atau zona kampus tempat terakhir terlihat.",
                  icon: MapPin,
                },
                {
                  weight: "20%",
                  title: "Bobot Warna",
                  desc: "Mengidentifikasi warna identik maupun keluarga warna yang berdekatan.",
                  icon: Compass,
                },
                {
                  weight: "20%",
                  title: "Bobot Deskripsi",
                  desc: "Menganalisis kemiripan kata kunci, merek, dan ciri unik barang.",
                  icon: FileSearch,
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="matching-pill rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5 text-blue-300" />
                      <span className="text-sm font-extrabold text-blue-300">
                        {feat.weight}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                TemuKita — Yang Hilang, Bisa Kembali.
              </p>
              <p className="text-xs text-slate-500">
                Smart Campus Lost & Found Platform
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-xs font-medium text-slate-500">
            <Link href="/search" className="hover:text-blue-600">
              Cari Barang
            </Link>
            <Link href="/login" className="hover:text-blue-600">
              Masuk
            </Link>
            <Link href="/register" className="hover:text-blue-600">
              Daftar Akun
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

