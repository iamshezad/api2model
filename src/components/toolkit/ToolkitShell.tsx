"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ToolSidebar } from "@/components/toolkit/ToolSidebar";
import { CommandPalette } from "@/components/toolkit/CommandPalette";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AboutModal } from "@/components/shared/AboutModal";
import { SettingsModal } from "@/components/shared/SettingsModal";

type ToolkitShellProps = {
  children: React.ReactNode;
  /**
   * Tool pages: hide the redundant title bar (ToolShell / AppCanvas own identity).
   * Home keeps the compact chrome with search.
   */
  hideMainHeader?: boolean;
  /** @deprecated Titles live in ToolShell — ignored when hideMainHeader */
  title?: string;
  /** Show a slim utility strip (search + theme) without duplicating tool titles */
  utilityBar?: boolean;
};

export function ToolkitShell({
  children,
  hideMainHeader = false,
  title,
  utilityBar = false,
}: ToolkitShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("settings") !== "1") return;
    setSettingsOpen(true);
    params.delete("settings");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router]);

  const showChrome = !hideMainHeader || utilityBar;

  return (
    <div className="flex h-screen overflow-hidden bg-app text-app-primary">
      <ToolSidebar onOpenSearch={() => setPaletteOpen(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        {showChrome && (
          <header className="flex h-11 shrink-0 items-center justify-between border-b border-app bg-app-panel px-3 sm:px-4">
            <div className="min-w-0">
              {!hideMainHeader ? (
                <p className="font-sans text-[12px] text-app-muted">
                  {title ?? "Home"}
                </p>
              ) : (
                <span className="sr-only">Tool</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] border border-app px-2.5 py-1.5 font-sans text-[12px] text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-secondary sm:flex"
              >
                Search
                <kbd className="rounded border border-app px-1 text-[10px]">⌘K</kbd>
              </button>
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
        )}
        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
