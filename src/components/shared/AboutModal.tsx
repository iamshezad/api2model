"use client";

import { useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { Coffee, ExternalLink, X } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { DEMO_QUERY } from "@/lib/samplePayload";
import { tools } from "@/tools/registry";

const DEVELOPER_URL = "https://iamshezad.dev";
const GITHUB_URL = "https://github.com/iamshezad/api2model";
const COFFEE_URL = "https://buymeacoffee.com/iamshezad.dev";

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const loadDemo = () => {
    onClose();
    router.push(`/tools/api-to-model?${DEMO_QUERY}=1`);
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md overflow-hidden rounded-[var(--app-radius-lg)] border border-app bg-app-panel shadow-[var(--app-shadow-lg)]"
      >
        <div className="border-b border-app bg-[color:var(--app-elevated)] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <BrandLogo size="sm" />
              <h2
                id={titleId}
                className="mt-3 font-sans text-base font-semibold tracking-tight text-app-primary"
              >
                About api2model
              </h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close about"
              className="cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted transition-colors duration-200 hover:bg-[color:var(--app-hover)] hover:text-app-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-4">
          <p className="font-sans text-[13px] leading-relaxed text-app-muted">
            A small toolkit for JSON, encoding, crypto, HTTP helpers, and
            generating typed models from API payloads. Processing stays in your
            browser.
          </p>

          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 font-sans text-[12px]">
            <dt className="text-app-muted">Tools</dt>
            <dd className="text-app-secondary">{tools.length} available</dd>
            <dt className="text-app-muted">Data</dt>
            <dd className="text-app-secondary">Stays on this device</dd>
            <dt className="text-app-muted">Account</dt>
            <dd className="text-app-secondary">Not required</dd>
          </dl>

          <div className="mt-5 space-y-2">
            <a
              href={DEVELOPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="accent-cta group flex w-full cursor-pointer items-center justify-between rounded-[var(--app-radius)] px-3.5 py-2.5 font-sans text-[12px]"
            >
              <span>Built by Shezad Ahamed</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex w-full cursor-pointer items-center justify-between rounded-[var(--app-radius)] border px-3.5 py-2.5 font-sans text-[12px]"
            >
              <span>Source on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
            </a>
            <a
              href={COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex w-full cursor-pointer items-center justify-between rounded-[var(--app-radius)] border px-3.5 py-2.5 font-sans text-[12px]"
            >
              <span className="inline-flex items-center gap-2">
                <Coffee className="h-3.5 w-3.5" aria-hidden />
                Buy me a coffee
              </span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
            </a>
            <button
              type="button"
              onClick={loadDemo}
              className="btn-secondary flex w-full cursor-pointer items-center justify-between rounded-[var(--app-radius)] border px-3.5 py-2.5 text-left font-sans text-[12px]"
            >
              <span>Try API → Models with sample JSON</span>
            </button>
          </div>

          <p className="mt-4 font-sans text-[11px] text-app-muted">
            iamshezad.dev
          </p>
        </div>
      </div>
    </div>
  );
}
