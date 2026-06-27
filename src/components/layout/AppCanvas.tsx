"use client";

import { SourceConsole } from "@/components/input/SourceConsole";
import { BlueprintPanel } from "@/components/output/BlueprintPanel";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AuthModal } from "@/components/shared/AuthModal";
import { HistoryPanel } from "@/components/layout/HistoryPanel";
import { UserMenu } from "@/components/layout/UserMenu";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useAppStore } from "@/store/useAppStore";

export function AppCanvas() {
  const user = useAppStore((s) => s.user);
  const isPremium = useAppStore((s) => s.isPremium);

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden bg-app text-app-primary">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-app px-5">
          <div className="flex items-center gap-3">
            <BrandLogo />
            {user && isPremium && (
              <span className="accent-badge rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider">
                premium
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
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

      <AuthModal />
    </>
  );
}
