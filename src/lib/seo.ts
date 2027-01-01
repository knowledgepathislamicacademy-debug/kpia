import { ACADEMY_CONFIG } from "@/config/academy";

const FALLBACK_SITE_URL = "http://localhost:3000";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!raw) return FALLBACK_SITE_URL;

  const unquoted = raw.replace(/^['"]|['"]$/g, "").trim();
  if (!unquoted) return FALLBACK_SITE_URL;

  const withScheme = /^https?:\/\//i.test(unquoted)
    ? unquoted
    : `https://${unquoted}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return FALLBACK_SITE_URL;
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalized}`;
}

export const SITE_SEO = {
  name: ACADEMY_CONFIG.brand.fullName,
  shortName: ACADEMY_CONFIG.brand.shortName,
  description:
    "Live online Quran, Tajweed, Hifz, and Arabic education with guided milestones, voice practice feedback, and parent progress tracking.",
  locale: "en_NG",
} as const;
