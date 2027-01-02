"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

function getClientYear() {
  return new Date().getFullYear();
}

function getServerYear() {
  return null;
}

export function CurrentYear() {
  const year = useSyncExternalStore(
    emptySubscribe,
    getClientYear,
    getServerYear,
  );

  return <>{year ?? ""}</>;
}
