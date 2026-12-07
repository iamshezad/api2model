"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processTimestamp } from "@/lib/tools/timestamp";
import type { ToolProps } from "@/tools/types";

export default function TimestampTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processTimestamp(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="convert"
      sample="now"
      placeholder="now | unix seconds/ms | ISO date"
      process={process}
      filename={() => "timestamp.json"}
    />
  );
}
