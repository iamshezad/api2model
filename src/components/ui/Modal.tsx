"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, subtitle, children }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--app-bg)]/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="flex h-[min(88vh,900px)] w-full max-w-5xl flex-col overflow-hidden rounded-[var(--app-radius-lg)] border border-app bg-app-panel shadow-[var(--app-shadow-lg)]">
        <div className="flex shrink-0 items-center justify-between border-b border-app px-5 py-3.5">
          <div>
            <h2 className="font-sans text-sm font-semibold text-app-primary">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 font-sans text-[12px] text-app-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--app-radius-sm)] p-1.5 text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
