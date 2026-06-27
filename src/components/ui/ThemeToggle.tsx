"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useThemeStore, resolveTheme } from "@/store/useThemeStore";

export function ThemeToggle() {
  const appearance = useThemeStore((s) => s.appearance);
  const setAppearance = useThemeStore((s) => s.setAppearance);
  const [resolved, setResolved] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const update = () => setResolved(resolveTheme(appearance));
    update();

    if (appearance !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [appearance]);

  const sunActive = appearance === "light" || (appearance === "system" && resolved === "light");
  const moonActive = appearance === "dark" || (appearance === "system" && resolved === "dark");
  const followingSystem = appearance === "system";

  return (
    <div className="flex items-center rounded-full border border-app bg-app-panel p-0.5">
      <button
        type="button"
        title={followingSystem ? "Light (system)" : "Light"}
        aria-label={followingSystem ? "Light theme (following system)" : "Light theme"}
        aria-pressed={sunActive}
        onClick={() => setAppearance("light")}
        className={`rounded-full p-1.5 transition-all duration-200 ${
          sunActive
            ? followingSystem
              ? "bg-app-elevated text-app-primary shadow-sm ring-1 ring-[color:var(--app-border)]"
              : "bg-app-elevated text-app-primary shadow-sm"
            : "text-app-muted hover:text-app-secondary"
        }`}
      >
        <Sun className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title={followingSystem ? "Dark (system)" : "Dark"}
        aria-label={followingSystem ? "Dark theme (following system)" : "Dark theme"}
        aria-pressed={moonActive}
        onClick={() => setAppearance("dark")}
        className={`rounded-full p-1.5 transition-all duration-200 ${
          moonActive
            ? followingSystem
              ? "bg-app-elevated text-app-primary shadow-sm ring-1 ring-[color:var(--app-border)]"
              : "bg-app-elevated text-app-primary shadow-sm"
            : "text-app-muted hover:text-app-secondary"
        }`}
      >
        <Moon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
