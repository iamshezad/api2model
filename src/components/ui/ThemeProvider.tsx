"use client";

import { useEffect } from "react";
import { useThemeStore, resolveTheme } from "@/store/useThemeStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const appearance = useThemeStore((s) => s.appearance);

  useEffect(() => {
    const apply = () => {
      const resolved = resolveTheme(appearance);
      document.documentElement.setAttribute("data-theme", resolved);
      document.documentElement.style.colorScheme = resolved;
    };

    apply();

    if (appearance === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => apply();
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [appearance]);

  return <>{children}</>;
}
