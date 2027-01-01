"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/i18n/locale-context";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, locales, dictionary, isChanging, setLocale } = useLocale();

  return (
    <label
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:border-brand/50",
        className,
      )}
    >
      <Globe className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
      <span className="sr-only">{dictionary.language.label}</span>
      <select
        value={locale}
        disabled={isChanging}
        aria-label={dictionary.language.switchAria}
        onChange={(e) => setLocale(e.target.value)}
        className="cursor-pointer bg-transparent text-xs font-semibold text-foreground outline-none disabled:opacity-60"
      >
        {locales.map((item) => (
          <option
            key={item.code}
            value={item.code}
            className="bg-card text-foreground"
          >
            {item.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
