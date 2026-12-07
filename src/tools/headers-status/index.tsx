"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processHttpReference } from "@/lib/tools/httpReference";
import type { ToolProps } from "@/tools/types";

export default function HeadersStatusTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processHttpReference(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="status"
      sample="404"
      placeholder="Filter by code, name, or keyword (optional)"
      process={process}
      filename={(m) => `http-${m}.txt`}
    />
  );
}
