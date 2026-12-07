"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processIds } from "@/lib/tools/ids";
import type { ToolProps } from "@/tools/types";

export default function IdsTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processIds(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="uuid-v4"
      sample="5"
      placeholder="How many IDs to generate (1–100)"
      process={process}
      filename={(m) => `${m}.txt`}
    />
  );
}
