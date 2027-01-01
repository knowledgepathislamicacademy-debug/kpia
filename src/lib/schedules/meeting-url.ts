export const DURATION_PRESETS = [
  { value: 30, label: "30 mins" },
  { value: 45, label: "45 mins" },
  { value: 60, label: "1 hr" },
  { value: 90, label: "1 hr 30 mins" },
  { value: 120, label: "2 hrs" },
  { value: 150, label: "2 hrs 30 mins" },
  { value: 180, label: "3 hrs" },
] as const;

export const DURATION_SUGGESTIONS = [
  "30m",
  "45m",
  "1hr",
  "1.5hr",
  "2hr",
  "2.5hr",
  "3hr",
] as const;

export const MAX_SCHEDULE_NOTE_LENGTH = 240;

export function normalizeMeetingUrl(
  raw: string | null | undefined,
): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Enter a valid https:// meeting URL.");
  }

  if (parsed.protocol !== "https:" || !parsed.hostname) {
    throw new Error("Meeting URLs must use https://.");
  }

  return parsed.toString();
}

export function formatTimezoneLabel(
  timezone: string | null | undefined,
): string {
  return (timezone ?? "").trim() || "Africa/Lagos";
}

export function parseDurationInput(
  raw: FormDataEntryValue | null,
): number | null {
  const input = String(raw ?? "").trim().toLowerCase();
  if (!input) return null;

  // Plain integer minutes (e.g. "90", "120")
  if (/^\d+$/.test(input)) {
    const mins = Number(input);
    if (mins < 15 || mins > 360) {
      throw new Error("Duration must be between 15 and 360 minutes.");
    }
    return mins;
  }

  // Decimal hours (e.g. "1.5hr", "2h", "3 hrs")
  const decimalHourMatch = input.match(/^(\d+(?:\.\d+)?)\s*(?:hr|hrs|h)$/);
  if (decimalHourMatch) {
    const mins = Math.round(Number(decimalHourMatch[1]) * 60);
    if (mins < 15 || mins > 360) {
      throw new Error("Duration must be between 15 mins and 6 hrs.");
    }
    return mins;
  }

  // Combined hours & minutes (e.g. "1h 30m", "2hr 15mins")
  const comboMatch = input.match(
    /^(\d+)\s*(?:hr|hrs|h)\s*(\d+)\s*(?:min|mins|m)$/,
  );
  if (comboMatch) {
    const mins = Number(comboMatch[1]) * 60 + Number(comboMatch[2]);
    if (mins < 15 || mins > 360) {
      throw new Error("Duration must be between 15 mins and 6 hrs.");
    }
    return mins;
  }

  // Minutes suffix (e.g. "45m", "90 mins")
  const minMatch = input.match(/^(\d+)\s*(?:min|mins|m)$/);
  if (minMatch) {
    const mins = Number(minMatch[1]);
    if (mins < 15 || mins > 360) {
      throw new Error("Duration must be between 15 and 360 minutes.");
    }
    return mins;
  }

  throw new Error("Use formats like 2hr, 1.5hr, 1h 30m, or 90m.");
}

export function formatDurationLabel(
  minutes: number | null | undefined,
): string | null {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} mins`;
  if (mins === 0) return hrs === 1 ? "1 hr" : `${hrs} hrs`;
  return `${hrs} hr ${mins} mins`;
}


export const SCHEDULE_DAYS = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
] as const;

export type ScheduleDayCode = (typeof SCHEDULE_DAYS)[number];

export function parseHhMmToMinutes(raw: string): number {
  const match = raw.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) {
    throw new Error("Enter time in 24-hour HH:mm format (e.g. 17:00).");
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatMinutesToHhMm(minutes: number): string {
  const safe = Math.max(0, Math.min(23 * 60 + 59, minutes));
  const h = String(Math.floor(safe / 60)).padStart(2, "0");
  const m = String(safe % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function formatMinutesToWatLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix} WAT`;
}

export function rangesOverlap(
  aStart: number,
  aDuration: number,
  bStart: number,
  bDuration: number,
): boolean {
  const aEnd = aStart + aDuration;
  const bEnd = bStart + bDuration;
  return aStart < bEnd && bStart < aEnd;
}

