"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Calendar, MapPin, Tag, Palette, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ITEM_STATUS_LABELS } from "@/lib/constants";
import { formatDateID } from "@/lib/utils";

export interface ItemCardData {
  id: string;
  type: "LOST" | "FOUND";
  title: string;
  category: string;
  color: string;
  location: string;
  campusArea: string;
  dateOccurred: string | Date;
  description: string;
  imageUrl?: string | null;
  status: string;
  user?: {
    id: string;
    name: string;
    faculty?: string;
  };
}

export function ItemCard({ item }: { item: ItemCardData }) {
  const statusInfo = ITEM_STATUS_LABELS[item.status] ?? ITEM_STATUS_LABELS.OPEN;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className="group rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-blue-950/5 hover:border-blue-200 transition-all flex flex-col"
    >
      <Link href={`/items/${item.id}`} className="relative block h-48 bg-slate-100 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 text-slate-400">
            <Tag className="w-8 h-8 mb-1 text-blue-300" />
            <span className="text-xs font-medium">Tidak ada foto</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
              item.type === "LOST"
                ? "bg-rose-600 text-white"
                : "bg-emerald-600 text-white"
            }`}
          >
            {item.type === "LOST" ? "Hilang" : "Ditemukan"}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <Badge className={`${statusInfo.colorClass} bg-white/95 backdrop-blur-xs`}>
            {statusInfo.label}
          </Badge>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <Link href={`/items/${item.id}`} className="group/title">
          <h3 className="text-base font-bold text-slate-900 group-hover/title:text-blue-600 transition-colors line-clamp-1">
            {item.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Tag className="w-3.5 h-3.5 text-blue-500" />
              {item.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-slate-400" />
              {item.color}
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate">
              {item.campusArea} — {item.location}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDateID(item.dateOccurred)}
            </span>
            <Link
              href={`/items/${item.id}`}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
            >
              Detail
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

