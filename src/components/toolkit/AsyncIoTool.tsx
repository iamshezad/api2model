"use client";

import { useEffect, useRef, useState } from "react";
import { EditorActions } from "@/components/toolkit/EditorActions";
import { SplitEditors } from "@/components/toolkit/SplitEditors";

type AsyncIoToolProps = {
  mode?: string;
  defaultMode?: string;
  sample?: string;
  /** When mode changes, swap sample if the field still holds the previous sample */
  sampleForMode?: (mode: string) => string;
  placeholder?: string;
  process: (
    input: string,
    mode: string
  ) => Promise<{ output: string; error?: string }>;
  filename?: (mode: string) => string;
  hint?: string;
};

export function AsyncIoTool({
  mode: modeProp,
  defaultMode = "default",
  sample = "",
  sampleForMode,
  placeholder = "Paste input…",
  process,
  filename,
  hint,
}: AsyncIoToolProps) {
  const mode = modeProp ?? defaultMode;
  const initial = sampleForMode?.(mode) ?? sample;
  const [input, setInput] = useState(initial);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const lastSampleRef = useRef(initial);

  useEffect(() => {
    if (!sampleForMode) return;
    const next = sampleForMode(mode);
    // Only auto-replace when user hasn't customized (still on last auto sample)
    if (input === lastSampleRef.current || !input.trim()) {
      setInput(next);
      lastSampleRef.current = next;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: mode-driven sample swap
  }, [mode, sampleForMode]);

  useEffect(() => {
    let cancelled = false;
    setPending(true);
    process(input, mode).then((r) => {
      if (cancelled) return;
      setOutput(r.output);
      setError(r.error);
      setPending(false);
    });
    return () => {
      cancelled = true;
    };
  }, [input, mode, process]);

  const loadSample = () => {
    const next = sampleForMode?.(mode) ?? sample;
    setInput(next);
    lastSampleRef.current = next;
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app px-3 py-2">
        {hint ? (
          <p className="font-sans text-[11px] text-app-muted">{hint}</p>
        ) : null}
        {sample || sampleForMode ? (
          <button
            type="button"
            onClick={loadSample}
            className="ml-auto cursor-pointer rounded-[var(--app-radius-sm)] px-2 py-1 font-sans text-[11px] text-app-muted hover:bg-[color:var(--app-hover)]"
          >
            Load sample
          </button>
        ) : null}
        {pending ? (
          <span className="font-sans text-[11px] text-app-muted">Working…</span>
        ) : null}
      </div>
      {error ? (
        <div
          role="alert"
          className="shrink-0 border-b border-[color:var(--app-danger)]/20 bg-[color:var(--app-danger-soft)] px-4 py-2 font-sans text-xs text-[color:var(--app-danger)]"
        >
          {error}
        </div>
      ) : null}
      <SplitEditors
        input={
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder={placeholder}
            className="console-scroll h-full min-h-[220px] w-full resize-none bg-transparent px-3 py-3 font-mono text-[13px] leading-relaxed text-app-primary outline-none placeholder:text-app-muted lg:min-h-0"
          />
        }
        output={
          <pre className="console-scroll h-full min-h-[220px] overflow-auto whitespace-pre-wrap break-words px-3 py-3 font-mono text-[13px] leading-relaxed text-app-primary lg:min-h-0">
            {output || <span className="text-app-muted">Output appears here</span>}
          </pre>
        }
        inputActions={
          <EditorActions
            onPaste={(text) => setInput(text)}
            onClear={() => setInput("")}
          />
        }
        outputActions={
          <EditorActions
            onCopy={() => output}
            onDownload={
              output
                ? () => ({
                    filename: filename?.(mode) ?? `${mode}.txt`,
                    content: output,
                  })
                : undefined
            }
          />
        }
      />
    </div>
  );
}
