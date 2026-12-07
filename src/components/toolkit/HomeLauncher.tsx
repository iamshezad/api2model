"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, Star } from "lucide-react";
import { ToolkitShell } from "@/components/toolkit/ToolkitShell";
import { ToolkitIcon } from "@/components/toolkit/icons";
import { tools, getFeaturedTools, getTool, getToolsByCategory } from "@/tools/registry";
import { searchTools } from "@/tools/search";
import { TOOL_CATEGORIES } from "@/tools/categories";
import { CATEGORY_META } from "@/tools/categoryMeta";
import { useToolkitStore } from "@/store/useToolkitStore";
import { DEMO_QUERY } from "@/lib/samplePayload";
import type { ToolDefinition } from "@/tools/types";

const SUGGESTIONS = ["JSON", "JWT", "Base64", "Regex", "Hash"] as const;

export function HomeLauncher() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const favorites = useToolkitStore((s) => s.favorites);
  const recent = useToolkitStore((s) => s.recent);
  const recordRecent = useToolkitStore((s) => s.recordRecent);
  const toggleFavorite = useToolkitStore((s) => s.toggleFavorite);
  const ensureCategoryOpen = useToolkitStore((s) => s.ensureCategoryOpen);

  useEffect(() => {
    if (searchParams.get(DEMO_QUERY) === "1") {
      router.replace(`/tools/api-to-model?${DEMO_QUERY}=1`);
    }
  }, [searchParams, router]);

  const results = useMemo(() => searchTools(tools, query), [query]);
  const featured = getFeaturedTools().slice(0, 3);
  const recentTools = recent.map((id) => getTool(id)).filter(Boolean).slice(0, 6);
  const populated = TOOL_CATEGORIES.filter(
    (c) => getToolsByCategory(c.id).length > 0
  );
  const searching = query.trim().length > 0;

  return (
    <ToolkitShell title="Home">
      <div className="console-scroll relative h-full overflow-auto">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--app-accent-soft)_0%,transparent_280px)]"
        />

        <div className="relative mx-auto max-w-5xl px-5 py-9 sm:px-8 sm:py-12">
          <header className="max-w-2xl">
            <p className="font-mono text-[13px] font-semibold tracking-tight text-app-primary">
              api<span className="text-app-accent">2</span>model
            </p>
            <h1 className="mt-3 font-sans text-3xl font-semibold tracking-tight text-app-primary sm:text-[2.4rem] sm:leading-[1.15]">
              Tools for API and data work
            </h1>
            <p className="mt-3 max-w-xl font-sans text-[15px] leading-relaxed text-app-muted">
              Search the catalogue or open a section. Everything runs on this
              device — {tools.length} tools, no upload.
            </p>
          </header>

          <div className="mt-7 max-w-2xl">
            <label htmlFor="home-tool-search" className="sr-only">
              Search tools
            </label>
            <div className="flex items-center gap-2.5 rounded-[var(--app-radius-lg)] border border-app bg-app-panel px-4 py-3.5 shadow-[var(--app-shadow)] transition-[box-shadow,border-color] duration-200 focus-within:border-[color:var(--app-accent-solid)] focus-within:shadow-[0_0_0_3px_var(--app-accent-soft)]">
              <Search className="h-4 w-4 shrink-0 text-app-muted" aria-hidden />
              <input
                ref={searchRef}
                id="home-tool-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools — JSON, JWT, Base64…"
                className="min-w-0 flex-1 bg-transparent font-sans text-[15px] text-app-primary outline-none placeholder:text-app-muted"
                autoComplete="off"
              />
              <kbd className="hidden rounded border border-app px-1.5 py-0.5 font-sans text-[10px] text-app-muted sm:inline">
                ⌘K
              </kbd>
            </div>
            {!searching && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="font-sans text-[11px] text-app-muted">
                  Try
                </span>
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      searchRef.current?.focus();
                    }}
                    className="cursor-pointer rounded-[var(--app-radius-sm)] border border-app bg-app-panel px-2.5 py-1 font-sans text-[12px] text-app-secondary transition-colors duration-200 hover:bg-[color:var(--app-hover)] hover:text-app-primary"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
          </div>

          {searching ? (
            <section className="mt-10" aria-live="polite">
              <h2 className="font-sans text-[13px] font-semibold text-app-primary">
                Results
                <span className="ml-2 font-normal text-app-muted">
                  {results.length}
                </span>
              </h2>
              <ul className="mt-3 divide-y divide-[color:var(--app-border-subtle)] rounded-[var(--app-radius)] border border-app bg-app-panel">
                {results.length === 0 ? (
                  <li className="px-4 py-10 text-center">
                    <p className="font-sans text-[13px] text-app-muted">
                      No tools match “{query.trim()}”.
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {SUGGESTIONS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="cursor-pointer rounded-[var(--app-radius-sm)] border border-app px-2.5 py-1 font-sans text-[12px] text-app-secondary hover:bg-[color:var(--app-hover)]"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </li>
                ) : (
                  results.map((tool) => (
                    <ResultRow
                      key={tool.id}
                      tool={tool}
                      onOpen={() => {
                        recordRecent(tool.id);
                        ensureCategoryOpen(tool.category);
                      }}
                    />
                  ))
                )}
              </ul>
            </section>
          ) : (
            <>
              <section className="mt-12">
                <h2 className="font-sans text-[15px] font-semibold text-app-primary">
                  Sections
                </h2>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {populated.map((cat) => {
                    const meta = CATEGORY_META[cat.id];
                    const count = getToolsByCategory(cat.id).length;
                    return (
                      <a
                        key={cat.id}
                        href={`#category-${cat.id}`}
                        onClick={() => ensureCategoryOpen(cat.id)}
                        className="group flex cursor-pointer items-start gap-3 rounded-[var(--app-radius)] border border-app bg-app-panel p-3.5 shadow-[var(--app-shadow)] transition-colors duration-200 hover:bg-[color:var(--app-hover)]"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--app-radius-sm)]"
                          style={{ background: meta.tint, color: meta.tintFg }}
                        >
                          <ToolkitIcon name={meta.icon} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="font-sans text-[14px] font-medium text-app-primary">
                              {cat.label}
                            </span>
                            <span className="font-sans text-[11px] tabular-nums text-app-muted">
                              {count}
                            </span>
                          </span>
                          <span className="mt-1 block font-sans text-[12px] leading-snug text-app-muted">
                            {cat.description}
                          </span>
                        </span>
                      </a>
                    );
                  })}
                </div>
              </section>

              {recentTools.length > 0 && (
                <section className="mt-12">
                  <h2 className="font-sans text-[15px] font-semibold text-app-primary">
                    Recent
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recentTools.map(
                      (tool) =>
                        tool && (
                          <Link
                            key={tool.id}
                            href={`/tools/${tool.id}`}
                            onClick={() => {
                              recordRecent(tool.id);
                              ensureCategoryOpen(tool.category);
                            }}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--app-radius)] border border-app bg-app-panel px-3 py-2.5 font-sans text-[12px] text-app-secondary transition-colors duration-200 hover:bg-[color:var(--app-hover)] hover:text-app-primary"
                          >
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded"
                              style={{
                                background: CATEGORY_META[tool.category].tint,
                                color: CATEGORY_META[tool.category].tintFg,
                              }}
                            >
                              <ToolkitIcon
                                name={tool.icon}
                                className="h-3.5 w-3.5"
                              />
                            </span>
                            {tool.name}
                          </Link>
                        )
                    )}
                  </div>
                </section>
              )}

              <section className="mt-12">
                <h2 className="font-sans text-[15px] font-semibold text-app-primary">
                  Featured
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {featured.map((tool) => (
                    <QuickTile
                      key={tool.id}
                      tool={tool}
                      favorited={favorites.includes(tool.id)}
                      onToggleFavorite={() => toggleFavorite(tool.id)}
                      onOpen={() => {
                        recordRecent(tool.id);
                        ensureCategoryOpen(tool.category);
                      }}
                    />
                  ))}
                </div>
              </section>

              <div className="mt-16 space-y-12">
                <h2 className="font-sans text-[15px] font-semibold text-app-primary">
                  Catalogue
                </h2>
                {populated.map((cat) => {
                  const catTools = getToolsByCategory(cat.id);
                  const meta = CATEGORY_META[cat.id];
                  return (
                    <section
                      key={cat.id}
                      id={`category-${cat.id}`}
                      className="scroll-mt-6"
                    >
                      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--app-radius)]"
                            style={{
                              background: meta.tint,
                              color: meta.tintFg,
                            }}
                          >
                            <ToolkitIcon name={meta.icon} className="h-5 w-5" />
                          </span>
                          <div>
                            <h3 className="font-sans text-xl font-semibold tracking-tight text-app-primary">
                              {cat.label}
                            </h3>
                            <p className="mt-0.5 max-w-xl font-sans text-[13px] text-app-muted">
                              {cat.description}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full border border-app px-2.5 py-1 font-sans text-[11px] tabular-nums text-app-muted">
                          {catTools.length}
                        </span>
                      </div>

                      <ul className="divide-y divide-[color:var(--app-border-subtle)] overflow-hidden rounded-[var(--app-radius)] border border-app bg-app-panel">
                        {catTools.map((tool) => (
                          <li key={tool.id}>
                            <Link
                              href={`/tools/${tool.id}`}
                              onClick={() => {
                                recordRecent(tool.id);
                                ensureCategoryOpen(tool.category);
                              }}
                              className="group flex cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors duration-200 hover:bg-[color:var(--app-hover)]"
                            >
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                                style={{
                                  background: meta.tint,
                                  color: meta.tintFg,
                                }}
                              >
                                <ToolkitIcon
                                  name={tool.icon}
                                  className="h-3.5 w-3.5"
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-sans text-[14px] font-medium text-app-primary">
                                  {tool.name}
                                </span>
                                <span className="mt-0.5 block truncate font-sans text-[12px] text-app-muted">
                                  {tool.description}
                                </span>
                              </span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-app-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </ToolkitShell>
  );
}

function QuickTile({
  tool,
  favorited,
  onToggleFavorite,
  onOpen,
}: {
  tool: ToolDefinition;
  favorited: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
}) {
  const meta = CATEGORY_META[tool.category];
  const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  return (
    <div className="relative rounded-[var(--app-radius)] border border-app bg-app-panel shadow-[var(--app-shadow)] transition-colors duration-200 hover:bg-[color:var(--app-hover)]">
      <Link
        href={`/tools/${tool.id}`}
        onClick={onOpen}
        className="flex cursor-pointer flex-col gap-3 p-4 pr-11"
      >
        <span
          className="flex h-10 w-10 items-center justify-center rounded-[var(--app-radius-sm)]"
          style={{ background: meta.tint, color: meta.tintFg }}
        >
          <ToolkitIcon name={tool.icon} className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-sans text-[14px] font-medium text-app-primary">
            {tool.name}
          </span>
          <span className="mt-0.5 block font-sans text-[11px] text-app-muted">
            {cat?.label}
          </span>
          <span className="mt-1.5 line-clamp-2 font-sans text-[12px] leading-relaxed text-app-muted">
            {tool.description}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={favorited ? "Remove favorite" : "Add to favorites"}
        className="absolute top-3 right-2 cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted transition-colors duration-200 hover:text-app-accent"
      >
        <Star
          className={`h-3.5 w-3.5 ${favorited ? "fill-[color:var(--app-accent)] text-app-accent" : ""}`}
        />
      </button>
    </div>
  );
}

function ResultRow({
  tool,
  onOpen,
}: {
  tool: ToolDefinition;
  onOpen: () => void;
}) {
  const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const meta = CATEGORY_META[tool.category];
  return (
    <li>
      <Link
        href={`/tools/${tool.id}`}
        onClick={onOpen}
        className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-[color:var(--app-hover)]"
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
          style={{ background: meta.tint, color: meta.tintFg }}
        >
          <ToolkitIcon name={tool.icon} className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-[14px] font-medium text-app-primary">
            {tool.name}
          </span>
          <span className="mt-0.5 block truncate font-sans text-[12px] text-app-muted">
            {tool.description}
          </span>
        </span>
        <span className="hidden shrink-0 font-sans text-[11px] text-app-muted sm:inline">
          {cat?.label}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-app-muted" />
      </Link>
    </li>
  );
}
