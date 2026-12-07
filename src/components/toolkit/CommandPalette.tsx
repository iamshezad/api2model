"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { tools } from "@/tools/registry";
import { searchTools } from "@/tools/search";
import { CATEGORY_BY_ID } from "@/tools/categories";
import { useToolkitStore } from "@/store/useToolkitStore";

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
};

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const recordRecent = useToolkitStore((s) => s.recordRecent);

  const results = useMemo(() => searchTools(tools, query, 20), [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && results[active]) {
        e.preventDefault();
        go(results[active].id);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, results, active, onClose]);

  const go = (id: string) => {
    recordRecent(id);
    onClose();
    router.push(`/tools/${id}`);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-[color:var(--app-bg)]/70 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        className="w-full max-w-xl overflow-hidden rounded-[var(--app-radius-lg)] border border-app bg-app-panel shadow-[var(--app-shadow-lg)]"
      >
        <div className="flex items-center gap-2 border-b border-app px-3 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-app-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools…"
            className="min-w-0 flex-1 bg-transparent font-sans text-[14px] text-app-primary outline-none placeholder:text-app-muted"
          />
          <kbd className="hidden rounded border border-app px-1.5 py-0.5 font-sans text-[10px] text-app-muted sm:inline">
            esc
          </kbd>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--app-radius-sm)] p-1 text-app-muted hover:bg-[color:var(--app-hover)] sm:hidden"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="console-scroll max-h-[50vh] overflow-auto p-1.5">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center font-sans text-[13px] text-app-muted">
              No tools match “{query}”
            </li>
          ) : (
            results.map((tool, i) => (
              <li key={tool.id}>
                <button
                  type="button"
                  onClick={() => go(tool.id)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-start justify-between gap-3 rounded-[var(--app-radius-sm)] px-3 py-2.5 text-left transition-colors ${
                    i === active
                      ? "bg-[color:var(--app-active)] text-app-primary"
                      : "text-app-secondary hover:bg-[color:var(--app-hover)]"
                  }`}
                >
                  <span>
                    <span className="block font-sans text-[13px] font-medium">
                      {tool.name}
                    </span>
                    <span className="mt-0.5 block font-sans text-[11px] text-app-muted">
                      {tool.description}
                    </span>
                  </span>
                  <span className="shrink-0 font-sans text-[10px] text-app-muted">
                    {CATEGORY_BY_ID[tool.category].label}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
