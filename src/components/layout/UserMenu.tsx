"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, LogOut, User } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

function avatarInitials(email: string): string {
  const local = email.split("@")[0] ?? email;
  if (local.length >= 2) return local.slice(0, 2).toUpperCase();
  return local.charAt(0).toUpperCase() || "?";
}

export function UserMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = useAppStore((s) => s.user);
  const isPremium = useAppStore((s) => s.isPremium);
  const mcpServerEnabled = useAppStore((s) => s.mcpServerEnabled);
  const setMcpServerEnabled = useAppStore((s) => s.setMcpServerEnabled);
  const openAuthModal = useAppStore((s) => s.openAuthModal);
  const logout = useAppStore((s) => s.logout);

  const canToggleMcp = Boolean(user && isPremium);
  const mcpActive = canToggleMcp && mcpServerEnabled;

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

  const handleMcpToggle = () => {
    if (!canToggleMcp) {
      setOpen(false);
      openAuthModal();
      return;
    }
    setMcpServerEnabled(!mcpServerEnabled);
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={user ? "Account menu" : "Sign in"}
        className={`rounded-full border p-0.5 transition-all duration-200 hover:border-[color:var(--app-accent)]/40 ${
          open
            ? "accent-ring border-[color:var(--app-accent)]/50 bg-[color:var(--app-accent-soft)]"
            : mcpActive
              ? "accent-ring border-[color:var(--app-accent)]/40"
              : "border-app"
        }`}
      >
        {user ? (
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-[10px] font-medium ${
              isPremium
                ? "bg-[color:var(--app-accent-soft)] text-app-accent ring-1 ring-[color:var(--app-accent)]/30"
                : "bg-app-elevated text-app-secondary"
            }`}
          >
            {avatarInitials(user.email)}
          </span>
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-app-elevated text-app-muted">
            <User className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      <div
        role="menu"
        className={`absolute top-[calc(100%+6px)] right-0 z-50 w-64 origin-top-right overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/95 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-200 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {user ? (
          <div className="border-b border-zinc-800 px-3.5 py-3">
            <p className="truncate font-mono text-xs text-zinc-100">{user.email}</p>
            {isPremium ? (
              <span className="accent-badge mt-1.5 inline-flex rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider">
                Premium
              </span>
            ) : (
              <span className="mt-1.5 inline-flex font-mono text-[10px] text-zinc-500">
                Free account
              </span>
            )}
          </div>
        ) : (
          <div className="border-b border-zinc-800 px-3.5 py-3">
            <p className="font-mono text-xs text-zinc-100">Guest</p>
            <p className="mt-1 font-mono text-[10px] text-zinc-500">
              Sign in to save history &amp; unlock agents
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openAuthModal();
              }}
              className="accent-cta mt-2.5 w-full rounded-lg px-3 py-2 font-mono text-[10px]"
            >
              Sign in
            </button>
          </div>
        )}

        <div className={`px-3.5 py-3 ${user ? "border-b border-zinc-800" : ""}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] text-zinc-200">MCP Server Link</span>
                {!canToggleMcp && (
                  <span className="accent-badge rounded-full px-1.5 py-px font-mono text-[8px] font-medium">
                    Premium
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[9px] leading-relaxed text-zinc-500">
                Connect as an agent in Cursor &amp; Claude
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={mcpActive}
              aria-label="Toggle MCP Server Link"
              onClick={handleMcpToggle}
              className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-all duration-200 ${
                mcpActive
                  ? "border-[color:var(--app-accent)]/50 bg-[color:var(--app-accent)]/30 shadow-[0_0_12px_var(--app-accent-soft)]"
                  : "border-zinc-700 bg-zinc-800/80"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-zinc-200 transition-all duration-200 ${
                  mcpActive ? "translate-x-4" : "translate-x-0"
                }`}
              >
                {mcpActive && <Bot className="h-2 w-2 text-app-accent" />}
              </span>
            </button>
          </div>

          {mcpActive && (
            <p className="mt-2 rounded border border-[color:var(--app-accent)]/20 bg-[color:var(--app-accent-soft)] px-2 py-1.5 font-mono text-[9px] text-app-accent/90">
              Active · localhost:3847/mcp
            </p>
          )}

          {!canToggleMcp && user && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openAuthModal();
              }}
              className="accent-cta mt-2.5 w-full rounded-lg px-2.5 py-2 text-left"
            >
              <span className="font-mono text-[10px]">Upgrade to Premium</span>
              <p className="mt-0.5 font-mono text-[9px] text-zinc-500">
                Unlock native agent integration
              </p>
            </button>
          )}
        </div>

        {user && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full items-center gap-2 px-3.5 py-2.5 font-mono text-[11px] text-zinc-400 transition-colors duration-150 hover:bg-red-500/5 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        )}
      </div>
    </div>
  );
}
