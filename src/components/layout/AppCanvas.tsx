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

const GITHUB_URL = "https://github.com/iamshezad/api2model";

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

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
          <div className="flex items-center gap-1.5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub"
              title="GitHub"
              className="rounded-md p-1.5 text-app-muted transition-colors hover:bg-app-elevated hover:text-app-primary"
            >
              <GitHubMark className="h-3.5 w-3.5" />
            </a>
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
