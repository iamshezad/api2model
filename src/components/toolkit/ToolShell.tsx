"use client";

import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import type { ToolDefinition } from "@/tools/types";
import { useToolkitStore } from "@/store/useToolkitStore";
import { CATEGORY_BY_ID } from "@/tools/categories";
import { CATEGORY_META } from "@/tools/categoryMeta";
import { ToolkitIcon } from "@/components/toolkit/icons";

type ToolShellProps = {
  tool: ToolDefinition;
  mode?: string;
  onModeChange?: (mode: string) => void;
  children: React.ReactNode;
};

const MODE_TAB_LIMIT = 6;

export function ToolShell({
  tool,
  mode,
  onModeChange,
  children,
}: ToolShellProps) {
  const toggleFavorite = useToolkitStore((s) => s.toggleFavorite);
  const favorites = useToolkitStore((s) => s.favorites);
  const ensureCategoryOpen = useToolkitStore((s) => s.ensureCategoryOpen);
  const favorited = favorites.includes(tool.id);
  const category = CATEGORY_BY_ID[tool.category];
  const meta = CATEGORY_META[tool.category];
  const activeMode = mode ?? tool.modes?.[0]?.id;
  const manyModes = (tool.modes?.length ?? 0) > MODE_TAB_LIMIT;

  return (
    <div className="flex h-full min-h-0 flex-col bg-app">
      <header className="flex shrink-0 flex-wrap items-start gap-3 border-b border-app bg-app-panel px-4 py-3">
        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 font-sans text-[12px] text-app-muted"
          >
            <Link
              href="/"
              className="cursor-pointer transition-colors hover:text-app-secondary"
            >
              Home
            </Link>
            <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
            <a
              href={`/#category-${tool.category}`}
              onClick={() => ensureCategoryOpen(tool.category)}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-app-secondary"
            >
              <span
                className="inline-flex h-4 w-4 items-center justify-center rounded"
                style={{ background: meta.tint, color: meta.tintFg }}
              >
                <ToolkitIcon name={meta.icon} className="h-2.5 w-2.5" />
              </span>
              {category.label}
            </a>
            <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
            <span className="text-app-secondary">{tool.name}</span>
          </nav>

          <div className="mt-2 flex items-center gap-2">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
              style={{ background: meta.tint, color: meta.tintFg }}
            >
              <ToolkitIcon name={tool.icon} className="h-4 w-4" />
            </span>
            <h1 className="font-sans text-lg font-semibold tracking-tight text-app-primary">
              {tool.name}
            </h1>
            <button
              type="button"
              onClick={() => toggleFavorite(tool.id)}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              aria-pressed={favorited}
              className="cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-accent"
            >
              <Star
                className={`h-4 w-4 ${favorited ? "fill-[color:var(--app-accent)] text-app-accent" : ""}`}
              />
            </button>
          </div>
          <p className="mt-1 max-w-2xl font-sans text-[13px] leading-relaxed text-app-muted">
            {tool.description}
          </p>
        </div>
      </header>

      {tool.modes && tool.modes.length > 0 && (
        <div
          className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app bg-app-panel px-3 py-2"
          role="tablist"
          aria-label="Modes"
        >
          {manyModes ? (
            <label className="flex items-center gap-2 font-sans text-[12px] text-app-muted">
              Mode
              <select
                value={activeMode}
                onChange={(e) => onModeChange?.(e.target.value)}
                className="cursor-pointer rounded-[var(--app-radius-sm)] border border-app bg-app px-2.5 py-1.5 font-sans text-[12px] font-medium text-app-primary outline-none focus:border-[color:var(--app-accent-solid)] focus:shadow-[0_0_0_3px_var(--app-accent-soft)]"
              >
                {tool.modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            tool.modes.map((m) => {
              const active = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange?.(m.id)}
                  className={`cursor-pointer rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] font-medium transition-all ${
                    active ? "tab-active" : "tab-inactive"
                  }`}
                >
                  {m.label}
                </button>
              );
            })
          )}
        </div>
      )}

      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
