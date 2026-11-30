"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

const query = "(prefers-reduced-motion: reduce)";
const snapshot = () => matchMedia(query).matches;
const serverSnapshot = () => true;

function subscribe(update: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const MotionContext = createContext(true);

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const still = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  useEffect(() => {
    document.documentElement.dataset.motion = still ? "still" : "moving";
  }, [still]);

  return <MotionContext.Provider value={still}>{children}</MotionContext.Provider>;
}

export function useMotionPreference() {
  return { still: useContext(MotionContext) };
}
