"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processUrl } from "@/lib/tools/urlToolkit";
import type { ToolProps } from "@/tools/types";

export default function UrlTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processUrl(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="parse"
      sample="https://example.com/path?utm_source=x&id=1#hash"
      process={process}
      filename={() => "url.txt"}
    />
  );
}
