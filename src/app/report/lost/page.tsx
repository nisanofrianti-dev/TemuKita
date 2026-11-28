import { redirect } from "next/navigation";
import { FileWarning } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ReportForm } from "@/components/items/ReportForm";

export default async function ReportLostPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <FileWarning className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Laporkan Barang Hilang
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Lengkapi ciri barang yang hilang agar sistem Smart Matching dapat
              mencocokkan dengan laporan penemuan di kampus.
            </p>
          </div>
        </div>
        <ReportForm mode="LOST" />
      </div>
    </AppShell>
  );
}

