import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { LandingClient } from "@/components/landing/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();

  let stats = {
    connected: false,
    totalReports: 0,
    totalReturned: 0,
    totalMatches: 0,
    totalUsers: 0,
  };

  try {
    const [totalReports, totalReturned, totalMatches, totalUsers] =
      await Promise.all([
        prisma.itemReport.count(),
        prisma.itemReport.count({ where: { status: "RETURNED" } }),
        prisma.match.count({ where: { score: { gte: 50 } } }),
        prisma.user.count(),
      ]);
    stats = {
      connected: true,
      totalReports,
      totalReturned,
      totalMatches,
      totalUsers,
    };
  } catch {
    // Database not yet connected; LandingClient handles fallback gracefully
  }

  return (
    <LandingClient stats={stats} isAuthenticated={Boolean(session?.user)} />
  );
}
