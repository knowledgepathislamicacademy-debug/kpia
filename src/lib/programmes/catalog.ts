import "server-only";

import { prisma } from "@/lib/prisma";
import { ACADEMY_CONFIG } from "@/config/academy";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

export interface PublicProgrammeRecord {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string | null;
  category: string;
  summary: string | null;
  outcomes: string | null;
  eligibility: string | null;
  scheduleSummary: string | null;
  feeMinor: number | null;
  currency: string;
  capacity: number | null;
  isSeasonal: boolean;
  isActive: boolean;
  sortOrder: number;
}

function getFallbackProgrammes(): PublicProgrammeRecord[] {
  return [
    ...ACADEMY_CONFIG.seasonalProgrammes.map((item, idx) => ({
      id: item.id,
      slug: item.id,
      title: item.title,
      arabicTitle: item.arabicTitle,
      category: item.badge,
      summary: item.shortDescription,
      outcomes: item.highlights.join(" • "),
      eligibility: item.audience,
      scheduleSummary: ACADEMY_CONFIG.contact.scheduleSummary,
      feeMinor: null,
      currency: "NGN",
      capacity: null,
      isSeasonal: true,
      isActive: true,
      sortOrder: idx + 1,
    })),
    ...ACADEMY_CONFIG.courses.map((course) => ({
      id: course.id,
      slug: course.id,
      title: course.title,
      arabicTitle: course.arabicTitle,
      category: course.category,
      summary: course.shortDescription,
      outcomes: course.highlights.join(" • "),
      eligibility: course.level,
      scheduleSummary: ACADEMY_CONFIG.contact.scheduleSummary,
      feeMinor: null,
      currency: "NGN",
      capacity: null,
      isSeasonal: false,
      isActive: true,
      sortOrder: course.order + 10,
    })),
  ];
}

export async function seedDefaultProgrammes(): Promise<number> {
  if (!isApprovedAuthDatabaseConfigured()) return 0;

  const initialItems = [
    ...ACADEMY_CONFIG.seasonalProgrammes.map((item, idx) => ({
      slug: item.id,
      title: item.title,
      arabicTitle: item.arabicTitle,
      category: item.badge,
      summary: item.shortDescription,
      outcomes: item.highlights.join(" • "),
      eligibility: item.audience,
      scheduleSummary: ACADEMY_CONFIG.contact.scheduleSummary,
      isSeasonal: true,
      isActive: true,
      sortOrder: idx + 1,
    })),
    ...ACADEMY_CONFIG.courses.map((course) => ({
      slug: course.id,
      title: course.title,
      arabicTitle: course.arabicTitle,
      category: course.category,
      summary: course.shortDescription,
      outcomes: course.highlights.join(" • "),
      eligibility: course.level,
      scheduleSummary: ACADEMY_CONFIG.contact.scheduleSummary,
      isSeasonal: false,
      isActive: true,
      sortOrder: course.order + 10,
    })),
  ];

  let createdOrExisting = 0;
  for (const item of initialItems) {
    await prisma.programme.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
    createdOrExisting += 1;
  }
  return createdOrExisting;
}

export async function getPublicProgrammes(): Promise<PublicProgrammeRecord[]> {
  if (!isApprovedAuthDatabaseConfigured()) {
    return getFallbackProgrammes();
  }

  const rows = await prisma.programme.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  if (rows.length === 0) {
    return getFallbackProgrammes();
  }

  return rows;
}