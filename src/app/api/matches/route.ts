import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { runSmartMatchingForReport } from "@/lib/matching";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const minScore = Number(searchParams.get("minScore") ?? 0);

    const where =
      session.user.role === "ADMIN"
        ? { score: { gte: minScore } }
        : {
            score: { gte: minScore },
            OR: [
              { lostItem: { userId: session.user.id } },
              { foundItem: { userId: session.user.id } },
            ],
          };

    const matches = await prisma.match.findMany({
      where,
      include: {
        lostItem: {
          include: {
            user: {
              select: { id: true, name: true, faculty: true, studyProgram: true },
            },
          },
        },
        foundItem: {
          include: {
            user: {
              select: { id: true, name: true, faculty: true, studyProgram: true },
            },
          },
        },
      },
      orderBy: { score: "desc" },
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("GET /api/matches error:", error);
    return NextResponse.json(
      { error: "Gagal memuat hasil Smart Matching" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userReports = await prisma.itemReport.findMany({
      where:
        session.user.role === "ADMIN"
          ? { status: { in: ["OPEN", "MATCHED"] } }
          : {
              userId: session.user.id,
              status: { in: ["OPEN", "MATCHED"] },
            },
      select: { id: true },
    });

    let totalProcessed = 0;
    for (const report of userReports) {
      const res = await runSmartMatchingForReport(report.id);
      totalProcessed += res.length;
    }

    return NextResponse.json({
      message: "Pencocokan ulang selesai",
      matchesProcessed: totalProcessed,
    });
  } catch (error) {
    console.error("POST /api/matches error:", error);
    return NextResponse.json(
      { error: "Gagal menjalankan ulang Smart Matching" },
      { status: 500 }
    );
  }
}

