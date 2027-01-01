"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export const ACADEMY_LOGO_UPDATED_EVENT = "academy:logo-updated";

export type BrandLogoMode = "custom" | "name-only";
type BrandLogoVariant = "sidebar" | "header" | "footer";

export interface AcademyLogoEventDetail {
  mode: BrandLogoMode;
  version?: string | number | null;
}

const VARIANT_DIMENSIONS: Record<
  BrandLogoVariant,
  { width: number; height: number; className: string }
> = {
  sidebar: { width: 148, height: 32, className: "h-8 w-auto max-w-[148px]" },
  header: {
    width: 180,
    height: 40,
    className: "h-10 w-auto max-w-[180px] sm:h-20",
  },
  footer: {
    width: 210,
    height: 48,
    className: "h-10 w-auto max-w-[210px] sm:h-12",
  },
};

export function BrandLogo({
  name,
  variant = "header",
  mode = "custom",
  version,
  fallbackSrc = "/images/logo.png",
  showName = false,
  preload = false,
}: {
  name: string;
  variant?: BrandLogoVariant;
  mode?: BrandLogoMode;
  version?: string | number | null;
  fallbackSrc?: string;
  showName?: boolean;
  preload?: boolean;
}) {
  const [stage, setStage] = useState<"custom" | "fallback" | "hidden">(
    "custom",
  );
  const [liveMode, setLiveMode] = useState<BrandLogoMode>(mode);
  const [liveVersion, setLiveVersion] = useState<string | number | null>(
    version ?? null,
  );

  useEffect(() => {
    setLiveMode(mode);
    setLiveVersion(version ?? null);
    setStage("custom");
  }, [mode, version]);

  useEffect(() => {
    function onLogoUpdated(event: Event) {
      const detail = (event as CustomEvent<AcademyLogoEventDetail>).detail;
      setLiveMode(detail?.mode ?? "custom");
      setLiveVersion(detail?.version ?? null);
      setStage("custom");
    }

    window.addEventListener(ACADEMY_LOGO_UPDATED_EVENT, onLogoUpdated);
    return () =>
      window.removeEventListener(ACADEMY_LOGO_UPDATED_EVENT, onLogoUpdated);
  }, []);

  if (liveMode === "name-only") {
    return (
      <span className="inline-flex min-w-0 items-center">
        <span className="truncate text-sm font-bold tracking-tight text-foreground">
          {name}
        </span>
      </span>
    );
  }

  const dims = VARIANT_DIMENSIONS[variant];
  const customSrc =
    liveVersion !== null && String(liveVersion).length > 0
      ? `/api/branding/logo?v=${encodeURIComponent(String(liveVersion))}`
      : "/api/branding/logo";

  const activeSrc =
    stage === "custom" ? customSrc : stage === "fallback" ? fallbackSrc : null;

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      {activeSrc ? (
        <Image
          key={activeSrc}
          src={activeSrc}
          alt={name}
          width={dims.width}
          height={dims.height}
          unoptimized
          preload={preload}
          onError={() =>
            setStage((prev) => (prev === "custom" ? "fallback" : "hidden"))
          }
          className={`${dims.className} rounded-full shrink-0 select-none object-contain object-left`}
        />
      ) : (
        <span className="truncate text-sm font-bold tracking-tight text-foreground">
          {name}
        </span>
      )}
      {showName ? (
        <span className="truncate text-sm font-bold tracking-tight text-foreground">
          {name}
        </span>
      ) : null}
    </span>
  );
}
