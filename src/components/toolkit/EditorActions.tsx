"use client";

import { ClipboardPaste, Copy, Download, Eraser, Check } from "lucide-react";
import { useState } from "react";

type EditorActionsProps = {
  onPaste?: (text: string) => void;
  onClear?: () => void;
  onCopy?: () => string | undefined;
  onDownload?: () => { filename: string; content: string; mime?: string } | undefined;
  disabled?: boolean;
  className?: string;
};

export function EditorActions({
  onPaste,
  onClear,
  onCopy,
  onDownload,
  disabled = false,
  className = "",
}: EditorActionsProps) {
  const [copied, setCopied] = useState(false);

  const handlePaste = async () => {
    if (!onPaste) return;
    try {
      const text = await navigator.clipboard.readText();
      onPaste(text);
    } catch {
      /* permission denied — ignore */
    }
  };

  const handleCopy = async () => {
    if (!onCopy) return;
    const text = onCopy();
    if (text == null) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const handleDownload = () => {
    if (!onDownload) return;
    const file = onDownload();
    if (!file) return;
    const blob = new Blob([file.content], {
      type: file.mime ?? "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {onPaste && (
        <button
          type="button"
          disabled={disabled}
          onClick={handlePaste}
          className="btn-primary flex items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px] disabled:opacity-40"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          Paste
        </button>
      )}
      {onCopy && (
        <button
          type="button"
          disabled={disabled}
          onClick={handleCopy}
          className="btn-secondary flex items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px] disabled:opacity-40"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-app-accent" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      )}
      {onDownload && (
        <button
          type="button"
          disabled={disabled}
          onClick={handleDownload}
          className="btn-secondary flex items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px] disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </button>
      )}
      {onClear && (
        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          className="btn-secondary flex items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px] disabled:opacity-40"
        >
          <Eraser className="h-3.5 w-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}
