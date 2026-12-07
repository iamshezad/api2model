"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processJsonDiff } from "@/lib/tools/jsonDiff";
import type { ToolProps } from "@/tools/types";

const SAMPLE = `{
  "a": 1,
  "b": "x"
}
---
{
  "a": 2,
  "c": true
}`;

export default function JsonDiffTool(_props: ToolProps) {
  const process = useCallback(
    (input: string) => processJsonDiff(input),
    []
  );
  return (
    <SimpleIoTool
      defaultMode="diff"
      sample={SAMPLE}
      placeholder="Left JSON\n---\nRight JSON"
      process={process}
      filename={() => "json-diff.txt"}
    />
  );
}
