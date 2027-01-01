const SPLIT_PATTERN = /\s*(?:•|·|\||(?:\r?\n)+)\s*/;
const LEADING_BULLET_PATTERN = /^(?:[-*•·–—]|\d+[.)])\s+/;

export function parseLearningOutcomes(
  outcomes: string | null | undefined,
  maxItems?: number,
): string[] {
  if (!outcomes) return [];

  const items = outcomes
    .split(SPLIT_PATTERN)
    .map((item) => item.replace(LEADING_BULLET_PATTERN, "").trim())
    .filter(Boolean);

  return typeof maxItems === "number" ? items.slice(0, maxItems) : items;
}
