import { resolveLocale, type SupportedLocale } from "../config";
import { en, type Dictionary } from "./en";
import { ar } from "./ar";

const DICTIONARIES: Record<SupportedLocale, Dictionary> = {
  en,
  ar,
};

export function getDictionary(locale: string | undefined): Dictionary {
  return DICTIONARIES[resolveLocale(locale)];
}
