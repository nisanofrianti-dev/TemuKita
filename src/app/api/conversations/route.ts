import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createConvSchema = z.object({
  targetUserId: z.string().uuid(),
  itemReportId: z.string().uuid().optional().nullable(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ participantOneId: userId }, { participantTwoId: userId }],
      },
      include: {
        participantOne: {
          select: { id: true, name: true, faculty: true, studyProgram: true },
        },
        participantTwo: {
          select: { id: true, name: true, faculty: true, studyProgram: true },
        },
        itemReport: {
          select: { id: true, title: true, type: true, imageUrl: true, status: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        _count: {
          select: {
            messages: {
              where: {
                senderId: { not: userId },
                isRead: false,
              },
            },
          },
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error("GET /api/conversations error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar percakapan" },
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
    const parsed = createConvSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data percakapan tidak valid" },
        { status: 400 }
      );
    }

    const currentUserId = session.user.id;
    const { targetUserId, itemReportId } = parsed.data;

    if (currentUserId === targetUserId) {
      return NextResponse.json(
        { error: "Tidak dapat memulai chat dengan diri sendiri" },
        { status: 400 }
      );
    }

    // Sort participant IDs consistently to prevent duplicate conversations
    const [p1, p2] =
      currentUserId < targetUserId
        ? [currentUserId, targetUserId]
        : [targetUserId, currentUserId];

    const existing = await prisma.conversation.findFirst({
      where: {
        participantOneId: p1,
        participantTwoId: p2,
        itemReportId: itemReportId || null,
      },
    });

    if (existing) {
      return NextResponse.json({ conversation: existing });
    }

    const conversation = await prisma.conversation.create({
      data: {
        participantOneId: p1,
        participantTwoId: p2,
        itemReportId: itemReportId || null,
      },
    });

    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    console.error("POST /api/conversations error:", error);
    return NextResponse.json(
      { error: "Gagal membuat percakapan" },
      { status: 500 }
    );
  }
}

