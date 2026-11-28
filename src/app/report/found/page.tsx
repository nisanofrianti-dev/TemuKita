import { redirect } from "next/navigation";
import { PackageCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ReportForm } from "@/components/items/ReportForm";

export default async function ReportFoundPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Laporkan Barang Ditemukan
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Bantu kembalikan barang sivitas kampus. Sistem akan mencari pemilik
              yang cocok secara otomatis.
            </p>
          </div>
        </div>
        <ReportForm mode="FOUND" />
      </div>
    </AppShell>
  );
}

