"use client";

import { useMemo } from "react";
import { EmptyView, useParsedJson } from "@/lib/useParsedJson";
import { highlightJsonLines } from "@/lib/jsonHighlight";

export function CodeView() {
  const { data } = useParsedJson();

  const lines = useMemo(() => {
    if (data === null) return [];
    const formatted = JSON.stringify(data, null, 2);
    return highlightJsonLines(formatted);
  }, [data]);

  if (data === null) {
    return <EmptyView message="Parse JSON to view code" />;
  }

  return (
    <div className="flex min-h-0 font-mono text-[13px] leading-[1.625rem]">
      <div
        className="console-scroll shrink-0 border-r border-app bg-app-elevated py-3 pr-2 pl-3 text-right text-[11px] text-app-muted select-none"
        aria-hidden
      >
        {lines.map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <pre className="console-scroll flex-1 overflow-auto py-3 pr-4 pl-3">
        <code>
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}
