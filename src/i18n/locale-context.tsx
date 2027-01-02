"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  SUPPORTED_LOCALES,
  getLocaleDefinition,
  resolveLocale,
  type SupportedLocale,
  type TextDirection,
} from "./config";
import { getDictionary } from "./dictionaries";
import { setLocaleCookieAction } from "./locale-actions";
import type { Dictionary } from "./dictionaries/en";

interface LocaleContextValue {
  locale: SupportedLocale;
  dir: TextDirection;
  dictionary: Dictionary;
  locales: typeof SUPPORTED_LOCALES;
  isChanging: boolean;
  setLocale: (nextLocale: string) => void;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

function syncDocumentLocale(locale: SupportedLocale) {
  const def = getLocaleDefinition(locale);
  if (typeof document !== "undefined") {
    document.documentElement.lang = def.code;
    document.documentElement.dir = def.dir;
  }
}

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const resolvedInitial = resolveLocale(initialLocale);

  const [locale, setLocaleState] = React.useState<SupportedLocale>(resolvedInitial);
  const [prevInitialLocale, setPrevInitialLocale] =
    React.useState<SupportedLocale>(resolvedInitial);
  const [isPending, startTransition] = React.useTransition();

  if (resolvedInitial !== prevInitialLocale) {
    setPrevInitialLocale(resolvedInitial);
    setLocaleState(resolvedInitial);
  }

  React.useEffect(() => {
    syncDocumentLocale(locale);
  }, [locale]);

  const setLocale = React.useCallback(
    (nextLocale: string) => {
      const resolved = resolveLocale(nextLocale);
      setLocaleState(resolved);
      syncDocumentLocale(resolved);

      startTransition(async () => {
        await setLocaleCookieAction(resolved);
        router.refresh();
      });
    },
    [router],
  );

  const def = getLocaleDefinition(locale);
  const value = React.useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: def.dir,
      dictionary: getDictionary(locale),
      locales: SUPPORTED_LOCALES,
      isChanging: isPending,
      setLocale,
    }),
    [locale, def.dir, isPending, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}
