"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processTextStats } from "@/lib/tools/textStats";
import type { ToolProps } from "@/tools/types";

export default function TextStatsTool(_props: ToolProps) {
  const process = useCallback((input: string) => processTextStats(input), []);
  return (
    <SimpleIoTool
      defaultMode="stats"
      sample={"Hello world.\n\nSecond paragraph."}
      process={process}
      filename={() => "text-stats.json"}
    />
  );
}
