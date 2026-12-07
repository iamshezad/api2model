"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processJsonStudio } from "@/lib/tools/jsonStudio";
import type { ToolProps } from "@/tools/types";

const SAMPLE = `{
  "user": { "name": "Ada", "id": 1 },
  "tags": ["dev", "tools"]
}`;

export default function JsonStudioTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processJsonStudio(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="format"
      sample={SAMPLE}
      process={process}
      filename={(m) => `json-${m}.json`}
    />
  );
}
