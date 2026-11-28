import { MatchClassification } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface MatchableItem {
  id: string;
  type: "LOST" | "FOUND";
  title: string;
  category: string;
  color: string;
  location: string;
  campusArea: string;
  description: string;
  userId: string;
}

const STOPWORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "dengan",
  "untuk",
  "pada",
  "atau",
  "ini",
  "itu",
  "ada",
  "adalah",
  "saya",
  "aku",
  "kami",
  "hilang",
  "ditemukan",
  "barang",
  "sekitar",
  "dekat",
  "warna",
  "milik",
  "terakhir",
  "terlihat",
  "mohon",
  "tolong",
  "jika",
  "bisa",
  "dalam",
  "sudah",
  "belum",
]);

const COLOR_FAMILIES: Record<string, string[]> = {
  gelap: ["hitam", "abu-abu", "navy", "cokelat"],
  biru: ["biru", "navy"],
  terang: ["putih", "silver / metalik", "kuning", "lainnya"],
  hangat: ["merah", "cokelat", "kuning"],
};

const RELATED_CATEGORIES: Record<string, string[]> = {
  Dompet: ["Aksesori", "Dokumen", "Tas"],
  Tas: ["Aksesori", "Pakaian"],
  Aksesori: ["Elektronik", "Dompet", "Kunci"],
  Elektronik: ["Aksesori"],
  Dokumen: ["Dompet", "Alat Tulis"],
  "Alat Tulis": ["Dokumen", "Tas"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
}

function computeCategoryScore(catA: string, catB: string): number {
  const a = catA.trim().toLowerCase();
  const b = catB.trim().toLowerCase();
  if (a === b) return 100;
  const related = RELATED_CATEGORIES[catA] ?? [];
  if (related.some((item) => item.toLowerCase() === b)) return 50;
  return 0;
}

function computeLocationScore(
  areaA: string,
  locA: string,
  areaB: string,
  locB: string
): number {
  const normAreaA = areaA.trim().toLowerCase();
  const normAreaB = areaB.trim().toLowerCase();
  const normLocA = locA.trim().toLowerCase();
  const normLocB = locB.trim().toLowerCase();

  if (normAreaA === normAreaB) {
    if (normLocA === normLocB) return 100;
    const tokensA = new Set(tokenize(normLocA));
    const tokensB = new Set(tokenize(normLocB));
    const overlap = [...tokensA].filter((t) => tokensB.has(t)).length;
    return overlap > 0 ? 95 : 85;
  }

  const combinedA = new Set(tokenize(`${normAreaA} ${normLocA}`));
  const combinedB = new Set(tokenize(`${normAreaB} ${normLocB}`));
  const shared = [...combinedA].filter((t) => combinedB.has(t));
  if (shared.length >= 2) return 70;
  if (shared.length === 1) return 50;

  return 15;
}

function computeColorScore(colorA: string, colorB: string): number {
  const a = colorA.trim().toLowerCase();
  const b = colorB.trim().toLowerCase();
  if (a === b) return 100;

  for (const family of Object.values(COLOR_FAMILIES)) {
    if (family.includes(a) && family.includes(b)) {
      return 65;
    }
  }
  return 0;
}

function computeDescriptionScore(
  titleA: string,
  descA: string,
  titleB: string,
  descB: string
): { score: number; matchedKeywords: string[] } {
  const tokensA = new Set(tokenize(`${titleA} ${descA}`));
  const tokensB = new Set(tokenize(`${titleB} ${descB}`));

  if (tokensA.size === 0 || tokensB.size === 0) {
    return { score: 0, matchedKeywords: [] };
  }

  const matchedKeywords = [...tokensA].filter((t) => tokensB.has(t));
  const unionSize = new Set([...tokensA, ...tokensB]).size;
  const jaccard = matchedKeywords.length / unionSize;

  // Boost score proportionally when meaningful keywords overlap
  const titleTokensA = new Set(tokenize(titleA));
  const titleTokensB = new Set(tokenize(titleB));
  const titleOverlap = [...titleTokensA].filter((t) => titleTokensB.has(t));

  const rawScore = Math.min(
    100,
    Math.round(jaccard * 140 + titleOverlap.length * 18)
  );

  return { score: rawScore, matchedKeywords };
}

export function classifyMatchScore(score: number): MatchClassification {
  if (score >= 85) return MatchClassification.SANGAT_COCOK;
  if (score >= 70) return MatchClassification.COCOK;
  if (score >= 50) return MatchClassification.KEMUNGKINAN_COCOK;
  return MatchClassification.TIDAK_DIREKOMENDASIKAN;
}

export function getClassificationLabel(classification: MatchClassification | string) {
  switch (classification) {
    case "SANGAT_COCOK":
      return {
        label: "Sangat Cocok",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "COCOK":
      return {
        label: "Cocok",
        badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      };
    case "KEMUNGKINAN_COCOK":
      return {
        label: "Kemungkinan Cocok",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    default:
      return {
        label: "Tidak Direkomendasikan",
        badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
      };
  }
}

export function calculateMatchScore(lost: MatchableItem, found: MatchableItem) {
  const categoryScore = computeCategoryScore(lost.category, found.category);
  const locationScore = computeLocationScore(
    lost.campusArea,
    lost.location,
    found.campusArea,
    found.location
  );
  const colorScore = computeColorScore(lost.color, found.color);
  const { score: descriptionScore, matchedKeywords } = computeDescriptionScore(
    lost.title,
    lost.description,
    found.title,
    found.description
  );

  // Rumus resmi TemuKita:
  // Match Score = (Kategori × 0.35) + (Lokasi × 0.25) + (Warna × 0.20) + (Deskripsi × 0.20)
  const totalScore = Number(
    (
      categoryScore * 0.35 +
      locationScore * 0.25 +
      colorScore * 0.2 +
      descriptionScore * 0.2
    ).toFixed(1)
  );

  const classification = classifyMatchScore(totalScore);
  const reasons: string[] = [];

  if (categoryScore === 100) {
    reasons.push(`Kategori identik (${lost.category})`);
  } else if (categoryScore >= 50) {
    reasons.push(`Kategori masih berkaitan (${lost.category} & ${found.category})`);
  }

  if (locationScore >= 85) {
    reasons.push(`Area kampus sama (${lost.campusArea})`);
  } else if (locationScore >= 50) {
    reasons.push("Lokasi masih berada di zona kampus berdekatan");
  }

  if (colorScore === 100) {
    reasons.push(`Warna barang sama (${lost.color})`);
  } else if (colorScore >= 60) {
    reasons.push(`Nuansa warna serupa (${lost.color} / ${found.color})`);
  }

  if (matchedKeywords.length > 0) {
    reasons.push(
      `Kemiripan kata kunci: ${matchedKeywords.slice(0, 4).join(", ")}`
    );
  }

  if (reasons.length === 0) {
    reasons.push("Kemiripan parsial berdasarkan metadata laporan");
  }

  return {
    score: totalScore,
    categoryScore,
    locationScore,
    colorScore,
    descriptionScore,
    classification,
    reasons,
  };
}

export async function runSmartMatchingForReport(reportId: string) {
  const source = await prisma.itemReport.findUnique({
    where: { id: reportId },
  });

  if (!source || source.status === "RETURNED" || source.status === "ARCHIVED") {
    return [];
  }

  const targetType = source.type === "LOST" ? "FOUND" : "LOST";
  const candidates = await prisma.itemReport.findMany({
    where: {
      type: targetType,
      status: { in: ["OPEN", "MATCHED"] },
      isModerated: true,
      userId: { not: source.userId },
    },
  });

  const createdOrUpdatedMatches = [];

  for (const candidate of candidates) {
    const lost = source.type === "LOST" ? source : candidate;
    const found = source.type === "FOUND" ? source : candidate;

    const result = calculateMatchScore(lost, found);

    if (result.score >= 40) {
      const match = await prisma.match.upsert({
        where: {
          lostItemId_foundItemId: {
            lostItemId: lost.id,
            foundItemId: found.id,
          },
        },
        update: {
          score: result.score,
          categoryScore: result.categoryScore,
          locationScore: result.locationScore,
          colorScore: result.colorScore,
          descriptionScore: result.descriptionScore,
          classification: result.classification,
          reasons: result.reasons,
        },
        create: {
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

      createdOrUpdatedMatches.push(match);

      if (result.score >= 50) {
        await prisma.itemReport.updateMany({
          where: { id: { in: [lost.id, found.id] }, status: "OPEN" },
          data: { status: "MATCHED" },
        });

        await prisma.notification.createMany({
          data: [
            {
              userId: lost.userId,
              type: "MATCH",
              title: "Kecocokan Barang Ditemukan!",
              message: `Sistem menemukan ${Math.round(result.score)}% kecocokan untuk "${lost.title}" dengan laporan "${found.title}".`,
              link: "/matches",
            },
            {
              userId: found.userId,
              type: "MATCH",
              title: "Potensi Pemilik Barang Ditemukan!",
              message: `Laporan penemuan "${found.title}" cocok ${Math.round(result.score)}% dengan laporan kehilangan "${lost.title}".`,
              link: "/matches",
            },
          ],
        });
      }
    }
  }

  return createdOrUpdatedMatches;
}

