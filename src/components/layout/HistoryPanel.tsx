"use client";

import { useEffect, useRef, useState } from "react";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  History,
  Pencil,
  Trash2,
  Check,
  X,
  MoreHorizontal,
} from "lucide-react";
import {
  inferHistoryLabel,
  useAppStore,
  type HistoryEntry,
} from "@/store/useAppStore";

const GHOST_ENTRIES = [
  { label: "users response", ago: "2h ago" },
  { label: "orders payload", ago: "Yesterday" },
  { label: "auth token schema", ago: "3 days ago" },
];

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function HistoryEntryMenu({
  onRename,
  onDelete,
}: {
  onRename: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="History entry options"
        className="mr-1 mt-1.5 rounded p-1 text-app-muted opacity-0 transition-opacity hover:bg-app-panel hover:text-app-primary group-hover:opacity-100 data-[open=true]:opacity-100"
        data-open={open}
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      <div
        role="menu"
        className={`absolute top-[calc(100%+2px)] right-0 z-50 min-w-[7.5rem] origin-top-right overflow-hidden rounded-md border border-zinc-800 bg-zinc-950/95 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-md transition-all duration-150 ${
          open
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <button
          type="button"
          role="menuitem"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            onRename();
          }}
          className="flex w-full items-center gap-2 px-2.5 py-1.5 font-mono text-[10px] text-app-secondary transition-colors hover:bg-app-elevated hover:text-app-primary"
        >
          <Pencil className="h-3 w-3" />
          Rename
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            onDelete();
          }}
          className="flex w-full items-center gap-2 px-2.5 py-1.5 font-mono text-[10px] text-app-secondary transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <Trash2 className="h-3 w-3" />
          Delete
        </button>
      </div>
    </div>
  );
}

function HistoryEntryRow({
  entry,
  onLoad,
  onRename,
  onDelete,
}: {
  entry: HistoryEntry;
  onLoad: () => void;
  onRename: (label: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(entry.label);
  }, [entry.label]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== entry.label) onRename(trimmed);
    setEditing(false);
  };

  const cancelRename = () => {
    setDraft(entry.label);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="rounded-md border border-app bg-app-elevated px-2 py-1.5">
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") cancelRename();
            }}
            className="min-w-0 flex-1 rounded border border-zinc-800 bg-app-panel px-1.5 py-0.5 font-mono text-[11px] text-app-primary outline-none focus:border-[color:var(--app-accent)]"
          />
          <button
            type="button"
            onClick={commitRename}
            aria-label="Save title"
            className="rounded p-1 text-app-accent hover:bg-app-panel"
          >
            <Check className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={cancelRename}
            aria-label="Cancel rename"
            className="rounded p-1 text-app-muted hover:bg-app-panel hover:text-app-primary"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </li>
    );
  }

  return (
    <li>
      <div className="group flex items-start rounded-md border border-transparent transition-all duration-200 hover:border-app hover:bg-app-elevated">
        <button
          type="button"
          onClick={onLoad}
          className="min-w-0 flex-1 px-2.5 py-2 text-left"
        >
          <p className="truncate font-mono text-[11px] text-app-primary">
            {entry.label}
          </p>
          <p className="mt-0.5 flex items-center gap-1 font-mono text-[9px] text-app-muted">
            <Clock className="h-2.5 w-2.5" />
            {formatRelativeTime(entry.savedAt)}
          </p>
        </button>
        <HistoryEntryMenu
          onRename={() => {
            setDraft(entry.label);
            setEditing(true);
          }}
          onDelete={onDelete}
        />
      </div>
    </li>
  );
}

export function HistoryPanel() {
  const user = useAppStore((s) => s.user);
  const rawJson = useAppStore((s) => s.rawJson);
  const history = useAppStore((s) => s.history);
  const open = useAppStore((s) => s.historyPanelOpen);
  const toggleHistoryPanel = useAppStore((s) => s.toggleHistoryPanel);
  const loadHistoryEntry = useAppStore((s) => s.loadHistoryEntry);
  const saveCurrentToHistory = useAppStore((s) => s.saveCurrentToHistory);
  const renameHistoryEntry = useAppStore((s) => s.renameHistoryEntry);
  const deleteHistoryEntry = useAppStore((s) => s.deleteHistoryEntry);
  const openAuthModal = useAppStore((s) => s.openAuthModal);

  const [saveLabel, setSaveLabel] = useState("");
  const suggestedLabel = rawJson.trim() ? inferHistoryLabel(rawJson) : "";

  const entries = user ? history : GHOST_ENTRIES;
  const isLocked = !user;
  const canSave = !!user && !!rawJson.trim();

  const handleSaveNamed = () => {
    saveCurrentToHistory(saveLabel.trim() || undefined);
    setSaveLabel("");
  };

  return (
    <aside
      className={`relative flex shrink-0 flex-col border-r border-app bg-app-panel transition-all duration-300 ease-in-out ${
        open ? "w-[220px]" : "w-10"
      }`}
    >
      <div className="flex h-full flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-app px-2 py-2">
          {open && (
            <div className="flex items-center gap-1.5 px-1 font-mono text-[10px] uppercase tracking-wider text-app-muted transition-opacity duration-300">
              <History className="h-3 w-3" />
              Saved History
            </div>
          )}
          <button
            type="button"
            onClick={toggleHistoryPanel}
            aria-label={open ? "Collapse history panel" : "Expand history panel"}
            className={`rounded-md p-1.5 text-app-muted transition-colors hover:bg-app-elevated hover:text-app-primary ${
              open ? "" : "mx-auto"
            }`}
          >
            {open ? (
              <ChevronLeft className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {open && (
          <div className="relative min-h-0 flex-1">
            <div
              className={`console-scroll flex h-full flex-col overflow-auto transition-all duration-300 ${
                isLocked ? "blur-[2px] select-none" : ""
              }`}
            >
              {user && (
                <div className="shrink-0 border-b border-app p-2">
                  <label className="mb-1 block font-mono text-[9px] uppercase tracking-wider text-app-muted">
                    Save as
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={saveLabel}
                      onChange={(e) => setSaveLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && canSave) handleSaveNamed();
                      }}
                      placeholder={suggestedLabel || "Name this payload"}
                      disabled={!canSave}
                      className="min-w-0 flex-1 rounded border border-zinc-800 bg-app-elevated px-2 py-1 font-mono text-[10px] text-app-primary outline-none placeholder:text-app-muted focus:border-[color:var(--app-accent)] disabled:opacity-40"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNamed}
                      disabled={!canSave}
                      className="shrink-0 rounded border border-zinc-800 px-2 py-1 font-mono text-[10px] text-app-secondary transition-colors hover:border-[color:var(--app-accent)] hover:text-app-accent disabled:opacity-40"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}

              <div className="min-h-0 flex-1 p-2">
                {entries.length === 0 ? (
                  <p className="px-2 py-4 text-center font-mono text-[10px] text-app-muted">
                    No saved payloads yet
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {user
                      ? history.map((entry) => (
                          <HistoryEntryRow
                            key={entry.id}
                            entry={entry}
                            onLoad={() => loadHistoryEntry(entry.id)}
                            onRename={(label) => renameHistoryEntry(entry.id, label)}
                            onDelete={() => deleteHistoryEntry(entry.id)}
                          />
                        ))
                      : GHOST_ENTRIES.map((ghost, i) => (
                          <li
                            key={i}
                            className="rounded-md px-2.5 py-2 opacity-60"
                            aria-hidden
                          >
                            <p className="truncate font-mono text-[11px] text-app-secondary">
                              {ghost.label}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 font-mono text-[9px] text-app-muted">
                              <Clock className="h-2.5 w-2.5" />
                              {ghost.ago}
                            </p>
                          </li>
                        ))}
                  </ul>
                )}
              </div>
            </div>

            {isLocked && (
              <div className="absolute inset-0 flex items-center justify-center p-3 transition-opacity duration-300">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/85 p-4 shadow-[0_0_32px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-all duration-300">
                  <p className="text-center font-mono text-[10px] leading-relaxed text-zinc-300">
                    Sign up to auto-save your API history across sessions.
                  </p>
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="accent-cta mt-3 w-full rounded-md px-3 py-1.5 font-mono text-[10px]"
                  >
                    Get started
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
