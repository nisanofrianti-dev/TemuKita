import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ unreadMessages: 0, unreadNotifications: 0 });
    }

    const userId = session.user.id;
    const [unreadNotifications, unreadMessages] = await Promise.all([
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
      prisma.message.count({
        where: {
          senderId: { not: userId },
          isRead: false,
          conversation: {
            OR: [{ participantOneId: userId }, { participantTwoId: userId }],
          },
        },
      }),
    ]);

    return NextResponse.json({ unreadMessages, unreadNotifications });
  } catch {
    return NextResponse.json({ unreadMessages: 0, unreadNotifications: 0 });
  }
}

