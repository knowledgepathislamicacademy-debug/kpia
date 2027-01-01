export function formatMinorAmount(
  amountMinor: number,
  currency = "NGN",
): string {
  const major = amountMinor / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: major % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(major);
}

export function majorToMinor(majorAmount: number): number {
  if (!Number.isFinite(majorAmount) || majorAmount <= 0) {
    throw new Error("Amount must be a positive number.");
  }
  return Math.round(majorAmount * 100);
}

export function minorToMajor(amountMinor: number): number {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("Minor amount must be a non-negative integer.");
  }
  return amountMinor / 100;
}

export function parseMajorInputToMinor(raw: string): number {
  const cleaned = raw.replaceAll(",", "").trim();
  const parsed = Number(cleaned);
  if (!cleaned || !Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("Enter a valid positive amount.");
  }
  return majorToMinor(parsed);
}
