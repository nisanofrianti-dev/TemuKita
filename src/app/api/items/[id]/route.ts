import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await prisma.itemReport.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            nimNip: true,
            faculty: true,
            studyProgram: true,
          },
        },
        lostMatches: {
          include: {
            foundItem: {
              include: { user: { select: { id: true, name: true } } },
            },
          },
          orderBy: { score: "desc" },
        },
        foundMatches: {
          include: {
            lostItem: {
              include: { user: { select: { id: true, name: true } } },
            },
          },
          orderBy: { score: "desc" },
        },
        claims: {
          include: {
            claimant: {
              select: { id: true, name: true, nimNip: true, faculty: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Laporan barang tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error("GET /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail barang" },
      { status: 500 }
    );
  }
}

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
    const existing = await prisma.itemReport.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 }
      );
    }

    const isOwner = existing.userId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.itemReport.update({
      where: { id },
      data: {
        status: body.status ?? existing.status,
        isModerated:
          isAdmin && typeof body.isModerated === "boolean"
            ? body.isModerated
            : existing.isModerated,
      },
    });

    if (body.status && body.status !== existing.status) {
      await prisma.notification.create({
        data: {
          userId: existing.userId,
          type: "STATUS_CHANGE",
          title: "Perubahan Status Laporan",
          message: `Status laporan "${existing.title}" diperbarui menjadi ${body.status}.`,
          link: `/items/${existing.id}`,
        },
      });
    }

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui laporan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.itemReport.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (
      existing.userId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.itemReport.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus laporan" },
      { status: 500 }
    );
  }
}

