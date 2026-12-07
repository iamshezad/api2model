"use client";

import { useEffect, useMemo, useState } from "react";
import { EditorActions } from "@/components/toolkit/EditorActions";
import { SplitEditors } from "@/components/toolkit/SplitEditors";

type SimpleIoToolProps = {
  /** Active mode from ToolShell / URL */
  mode?: string;
  defaultMode?: string;
  sample?: string;
  placeholder?: string;
  process: (input: string, mode: string) => { output: string; error?: string };
  filename?: (mode: string) => string;
  extras?: React.ReactNode;
};

export function SimpleIoTool({
  mode: modeProp,
  defaultMode = "default",
  sample = "",
  placeholder = "Paste input…",
  process,
  filename,
  extras,
}: SimpleIoToolProps) {
  const mode = modeProp ?? defaultMode;
  const [input, setInput] = useState(sample);

  useEffect(() => {
    // Keep sample as initial only; don't wipe user edits on mode change
  }, [mode]);

  const result = useMemo(
    () => process(input, mode),
    [input, mode, process]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app px-3 py-2">
        {extras}
        {sample ? (
          <button
            type="button"
            onClick={() => setInput(sample)}
            className="cursor-pointer rounded-[var(--app-radius-sm)] px-2 py-1 font-sans text-[11px] text-app-muted hover:bg-[color:var(--app-hover)] hover:text-app-secondary"
          >
            Load sample
          </button>
        ) : null}
      </div>

      {result.error ? (
        <div className="shrink-0 border-b border-[color:var(--app-danger)]/20 bg-[color:var(--app-danger-soft)] px-4 py-2 font-sans text-xs text-[color:var(--app-danger)]">
          {result.error}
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
            {result.output || (
              <span className="text-app-muted">Output appears here</span>
            )}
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
            onCopy={() => result.output}
            onDownload={
              result.output
                ? () => ({
                    filename: filename?.(mode) ?? `${mode || "output"}.txt`,
                    content: result.output,
                  })
                : undefined
            }
          />
        }
      />
    </div>
  );
}
