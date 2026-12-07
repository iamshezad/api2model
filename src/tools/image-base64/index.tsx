"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { EditorActions } from "@/components/toolkit/EditorActions";
import { SplitEditors } from "@/components/toolkit/SplitEditors";
import { processImageBase64 } from "@/lib/tools/imageBase64";
import type { ToolProps } from "@/tools/types";

export default function ImageBase64Tool({ mode }: ToolProps) {
  const activeMode = mode ?? "from-data-uri";
  const [input, setInput] = useState("data:text/plain;base64,SGVsbG8=");
  const fileRef = useRef<HTMLInputElement>(null);

  const result = useMemo(
    () => processImageBase64(input, activeMode),
    [input, activeMode]
  );

  const onFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => setInput(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app px-3 py-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,*/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-secondary rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px]"
        >
          Encode file…
        </button>
        <p className="font-sans text-[11px] text-app-muted">
          File loads as a data URI into the input.
        </p>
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
            className="console-scroll h-full min-h-[220px] w-full resize-none bg-transparent px-3 py-3 font-mono text-[13px] leading-relaxed text-app-primary outline-none lg:min-h-0"
          />
        }
        output={
          <pre className="console-scroll h-full min-h-[220px] overflow-auto whitespace-pre-wrap break-words px-3 py-3 font-mono text-[13px] text-app-primary lg:min-h-0">
            {result.output || (
              <span className="text-app-muted">Output appears here</span>
            )}
          </pre>
        }
        inputActions={
          <EditorActions
            onPaste={(t) => setInput(t)}
            onClear={() => setInput("")}
          />
        }
        outputActions={
          <EditorActions
            onCopy={() => result.output}
            onDownload={
              result.output
                ? () => ({
                    filename: "image-base64.txt",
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
