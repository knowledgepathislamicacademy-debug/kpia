"use client";

import { useEffect, useRef } from "react";
import { signOutAction } from "@/app/(auth)/actions";

const STORAGE_KEY = "kpia:last-activity";
const THROTTLE_MS = 30_000;

interface IdleSessionGuardProps {
  timeoutMinutes?: number;
  /** Pass a unique per-session key (e.g. userId + sessionVersion) so a new login always starts a fresh idle window. */
  sessionKey?: string;
}

export function IdleSessionGuard({
  timeoutMinutes = 60,
  sessionKey,
}: IdleSessionGuardProps) {
  const timeoutMs = timeoutMinutes * 60 * 1000;
  const lastWriteRef = useRef<number>(0);
  const signingOutRef = useRef<boolean>(false);

  useEffect(() => {
    signingOutRef.current = false;
    const now = Date.now();

    // Always seed a fresh timestamp when a new authenticated session mounts.
    window.localStorage.setItem(STORAGE_KEY, String(now));
    lastWriteRef.current = now;

    const triggerSignOut = () => {
      if (signingOutRef.current) return;
      signingOutRef.current = true;
      window.localStorage.removeItem(STORAGE_KEY);
      void signOutAction();
    };

    const recordActivity = () => {
      if (signingOutRef.current) return;
      const current = Date.now();
      if (current - lastWriteRef.current < THROTTLE_MS) return;
      lastWriteRef.current = current;
      window.localStorage.setItem(STORAGE_KEY, String(current));
    };

    const checkIdle = () => {
      if (signingOutRef.current) return;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const last = raw ? Number(raw) : 0;
      if (last > 0 && Date.now() - last >= timeoutMs) {
        triggerSignOut();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue === null) {
        // Another tab signed out due to inactivity.
        signingOutRef.current = true;
        window.location.replace("/login");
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
    window.addEventListener("storage", onStorage);

    const interval = window.setInterval(checkIdle, 60_000);

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, recordActivity),
      );
      document.removeEventListener("visibilitychange", checkIdle);
      window.removeEventListener("focus", checkIdle);
      window.removeEventListener("storage", onStorage);
      window.clearInterval(interval);
    };
  }, [timeoutMs, sessionKey]);

  return null;
}
