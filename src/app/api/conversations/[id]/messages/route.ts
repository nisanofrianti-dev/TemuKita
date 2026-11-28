import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const sendMessageSchema = z.object({
  content: z.string().min(1, "Pesan tidak boleh kosong").max(2000),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        participantOne: {
          select: { id: true, name: true, faculty: true, studyProgram: true },
        },
        participantTwo: {
          select: { id: true, name: true, faculty: true, studyProgram: true },
        },
        itemReport: {
          select: { id: true, title: true, type: true, status: true, imageUrl: true },
        },
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Percakapan tidak ditemukan" },
        { status: 404 }
      );
    }

    const isParticipant =
      conversation.participantOneId === session.user.id ||
      conversation.participantTwoId === session.user.id;

    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Mark incoming messages as read
    await prisma.message.updateMany({
      where: {
        conversationId: id,
        senderId: { not: session.user.id },
        isRead: false,
      },
      data: { isRead: true },
    });

    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      include: {
        sender: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ conversation, messages });
  } catch (error) {
    console.error("GET /api/conversations/[id]/messages error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pesan" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Percakapan tidak ditemukan" },
        { status: 404 }
      );
    }

    const isParticipant =
      conversation.participantOneId === session.user.id ||
      conversation.participantTwoId === session.user.id;

    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Pesan tidak valid" },
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: session.user.id,
        content: parsed.data.content.trim(),
      },
      include: {
        sender: { select: { id: true, name: true } },
      },
    });

    await prisma.conversation.update({
      where: { id },
      data: { lastMessageAt: new Date() },
    });

    const recipientId =
      conversation.participantOneId === session.user.id
        ? conversation.participantTwoId
        : conversation.participantOneId;

    await prisma.notification.create({
      data: {
        userId: recipientId,
        type: "MESSAGE",
        title: `Pesan Baru dari ${session.user.name}`,
        message: parsed.data.content.trim().slice(0, 90),
        link: `/messages?c=${id}`,
      },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("POST /api/conversations/[id]/messages error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan" },
      { status: 500 }
    );
  }
}

