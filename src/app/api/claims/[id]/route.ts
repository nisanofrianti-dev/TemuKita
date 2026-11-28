import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const updateClaimSchema = z.object({
  status: z.enum(["MENUNGGU", "DIPROSES", "DISETUJUI", "DITOLAK", "SELESAI"]),
  verificationNote: z.string().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.claim.findUnique({
      where: { id },
      include: { itemReport: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Klaim tidak ditemukan" },
        { status: 404 }
      );
    }

    const isOwner = existing.ownerId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status klaim tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.claim.update({
      where: { id },
      data: {
        status: parsed.data.status,
        verificationNote: parsed.data.verificationNote ?? existing.verificationNote,
      },
    });

    if (parsed.data.status === "DISETUJUI") {
      await prisma.itemReport.update({
        where: { id: existing.itemReportId },
        data: { status: "CLAIMED" },
      });
    } else if (parsed.data.status === "SELESAI") {
      await prisma.itemReport.update({
        where: { id: existing.itemReportId },
        data: { status: "RETURNED" },
      });
    }

    await prisma.notification.create({
      data: {
        userId: existing.claimantId,
        type: "CLAIM_UPDATE",
        title: `Status Klaim: ${parsed.data.status}`,
        message: `Klaim Anda untuk "${existing.itemReport.title}" kini berstatus ${parsed.data.status}.`,
        link: `/items/${existing.itemReportId}`,
      },
    });

    return NextResponse.json({ claim: updated });
  } catch (error) {
    console.error("PATCH /api/claims/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status klaim" },
      { status: 500 }
    );
  }
}

