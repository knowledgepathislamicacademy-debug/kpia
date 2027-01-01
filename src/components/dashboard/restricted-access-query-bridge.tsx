"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function RestrictedAccessQueryBridge({ onRestrictedAccess }: { onRestrictedAccess: (area: string) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const access = searchParams.get("access");
  const areaParam = searchParams.get("area");

  useEffect(() => {
    if (access !== "approval-required") return;

    const area = areaParam?.slice(0, 80).trim() || "this section";
    const nextParams = new URLSearchParams(queryString);
    nextParams.delete("access");
    nextParams.delete("area");
    const query = nextParams.toString();

    onRestrictedAccess(area);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [access, areaParam, onRestrictedAccess, pathname, queryString, router]);

  return null;
}
