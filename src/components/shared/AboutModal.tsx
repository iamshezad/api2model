"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, X } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useAppStore } from "@/store/useAppStore";
import { SAMPLE_JSON } from "@/lib/samplePayload";

const DEVELOPER_URL = "https://iamshezad.github.io/";
const GITHUB_URL = "https://github.com/iamshezad/api2model";

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const parseAndBuild = useAppStore((s) => s.parseAndBuild);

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

  const loadDemo = () => {
    parseAndBuild(SAMPLE_JSON);
    onClose();
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/95 shadow-[0_0_60px_var(--app-accent-soft)] backdrop-blur-xl"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--app-accent)]/60 to-transparent" />

        <div className="flex items-start justify-between p-5 pb-0">
          <BrandLogo size="sm" variant="inverse" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about"
            className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-900 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 pt-4">
          <h2
            id="about-modal-title"
            className="font-mono text-base font-medium tracking-tight text-zinc-50"
          >
            About api2model
          </h2>
          <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-400">
            Transform JSON into readable views and production-ready models. No
            sign-up. Your data never leaves your browser.
          </p>

          <ul className="mt-4 space-y-1.5 font-mono text-[11px] leading-relaxed text-zinc-500">
            <li>
              <span className="text-zinc-300">Input</span> — JSON, cURL, or Postman
              collection &amp; environment
            </li>
            <li>
              <span className="text-zinc-300">Views</span> — Code, Form, Text, Tree,
              Blueprint
            </li>
            <li>
              <span className="text-zinc-300">Generate</span> — Swift, Kotlin,
              TypeScript/Zod, SQL
            </li>
            <li>
              <span className="text-zinc-300">Extras</span> — format, rename keys,
              PNG/SVG export, local history
            </li>
          </ul>

          <div className="mt-5 space-y-2">
            <a
              href={DEVELOPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="accent-cta group flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 font-mono text-xs"
            >
              <span>
                Built by <span className="text-inherit">Shezad Ahamed</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between rounded-lg border border-zinc-800 px-3.5 py-2.5 font-mono text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-900/60 hover:text-zinc-200"
            >
              <span>View on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <button
              type="button"
              onClick={loadDemo}
              className="flex w-full items-center justify-between rounded-lg border border-zinc-800 px-3.5 py-2.5 text-left font-mono text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-900/60 hover:text-zinc-200"
            >
              <span>Try with sample data</span>
              <span className="font-mono text-[10px] text-zinc-600">demo</span>
            </button>
          </div>

          <p className="mt-4 font-mono text-[10px] text-zinc-600">
            iamshezad.github.io
          </p>
        </div>
      </div>
    </div>
  );
}
