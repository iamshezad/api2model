"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { BrandLogo } from "@/components/shared/BrandLogo";

export function AuthModal() {
  const open = useAppStore((s) => s.authModalOpen);
  const closeAuthModal = useAppStore((s) => s.closeAuthModal);
  const triggerMockLogin = useAppStore((s) => s.triggerMockLogin);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, closeAuthModal]);

  return (
    <div
      ref={overlayRef}
      aria-hidden={!open}
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ease-out ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      onClick={(e) => e.target === overlayRef.current && closeAuthModal()}
    >
      <div
        className={`absolute inset-0 bg-zinc-950/80 backdrop-blur-md transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className={`relative w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 shadow-[0_0_60px_var(--app-accent-soft)] backdrop-blur-xl transition-all duration-300 ease-out ${
          open ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--app-accent)]/60 to-transparent" />

        <div className="p-6">
          <div className="mb-5">
            <BrandLogo size="sm" variant="inverse" />
          </div>

          <h2
            id="auth-modal-title"
            className="font-mono text-lg font-medium tracking-tight text-zinc-50"
          >
            Unlock Developer Superpowers
          </h2>
          <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-400">
            Create a free account to persist your API history, or upgrade to Premium
            to connect api2model.dev natively as an AI Agent inside Cursor &amp; Claude.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={triggerMockLogin}
              className="accent-cta group flex w-full items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 font-mono text-xs"
            >
              <GitHubMark className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
              Continue with GitHub
            </button>
            <button
              type="button"
              onClick={closeAuthModal}
              className="w-full rounded-lg border border-zinc-800 px-4 py-2.5 font-mono text-xs text-zinc-500 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900/60 hover:text-zinc-300"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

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
