import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      totalUsers,
      totalLost,
      totalFound,
      totalReturned,
      totalMatches,
      totalClaims,
      recentReports,
      categoryBreakdown,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.itemReport.count({ where: { type: "LOST" } }),
      prisma.itemReport.count({ where: { type: "FOUND" } }),
      prisma.itemReport.count({ where: { status: "RETURNED" } }),
      prisma.match.count(),
      prisma.claim.count(),
      prisma.itemReport.findMany({
        include: {
          user: { select: { id: true, name: true, email: true, nimNip: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.itemReport.groupBy({
        by: ["category"],
        _count: { _all: true },
        orderBy: { _count: { category: "desc" } },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalLost,
        totalFound,
        totalReturned,
        totalMatches,
        totalClaims,
      },
      recentReports,
      categoryBreakdown: categoryBreakdown.map((c) => ({
        category: c.category,
        count: c._count._all,
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Gagal memuat statistik admin" },
      { status: 500 }
    );
  }
}

