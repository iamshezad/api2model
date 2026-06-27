"use client";

import { EmptyView, useParsedJson } from "@/lib/useParsedJson";

export function TextView() {
  const { data } = useParsedJson();

  if (data === null) {
    return <EmptyView message="Parse JSON to view text" />;
  }

  const text = JSON.stringify(data, null, 2);

  return (
    <pre className="console-scroll h-full overflow-auto p-4 font-mono text-[13px] leading-relaxed text-app-primary whitespace-pre-wrap break-words">
      {text}
    </pre>
  );
}
