import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  name: z.string().min(2, "Nama lengkap minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  nimNip: z.string().min(5, "NIM/NIP minimal 5 karakter"),
  faculty: z.string().min(2, "Fakultas wajib dipilih"),
  studyProgram: z.string().min(2, "Program studi wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const nimNip = parsed.data.nimNip.trim();

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { nimNip }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Email kampus atau NIM/NIP sudah terdaftar" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        nimNip,
        faculty: parsed.data.faculty,
        studyProgram: parsed.data.studyProgram.trim(),
        phone: parsed.data.phone?.trim() || null,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        nimNip: true,
        faculty: true,
        studyProgram: true,
        role: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun. Periksa koneksi database." },
      { status: 500 }
    );
  }
}

