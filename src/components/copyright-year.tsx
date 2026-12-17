"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Europe/Istanbul" });
const readYear = () => formatter.format(new Date());

function subscribe(onChange: () => void) {
  window.addEventListener("pageshow", onChange);
  return () => window.removeEventListener("pageshow", onChange);
}

export function CopyrightYear({ initialYear }: { initialYear: string }) {
  // Use the prerendered year during hydration, then read the current year.
  return useSyncExternalStore(subscribe, readYear, () => initialYear);
}
