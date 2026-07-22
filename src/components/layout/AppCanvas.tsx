"use client";

import { useEffect, useRef, useState } from "react";
import { SourceConsole } from "@/components/input/SourceConsole";
import { BlueprintPanel } from "@/components/output/BlueprintPanel";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HistoryPanel } from "@/components/layout/HistoryPanel";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { AboutModal } from "@/components/shared/AboutModal";
import { useAppStore } from "@/store/useAppStore";
import { DEMO_QUERY, SAMPLE_JSON } from "@/lib/samplePayload";

export function AppCanvas() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const parseAndBuild = useAppStore((s) => s.parseAndBuild);
  const demoLoaded = useRef(false);

  useEffect(() => {
    if (demoLoaded.current) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    if (params.get(DEMO_QUERY) !== "1") return;

    const loadDemo = () => {
      if (demoLoaded.current) return;
      demoLoaded.current = true;
      parseAndBuild(SAMPLE_JSON);
      // Drop the query so a normal refresh keeps the user's session state.
      const url = new URL(window.location.href);
      url.searchParams.delete(DEMO_QUERY);
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    };

    if (useAppStore.persist.hasHydrated()) {
      loadDemo();
      return;
    }

    return useAppStore.persist.onFinishHydration(loadDemo);
  }, [parseAndBuild]);

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden bg-app text-app-primary">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-app px-5">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-app-muted transition-colors hover:bg-app-elevated hover:text-app-primary"
            >
              About
            </button>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <HistoryPanel />

          <aside className="flex w-[42%] min-w-[360px] flex-col border-r border-app">
            <SourceConsole />
          </aside>

          <main className="flex min-w-0 flex-1 flex-col">
            <BlueprintPanel />
          </main>
        </div>
      </div>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
