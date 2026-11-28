// Prisma seed script (JavaScript version)
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TemuKita database...');
  const passwordHash = await bcrypt.hash('TemuKita123!', 12);

  // Admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@kampus.ac.id' },
    update: {},
    create: {
      name: 'Admin Kemahasiswaan',
      email: 'admin@kampus.ac.id',
      passwordHash,
      nimNip: '198501012010121001',
      faculty: 'Staf / Unit Kerja Kampus',
      studyProgram: 'Direktorat Kemahasiswaan',
      role: 'ADMIN',
      phone: '081100001111',
    },
  });

  // Regular users
  const nisa = await prisma.user.upsert({
    where: { email: 'nisa.nofrianti@student.kampus.ac.id' },
    update: {},
    create: {
      name: 'Nisa Nofrianti',
      email: 'nisa.nofrianti@student.kampus.ac.id',
      passwordHash,
      nimNip: '2210511042',
      faculty: 'Fakultas Ilmu Komputer',
      studyProgram: 'Informatika',
      role: 'USER',
      phone: '081234567890',
    },
  });

  const raka = await prisma.user.upsert({
    where: { email: 'raka.pratama@student.kampus.ac.id' },
    update: {},
    create: {
      name: 'Raka Pratama',
      email: 'raka.pratama@student.kampus.ac.id',
      passwordHash,
      nimNip: '2210512088',
      faculty: 'Fakultas Teknik',
      studyProgram: 'Teknik Elektro',
      role: 'USER',
      phone: '082198765432',
    },
  });

  const alya = await prisma.user.upsert({
    where: { email: 'alya.putri@student.kampus.ac.id' },
    update: {},
    create: {
      name: 'Alya Putri Rahma',
      email: 'alya.putri@student.kampus.ac.id',
      passwordHash,
      nimNip: '2310411015',
      faculty: 'Fakultas Ekonomi & Bisnis',
      studyProgram: 'Manajemen',
      role: 'USER',
      phone: '085611223344',
    },
  });

  // Seed some item reports if the table is empty
  const existingItems = await prisma.itemReport.count();
  if (existingItems === 0) {
    await prisma.itemReport.create({
      data: {
        type: 'LOST',
        title: 'Charger MacBook Pro USB-C 67W Putih',
        category: 'Elektronik',
        color: 'Putih',
        location: 'Ruang Baca Lantai 2, Meja Pojok Jendela',
        campusArea: 'Perpustakaan Pusat',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 18),
        description: 'Adaptor charger MacBook USB-C warna putih dengan kabel braided dan stiker kecil biru di bagian ujung colokan.',
        imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80',
        contactInfo: '081234567890 (WA)',
        status: 'MATCHED',
        userId: nisa.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'FOUND',
        title: 'Adaptor Charger Laptop Apple USB-C Putih',
        category: 'Elektronik',
        color: 'Putih',
        location: 'Meja Belajar Lantai 2 dekat jendela',
        campusArea: 'Perpustakaan Pusat',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 12),
        description: 'Ditemukan charger Apple USB-C putih lengkap dengan kabelnya dan ada tanda stiker biru kecil. Dititipkan sementara di meja informasi.',
        imageUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80',
        additionalInfo: 'Bisa diambil setelah verifikasi ciri khusus.',
        status: 'MATCHED',
        userId: raka.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'LOST',
        title: 'Dompet Kulit Lipat Hitam + KTM',
        category: 'Dompet',
        color: 'Hitam',
        location: 'Area Meja Tengah Kantin',
        campusArea: 'Kantin Pusat',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 36),
        description: 'Dompet kulit warna hitam berisi KTM atas nama Alya Putri, kartu ATM, dan sejumlah uang tunai.',
        imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80',
        contactInfo: '085611223344',
        status: 'MATCHED',
        userId: alya.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'FOUND',
        title: 'Dompet Hitam Berisi Kartu Mahasiswa',
        category: 'Dompet',
        color: 'Hitam',
        location: 'Kursi dekat stan minuman Kantin Pusat',
        campusArea: 'Kantin Pusat',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 30),
        description: 'Dompet lipat hitam ditemukan tertinggal di kursi kantin berisi KTM Fakultas Ekonomi dan beberapa kartu.',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
        additionalInfo: 'Diamankan oleh petugas pos keamanan.',
        status: 'MATCHED',
        userId: admin.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'LOST',
        title: 'Tumbler Corkcicle Navy 500ml',
        category: 'Aksesori',
        color: 'Navy',
        location: 'Lab Komputer 302',
        campusArea: 'Fakultas Ilmu Komputer',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 48),
        description: 'Botol minum warna navy doff ukuran 500ml ada goresan halus di bagian bawah.',
        imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80',
        contactInfo: '081234567890',
        status: 'OPEN',
        userId: nisa.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'FOUND',
        title: 'Kunci Motor Honda Gantungan Biru',
        category: 'Kunci',
        color: 'Biru',
        location: 'Parkiran Motor Blok B',
        campusArea: 'Area Parkir Utama',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 5),
        description: 'Kunci motor Honda masih menempel di jok dengan gantungan karet logo kampus berwarna biru.',
        imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800&q=80',
        additionalInfo: 'Diserahkan ke pos satpam gerbang utama.',
        status: 'OPEN',
        userId: raka.id,
      },
    });
    await prisma.itemReport.create({
      data: {
        type: 'FOUND',
        title: 'Tas Ransel Navy Laptop 14 Inch',
        category: 'Tas',
        color: 'Navy',
        location: 'Selasar Masjid Kampus',
        campusArea: 'Masjid Kampus',
        dateOccurred: new Date(Date.now() - 1000 * 60 * 60 * 72),
        description: 'Tas ransel warna navy berisi buku catatan dan jas almamater.',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
        status: 'OPEN',
        userId: admin.id,
      },
    });
  }

  console.log('✅ Seed completed');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

