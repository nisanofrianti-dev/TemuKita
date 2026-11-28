import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createClaimSchema = z.object({
  itemReportId: z.string().uuid(),
  matchId: z.string().uuid().optional().nullable(),
  proofDescription: z
    .string()
    .min(10, "Jelaskan ciri khusus/bukti kepemilikan minimal 10 karakter"),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const claims = await prisma.claim.findMany({
      where:
        session.user.role === "ADMIN"
          ? {}
          : {
              OR: [{ claimantId: userId }, { ownerId: userId }],
            },
      include: {
        itemReport: {
          select: {
            id: true,
            title: true,
            type: true,
            imageUrl: true,
            status: true,
            campusArea: true,
          },
        },
        claimant: {
          select: { id: true, name: true, nimNip: true, faculty: true },
        },
        owner: {
          select: { id: true, name: true, nimNip: true, faculty: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ claims });
  } catch (error) {
    console.error("GET /api/claims error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar klaim" },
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
    const parsed = createClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data klaim tidak valid" },
        { status: 400 }
      );
    }

    const item = await prisma.itemReport.findUnique({
      where: { id: parsed.data.itemReportId },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Laporan barang tidak ditemukan" },
        { status: 404 }
      );
    }

    if (item.userId === session.user.id) {
      return NextResponse.json(
        { error: "Anda tidak dapat mengklaim laporan milik sendiri" },
        { status: 400 }
      );
    }

    const existingPending = await prisma.claim.findFirst({
      where: {
        itemReportId: item.id,
        claimantId: session.user.id,
        status: { in: ["MENUNGGU", "DIPROSES", "DISETUJUI"] },
      },
    });

    if (existingPending) {
      return NextResponse.json(
        { error: "Anda sudah mengajukan klaim aktif untuk barang ini" },
        { status: 409 }
      );
    }

    const claim = await prisma.claim.create({
      data: {
        itemReportId: item.id,
        claimantId: session.user.id,
        ownerId: item.userId,
        matchId: parsed.data.matchId || null,
        proofDescription: parsed.data.proofDescription.trim(),
        status: "MENUNGGU",
      },
    });

    await prisma.notification.create({
      data: {
        userId: item.userId,
        type: "CLAIM_REQUEST",
        title: "Permintaan Klaim Barang Baru",
        message: `${session.user.name} mengajukan klaim untuk "${item.title}". Silakan tinjau bukti kepemilikan.`,
        link: `/items/${item.id}`,
      },
    });

    return NextResponse.json({ claim }, { status: 201 });
  } catch (error) {
    console.error("POST /api/claims error:", error);
    return NextResponse.json(
      { error: "Gagal mengajukan klaim barang" },
      { status: 500 }
    );
  }
}

