"use client";

import { SourceConsole } from "@/components/input/SourceConsole";
import { BlueprintPanel } from "@/components/output/BlueprintPanel";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HistoryPanel } from "@/components/layout/HistoryPanel";
import { BrandLogo } from "@/components/shared/BrandLogo";

export function AppCanvas() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-app text-app-primary">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-app px-5">
        <BrandLogo />
        <ThemeToggle />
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
  );
}
