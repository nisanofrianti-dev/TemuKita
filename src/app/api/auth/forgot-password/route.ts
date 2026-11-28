import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const requestResetSchema = z.object({
  email: z.string().email(),
});

const confirmResetSchema = z.object({
  email: z.string().email(),
  token: z.string().min(6),
  newPassword: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.token && body.newPassword) {
      const parsed = confirmResetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Data reset password tidak valid" },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email.toLowerCase().trim() },
      });

      if (
        !user ||
        user.resetToken !== parsed.data.token ||
        !user.resetTokenExpires ||
        user.resetTokenExpires < new Date()
      ) {
        return NextResponse.json(
          { error: "Kode reset tidak valid atau sudah kedaluwarsa" },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetToken: null,
          resetTokenExpires: null,
        },
      });

      return NextResponse.json({
        message: "Password berhasil diperbarui. Silakan masuk kembali.",
      });
    }

    const parsed = requestResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email kampus tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({
        message:
          "Jika email terdaftar, kode verifikasi reset password telah dibuat.",
      });
    }

    const token = crypto.randomInt(100000, 999999).toString();
    const expires = new Date(Date.now() + 1000 * 60 * 15); // 15 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpires: expires,
      },
    });

    return NextResponse.json({
      message:
        "Kode verifikasi reset password telah dibuat (berlaku 15 menit).",
      // Returned in development/demo mode so users can test without SMTP
      demoResetToken:
        process.env.NODE_ENV !== "production" ? token : undefined,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses permintaan reset" },
      { status: 500 }
    );
  }
}

