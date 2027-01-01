export function sanitizeInternalHref(href: string | null | undefined): string {
  if (!href) return "/portal";
  const trimmed = href.trim();
  if (trimmed.startsWith("/portal/") && !trimmed.includes("//")) {
    return trimmed;
  }
  return "/portal";
}
