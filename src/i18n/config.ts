export type TextDirection = "ltr" | "rtl";

export interface LocaleDefinition {
  code: string;
  label: string;
  nativeLabel: string;
  dir: TextDirection;
}

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export const SUPPORTED_LOCALES = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    dir: "ltr",
  },
  {
    code: "ar",
    label: "Arabic",
    nativeLabel: "العربية",
    dir: "rtl",
  },
] as const satisfies readonly LocaleDefinition[];

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]["code"];

export const DEFAULT_LOCALE: SupportedLocale = "en";

const LOCALE_MAP = new Map<string, LocaleDefinition>(
  SUPPORTED_LOCALES.map((item) => [item.code, item]),
);

export function isSupportedLocale(value: string | undefined): value is SupportedLocale {
  return Boolean(value && LOCALE_MAP.has(value));
}

export function resolveLocale(value: string | undefined): SupportedLocale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}

export function getLocaleDefinition(locale: string | undefined): LocaleDefinition {
  const resolved = resolveLocale(locale);
  return LOCALE_MAP.get(resolved) ?? SUPPORTED_LOCALES[0];
}
