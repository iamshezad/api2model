"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processMime } from "@/lib/tools/mime";
import type { ToolProps } from "@/tools/types";

export default function MimeTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processMime(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="lookup"
      sample="json"
      placeholder="Extension (json) or MIME (application/json); empty = full table"
      process={process}
      filename={() => "mime.txt"}
    />
  );
}
