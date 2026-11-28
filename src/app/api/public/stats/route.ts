import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalReports, totalReturned, totalMatches, totalUsers] =
      await Promise.all([
        prisma.itemReport.count(),
        prisma.itemReport.count({ where: { status: "RETURNED" } }),
        prisma.match.count({ where: { score: { gte: 50 } } }),
        prisma.user.count(),
      ]);

    return NextResponse.json({
      connected: true,
      totalReports,
      totalReturned,
      totalMatches,
      totalUsers,
    });
  } catch {
    return NextResponse.json({
      connected: false,
      totalReports: 0,
      totalReturned: 0,
      totalMatches: 0,
      totalUsers: 0,
    });
  }
}

