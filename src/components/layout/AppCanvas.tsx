"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SourceConsole } from "@/components/input/SourceConsole";
import { BlueprintPanel } from "@/components/output/BlueprintPanel";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HistoryPanel } from "@/components/layout/HistoryPanel";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { AboutModal } from "@/components/shared/AboutModal";
import { SettingsModal } from "@/components/shared/SettingsModal";
import { ToolkitIcon } from "@/components/toolkit/icons";
import { useAppStore } from "@/store/useAppStore";
import { useToolkitStore } from "@/store/useToolkitStore";
import { DEMO_QUERY, SAMPLE_JSON } from "@/lib/samplePayload";
import { CATEGORY_META } from "@/tools/categoryMeta";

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

type AppCanvasProps = {
  /** When hosted inside ToolkitShell, fill parent instead of the viewport. */
  embedded?: boolean;
};

export function AppCanvas({ embedded = false }: AppCanvasProps) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const parseAndBuild = useAppStore((s) => s.parseAndBuild);
  const ensureCategoryOpen = useToolkitStore((s) => s.ensureCategoryOpen);
  const demoLoaded = useRef(false);
  const meta = CATEGORY_META.api;

  useEffect(() => {
    if (demoLoaded.current) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    if (params.get(DEMO_QUERY) !== "1") return;

    const loadDemo = () => {
      if (demoLoaded.current) return;
      demoLoaded.current = true;
      parseAndBuild(SAMPLE_JSON);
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
      <div
        className={`flex flex-col overflow-hidden bg-app text-app-primary ${
          embedded ? "h-full" : "h-screen"
        }`}
      >
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-app bg-app-panel px-4 sm:px-5">
          <div className="min-w-0 flex items-center gap-3">
            {embedded ? (
              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 flex-wrap items-center gap-1 font-sans text-[12px] text-app-muted"
              >
                <Link
                  href="/"
                  className="cursor-pointer transition-colors hover:text-app-secondary"
                >
                  Home
                </Link>
                <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
                <a
                  href="/#category-api"
                  onClick={() => ensureCategoryOpen("api")}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-app-secondary"
                >
                  <span
                    className="inline-flex h-4 w-4 items-center justify-center rounded"
                    style={{ background: meta.tint, color: meta.tintFg }}
                  >
                    <ToolkitIcon name={meta.icon} className="h-2.5 w-2.5" />
                  </span>
                  API &amp; Models
                </a>
                <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
                <span className="truncate font-medium text-app-primary">
                  API → Models
                </span>
              </nav>
            ) : (
              <>
                <BrandLogo />
                <span className="hidden h-4 w-px bg-[color:var(--app-border)] sm:block" />
                <p className="hidden font-sans text-[12px] text-app-muted sm:block">
                  JSON → models in your browser
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <HistoryPanel />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub"
              title="GitHub"
              className="cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
            >
              <GitHubMark className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="cursor-pointer rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="cursor-pointer rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
            >
              About
            </button>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="flex w-full max-w-[42%] min-w-[280px] flex-col border-r border-app bg-app-panel sm:min-w-[360px]">
            <SourceConsole />
          </aside>

          <main className="flex min-w-0 flex-1 flex-col bg-app">
            <BlueprintPanel />
          </main>
        </div>

        <footer className="flex h-8 shrink-0 items-center justify-between border-t border-app bg-app-panel px-5">
          <p className="font-sans text-[11px] text-app-muted">
            Paste → Build → Generate
          </p>
          <p className="hidden font-sans text-[11px] text-app-muted sm:block">
            Local only
          </p>
        </footer>
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
