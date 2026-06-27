"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Appearance = "light" | "dark" | "system";

interface ThemeState {
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      appearance: "system",
      setAppearance: (appearance) => set({ appearance }),
    }),
    { name: "api2model-theme" }
  )
);

export function resolveTheme(appearance: Appearance): "light" | "dark" {
  if (appearance === "system") {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "dark";
  }
  return appearance;
}
