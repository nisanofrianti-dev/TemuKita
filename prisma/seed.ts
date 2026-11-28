import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateMatchScore } from "../src/lib/matching";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding TemuKita database...");

  const passwordHash = await bcrypt.hash("TemuKita123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@kampus.ac.id" },
    update: {},
    create: {
      name: "Admin Kemahasiswaan",
      email: "admin@kampus.ac.id",
      passwordHash,
      nimNip: "198501012010121001",
      faculty: "Staf / Unit Kerja Kampus",
      studyProgram: "Direktorat Kemahasiswaan",
      role: "ADMIN",
      phone: "081100001111",
    },
  });

  const nisa = await prisma.user.upsert({
    where: { email: "nisa.nofrianti@student.kampus.ac.id" },
    update: {},
    create: {
      name: "Nisa Nofrianti",
      email: "nisa.nofrianti@student.kampus.ac.id",
      passwordHash,
      nimNip: "2210511042",
      faculty: "Fakultas Ilmu Komputer",
      studyProgram: "Informatika",
      role: "USER",
      phone: "081234567890",
    },
  });

  const raka = await prisma.user.upsert({
    where: { email: "raka.pratama@student.kampus.ac.id" },
    update: {},
    create: {
      name: "Raka Pratama",
      email: "raka.pratama@student.kampus.ac.id",
      passwordHash,
      nimNip: "2210512088",
      faculty: "Fakultas Teknik",
      studyProgram: "Teknik Elektro",
      role: "USER",
      phone: "082198765432",
    },
  });

  const alya = await prisma.user.upsert({
    where: { email: "alya.putri@student.kampus.ac.id" },
    update: {},
    create: {
      name: "Alya Putri Rahma",
      email: "alya.putri@student.kampus.ac.id",
      passwordHash,
      nimNip: "2310411015",
      faculty: "Fakultas Ekonomi & Bisnis",
      studyProgram: "Manajemen",
      role: "USER",
      phone: "085611223344",
    },
  });

  const existingItems = await prisma.itemReport.count();
  if (existingItems === 0) {
    const lostMacbook = await prisma.itemReport.create({
      data: {
        type: "LOST",
        title: "Charger MacBook Pro USB-C 67W Putih",
        category: "Elektronik",
        color: "Putih",
        location: "Ruang Baca Lantai 2, Meja Pojok Jendela",
        campusArea: "Perpustakaan Pusat",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 18),
        description:
          "Adaptor charger MacBook USB-C warna putih dengan kabel braided dan stiker kecil biru di bagian ujung colokan.",
        imageUrl:
          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80",
        contactInfo: "081234567890 (WA)",
        status: "MATCHED",
        userId: nisa.id,
      },
    });

    const foundMacbook = await prisma.itemReport.create({
      data: {
        type: "FOUND",
        title: "Adaptor Charger Laptop Apple USB-C Putih",
        category: "Elektronik",
        color: "Putih",
        location: "Meja Belajar Lantai 2 dekat jendela",
        campusArea: "Perpustakaan Pusat",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 12),
        description:
          "Ditemukan charger Apple USB-C putih lengkap dengan kabelnya dan ada tanda stiker biru kecil. Dititipkan sementara di meja informasi.",
        imageUrl:
          "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80",
        additionalInfo: "Bisa diambil setelah verifikasi ciri khusus.",
        status: "MATCHED",
        userId: raka.id,
      },
    });

    const lostWallet = await prisma.itemReport.create({
      data: {
        type: "LOST",
        title: "Dompet Kulit Lipat Hitam + KTM",
        category: "Dompet",
        color: "Hitam",
        location: "Area Meja Tengah Kantin",
        campusArea: "Kantin Pusat",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 36),
        description:
          "Dompet kulit warna hitam berisi KTM atas nama Alya Putri, kartu ATM, dan sejumlah uang tunai.",
        imageUrl:
          "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80",
        contactInfo: "085611223344",
        status: "MATCHED",
        userId: alya.id,
      },
    });

    const foundWallet = await prisma.itemReport.create({
      data: {
        type: "FOUND",
        title: "Dompet Hitam Berisi Kartu Mahasiswa",
        category: "Dompet",
        color: "Hitam",
        location: "Kursi dekat stan minuman Kantin Pusat",
        campusArea: "Kantin Pusat",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 30),
        description:
          "Dompet lipat hitam ditemukan tertinggal di kursi kantin berisi KTM Fakultas Ekonomi dan beberapa kartu.",
        imageUrl:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
        additionalInfo: "Diamankan oleh petugas pos keamanan.",
        status: "MATCHED",
        userId: admin.id,
      },
    });

    const lostTumbler = await prisma.itemReport.create({
      data: {
        type: "LOST",
        title: "Tumbler Corkcicle Navy 500ml",
        category: "Aksesori",
        color: "Navy",
        location: "Lab Komputer 302",
        campusArea: "Fakultas Ilmu Komputer",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 48),
        description:
          "Botol minum warna navy doff ukuran 500ml ada goresan halus di bagian bawah.",
        imageUrl:
          "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80",
        contactInfo: "081234567890",
        status: "OPEN",
        userId: nisa.id,
      },
    });

    const foundKeys = await prisma.itemReport.create({
      data: {
        type: "FOUND",
        title: "Kunci Motor Honda Gantungan Biru",
        category: "Kunci",
        color: "Biru",
        location: "Parkiran Motor Blok B",
        campusArea: "Area Parkir Utama",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 5),
        description:
          "Kunci motor Honda masih menempel di jok dengan gantungan karet logo kampus berwarna biru.",
        imageUrl:
          "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800&q=80",
        additionalInfo: "Diserahkan ke pos satpam gerbang utama.",
        status: "OPEN",
        userId: raka.id,
      },
    });

    const returnedBag = await prisma.itemReport.create({
      data: {
        type: "FOUND",
        title: "Tas Ransel Navy Laptop 14 Inch",
        category: "Tas",
        color: "Navy",
        location: "Selasar Masjid Kampus",
        campusArea: "Masjid Kampus",
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 72),
        description:
          "Tas ransel warna navy berisi buku catatan dan jas almamater.",
        imageUrl:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
        status: "RETURNED",
        userId: raka.id,
      },
    });

    // Compute real smart matches
    const pairs = [
      [lostMacbook, foundMacbook],
      [lostWallet, foundWallet],
      [lostTumbler, returnedBag],
    ];

    for (const [lost, found] of pairs) {
      const result = calculateMatchScore(lost, found);
      await prisma.match.create({
        data: {
          lostItemId: lost.id,
          foundItemId: found.id,
          score: result.score,
          categoryScore: result.categoryScore,
          locationScore: result.locationScore,
          colorScore: result.colorScore,
          descriptionScore: result.descriptionScore,
          classification: result.classification,
          reasons: result.reasons,
        },
      });
    }

    // Create sample conversation & messages
    const conv = await prisma.conversation.create({
      data: {
        participantOneId: nisa.id,
        participantTwoId: raka.id,
        itemReportId: foundMacbook.id,
      },
    });

    await prisma.message.createMany({
      data: [
        {
          conversationId: conv.id,
          senderId: nisa.id,
          content:
            "Halo Kak Raka, saya Nisa. Charger MacBook putih yang ditemukan di Perpustakaan Lantai 2 sepertinya milik saya.",
          isRead: true,
        },
        {
          conversationId: conv.id,
          senderId: raka.id,
          content:
            "Halo Nisa! Boleh sebutkan ciri stiker di ujung kabelnya? Saat ini barangnya saya titipkan di meja informasi lantai 1.",
          isRead: false,
        },
      ],
    });

    await prisma.notification.createMany({
      data: [
        {
          userId: nisa.id,
          type: "MATCH",
          title: "Smart Match 93% Ditemukan!",
          message:
            'Laporan "Charger MacBook Pro USB-C 67W Putih" sangat cocok dengan penemuan di Perpustakaan Pusat.',
          link: "/matches",
        },
        {
          userId: nisa.id,
          type: "MESSAGE",
          title: "Pesan Baru dari Raka Pratama",
          message:
            "Halo Nisa! Boleh sebutkan ciri stiker di ujung kabelnya?...",
          link: "/messages",
        },
        {
          userId: alya.id,
          type: "MATCH",
          title: "Smart Match 95% Ditemukan!",
          message:
            'Dompet Kulit Lipat Hitam Anda terdeteksi cocok dengan laporan penemuan di Kantin Pusat.',
          link: "/matches",
        },
      ],
    });

    // Keep unused variable reference clean
    void foundKeys;
  }

  console.log("TemuKita seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

