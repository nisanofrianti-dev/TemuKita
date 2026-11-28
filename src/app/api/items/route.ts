import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { runSmartMatchingForReport } from "@/lib/matching";
import { Prisma } from "@prisma/client";

const createItemSchema = z.object({
  type: z.enum(["LOST", "FOUND"]),
  title: z.string().min(3, "Nama barang minimal 3 karakter"),
  category: z.string().min(2, "Kategori wajib dipilih"),
  color: z.string().min(2, "Warna wajib dipilih"),
  location: z.string().min(3, "Lokasi spesifik wajib diisi"),
  campusArea: z.string().min(2, "Area kampus wajib dipilih"),
  dateOccurred: z.string().min(1, "Tanggal wajib diisi"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  imageUrl: z.string().optional().nullable(),
  contactInfo: z.string().optional().nullable(),
  additionalInfo: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const type = searchParams.get("type");
    const category = searchParams.get("category");
    const campusArea = searchParams.get("campusArea");
    const color = searchParams.get("color");
    const status = searchParams.get("status");
    const dateFrom = searchParams.get("dateFrom");
    const sort = searchParams.get("sort") || "newest";
    const mine = searchParams.get("mine") === "true";

    const session = await auth();

    const where: Prisma.ItemReportWhereInput = {
      isModerated: true,
    };

    if (mine && session?.user) {
      where.userId = session.user.id;
      delete where.isModerated;
    }

    if (type === "LOST" || type === "FOUND") {
      where.type = type;
    }
    if (category && category !== "ALL") {
      where.category = category;
    }
    if (campusArea && campusArea !== "ALL") {
      where.campusArea = campusArea;
    }
    if (color && color !== "ALL") {
      where.color = color;
    }
    if (status && status !== "ALL") {
      where.status = status as Prisma.EnumItemStatusFilter;
    }
    if (dateFrom) {
      where.dateOccurred = { gte: new Date(dateFrom) };
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { campusArea: { contains: q, mode: "insensitive" } },
      ];
    }

    const items = await prisma.itemReport.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            faculty: true,
            studyProgram: true,
          },
        },
        _count: {
          select: {
            lostMatches: true,
            foundMatches: true,
            claims: true,
          },
        },
      },
      orderBy:
        sort === "oldest"
          ? { dateOccurred: "asc" }
          : { createdAt: "desc" },
      take: 60,
    });

    // If sorting by relevance when query exists, prioritize title match
    const sortedItems =
      sort === "relevance" && q
        ? [...items].sort((a, b) => {
            const aTitle = a.title.toLowerCase().includes(q.toLowerCase()) ? 1 : 0;
            const bTitle = b.title.toLowerCase().includes(q.toLowerCase()) ? 1 : 0;
            return bTitle - aTitle;
          })
        : items;

    return NextResponse.json({ items: sortedItems });
  } catch (error) {
    console.error("GET /api/items error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data laporan barang" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data laporan tidak valid" },
        { status: 400 }
      );
    }

    const item = await prisma.itemReport.create({
      data: {
        type: parsed.data.type,
        title: parsed.data.title.trim(),
        category: parsed.data.category,
        color: parsed.data.color,
        location: parsed.data.location.trim(),
        campusArea: parsed.data.campusArea,
        dateOccurred: new Date(parsed.data.dateOccurred),
        description: parsed.data.description.trim(),
        imageUrl: parsed.data.imageUrl || null,
        contactInfo: parsed.data.contactInfo?.trim() || null,
        additionalInfo: parsed.data.additionalInfo?.trim() || null,
        userId: session.user.id,
      },
    });

    // Run real Smart Matching engine automatically
    const matches = await runSmartMatchingForReport(item.id);

    return NextResponse.json(
      {
        item,
        matchesFound: matches.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/items error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan laporan barang" },
      { status: 500 }
    );
  }
}

