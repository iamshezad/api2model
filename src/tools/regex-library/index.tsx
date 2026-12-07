"use client";

import { useMemo, useState } from "react";
import { EditorActions } from "@/components/toolkit/EditorActions";
import { REGEX_LIBRARY, processRegex } from "@/lib/tools/regex";
import type { ToolProps } from "@/tools/types";

export default function RegexLibraryTool(_props: ToolProps) {
  const [id, setId] = useState(REGEX_LIBRARY[0]!.id);
  const item = REGEX_LIBRARY.find((r) => r.id === id) ?? REGEX_LIBRARY[0]!;
  const bundle = `/${item.pattern}/${item.flags}\n\n${item.sample}`;
  const result = useMemo(
    () => processRegex(bundle, "match"),
    [bundle]
  );

  return (
    <div className="console-scroll flex h-full flex-col gap-3 overflow-auto p-4">
      <div className="flex flex-wrap gap-1.5">
        {REGEX_LIBRARY.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setId(r.id)}
            className={`rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] font-medium ${
              id === r.id ? "tab-active" : "tab-inactive"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div className="rounded-[var(--app-radius)] border border-app bg-app-panel p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <code className="font-mono text-[12px] text-app-accent">
            /{item.pattern}/{item.flags}
          </code>
          <EditorActions onCopy={() => bundle} />
        </div>
        <p className="font-sans text-[12px] text-app-muted">Sample subject</p>
        <pre className="mt-1 font-mono text-[12px] text-app-secondary">{item.sample}</pre>
      </div>
      <div className="min-h-0 flex-1 rounded-[var(--app-radius)] border border-app bg-app-panel p-3">
        <p className="mb-2 font-sans text-[12px] font-medium text-app-secondary">
          Live match
        </p>
        {result.error ? (
          <p className="text-[color:var(--app-danger)]">{result.error}</p>
        ) : (
          <pre className="console-scroll overflow-auto whitespace-pre-wrap font-mono text-[12px] text-app-primary">
            {result.output}
          </pre>
        )}
      </div>
    </div>
  );
}
