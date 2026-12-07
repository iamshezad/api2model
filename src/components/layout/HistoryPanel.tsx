"use client";

import { useEffect, useRef, useState } from "react";
import {
  Clock,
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
        className="mr-1 mt-1.5 cursor-pointer rounded-[var(--app-radius-sm)] p-1 text-app-muted opacity-0 transition-opacity hover:bg-[color:var(--app-hover)] hover:text-app-primary group-hover:opacity-100 data-[open=true]:opacity-100"
        data-open={open}
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      <div
        role="menu"
        className={`absolute top-[calc(100%+2px)] right-0 z-50 min-w-[7.5rem] origin-top-right overflow-hidden rounded-[var(--app-radius-sm)] border border-app bg-app-panel py-1 shadow-[var(--app-shadow-lg)] backdrop-blur-md transition-all duration-150 ${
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
          className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 font-sans text-[11px] text-app-secondary transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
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
          className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 font-sans text-[11px] text-app-secondary transition-colors hover:bg-[color:var(--app-danger-soft)] hover:text-[color:var(--app-danger)]"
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
      <li className="rounded-[var(--app-radius-sm)] border border-app bg-app-elevated px-2 py-1.5">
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
            className="min-w-0 flex-1 rounded-[var(--app-radius-sm)] border border-app bg-app-panel px-1.5 py-0.5 font-sans text-[11px] text-app-primary outline-none focus:border-[color:var(--app-accent-solid)] focus:shadow-[0_0_0_3px_var(--app-accent-soft)]"
          />
          <button
            type="button"
            onClick={commitRename}
            aria-label="Save title"
            className="cursor-pointer rounded-[var(--app-radius-sm)] p-1 text-app-accent hover:bg-app-panel"
          >
            <Check className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={cancelRename}
            aria-label="Cancel rename"
            className="cursor-pointer rounded-[var(--app-radius-sm)] p-1 text-app-muted hover:bg-app-panel hover:text-app-primary"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </li>
    );
  }

  return (
    <li>
      <div className="group flex items-start rounded-[var(--app-radius-sm)] border border-transparent transition-all duration-200 hover:border-app hover:bg-[color:var(--app-hover)]">
        <button
          type="button"
          onClick={onLoad}
          className="min-w-0 flex-1 cursor-pointer px-2.5 py-2 text-left"
        >
          <p className="truncate font-sans text-[12px] font-medium text-app-primary">
            {entry.label}
          </p>
          <p className="mt-0.5 flex items-center gap-1 font-sans text-[10px] text-app-muted">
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

/**
 * Payload history for API → Models only.
 * Overlay drawer (not a permanent rail) so the workspace stays two-pane.
 * Different from toolkit "Recent tools" — this stores JSON payloads.
 */
export function HistoryPanel() {
  const rawJson = useAppStore((s) => s.rawJson);
  const history = useAppStore((s) => s.history);
  const open = useAppStore((s) => s.historyPanelOpen);
  const toggleHistoryPanel = useAppStore((s) => s.toggleHistoryPanel);
  const loadHistoryEntry = useAppStore((s) => s.loadHistoryEntry);
  const saveCurrentToHistory = useAppStore((s) => s.saveCurrentToHistory);
  const renameHistoryEntry = useAppStore((s) => s.renameHistoryEntry);
  const deleteHistoryEntry = useAppStore((s) => s.deleteHistoryEntry);
  const panelRef = useRef<HTMLDivElement>(null);

  const [saveLabel, setSaveLabel] = useState("");
  const suggestedLabel = rawJson.trim() ? inferHistoryLabel(rawJson) : "";
  const canSave = !!rawJson.trim();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleHistoryPanel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, toggleHistoryPanel]);

  const handleSaveNamed = () => {
    saveCurrentToHistory(saveLabel.trim() || undefined);
    setSaveLabel("");
  };

  return (
    <>
      <button
        type="button"
        onClick={toggleHistoryPanel}
        aria-expanded={open}
        aria-controls="payload-history-drawer"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] transition-colors ${
          open
            ? "bg-[color:var(--app-accent-soft)] text-app-accent"
            : "text-app-muted hover:bg-[color:var(--app-hover)] hover:text-app-primary"
        }`}
        title="Saved payloads"
      >
        <History className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Payloads</span>
        {history.length > 0 && (
          <span className="rounded-md bg-[color:var(--app-hover)] px-1.5 py-0.5 font-sans text-[10px] tabular-nums text-app-muted">
            {history.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px]"
            aria-hidden
            onClick={toggleHistoryPanel}
          />
          <aside
            id="payload-history-drawer"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Saved payloads"
            className="fixed top-0 right-0 z-50 flex h-full w-[min(100%,300px)] flex-col border-l border-app bg-app-panel shadow-[var(--app-shadow-lg)] animate-in slide-in-from-right duration-200"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-app px-3 py-3">
              <div>
                <p className="flex items-center gap-1.5 font-sans text-[13px] font-semibold text-app-primary">
                  <History className="h-3.5 w-3.5 text-app-accent" />
                  Payloads
                </p>
                <p className="mt-0.5 font-sans text-[11px] text-app-muted">
                  Saved JSON for this tool
                </p>
              </div>
              <button
                type="button"
                onClick={toggleHistoryPanel}
                aria-label="Close payloads"
                className="cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted hover:bg-[color:var(--app-hover)] hover:text-app-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="shrink-0 border-b border-app p-3">
              <label className="mb-1.5 block font-sans text-[11px] font-medium text-app-muted">
                Save current payload
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={saveLabel}
                  onChange={(e) => setSaveLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canSave) handleSaveNamed();
                  }}
                  placeholder={suggestedLabel || "Name this payload"}
                  disabled={!canSave}
                  className="min-w-0 flex-1 rounded-[var(--app-radius-sm)] border border-app bg-app px-2 py-2 font-sans text-[12px] text-app-primary outline-none placeholder:text-app-muted focus:border-[color:var(--app-accent-solid)] focus:shadow-[0_0_0_3px_var(--app-accent-soft)] disabled:opacity-40"
                />
                <button
                  type="button"
                  onClick={handleSaveNamed}
                  disabled={!canSave}
                  className="btn-primary cursor-pointer shrink-0 rounded-[var(--app-radius-sm)] px-2.5 py-2 font-sans text-[12px] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="console-scroll min-h-0 flex-1 overflow-auto p-2">
              {history.length === 0 ? (
                <p className="px-3 py-8 text-center font-sans text-[12px] leading-relaxed text-app-muted">
                  No saved payloads yet.
                </p>
              ) : (
                <ul className="space-y-1">
                  {history.map((entry) => (
                    <HistoryEntryRow
                      key={entry.id}
                      entry={entry}
                      onLoad={() => {
                        loadHistoryEntry(entry.id);
                        toggleHistoryPanel();
                      }}
                      onRename={(label) => renameHistoryEntry(entry.id, label)}
                      onDelete={() => deleteHistoryEntry(entry.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
