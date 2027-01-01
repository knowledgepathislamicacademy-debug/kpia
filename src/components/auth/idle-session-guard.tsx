"use client";

import { useEffect, useRef } from "react";
import { signOutAction } from "@/app/(auth)/actions";

const STORAGE_KEY = "kpia:last-activity";
const THROTTLE_MS = 30_000;

interface IdleSessionGuardProps {
  timeoutMinutes?: number;
}

export function IdleSessionGuard({
  timeoutMinutes = 60,
}: IdleSessionGuardProps) {
  const timeoutMs = timeoutMinutes * 60 * 1000;
  const lastWriteRef = useRef<number>(0);
  const signingOutRef = useRef<boolean>(false);

  useEffect(() => {
    const now = Date.now();
    const stored = Number(window.localStorage.getItem(STORAGE_KEY) ?? "0");
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEY, String(now));
      lastWriteRef.current = now;
    }

    const triggerSignOut = () => {
      if (signingOutRef.current) return;
      signingOutRef.current = true;
      window.localStorage.removeItem(STORAGE_KEY);
      void signOutAction();
    };

    const recordActivity = () => {
      const current = Date.now();
      if (current - lastWriteRef.current < THROTTLE_MS) return;
      lastWriteRef.current = current;
      window.localStorage.setItem(STORAGE_KEY, String(current));
    };

    const checkIdle = () => {
      const last = Number(window.localStorage.getItem(STORAGE_KEY) ?? "0");
      if (last > 0 && Date.now() - last >= timeoutMs) {
        triggerSignOut();
      }
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((event) =>
      window.addEventListener(event, recordActivity, { passive: true }),
    );
    document.addEventListener("visibilitychange", checkIdle);
    window.addEventListener("focus", checkIdle);

    const interval = window.setInterval(checkIdle, 60_000);
    checkIdle();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, recordActivity),
      );
      document.removeEventListener("visibilitychange", checkIdle);
      window.removeEventListener("focus", checkIdle);
      window.clearInterval(interval);
    };
  }, [timeoutMs]);

  return null;
}
