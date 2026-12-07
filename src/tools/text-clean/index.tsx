"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processTextClean } from "@/lib/tools/textClean";
import type { ToolProps } from "@/tools/types";

const SAMPLE = `alpha
bravo
alpha
  
charlie
bravo`;

export default function TextCleanTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processTextClean(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="dedupe"
      sample={SAMPLE}
      process={process}
      filename={(m) => `clean-${m}.txt`}
    />
  );
}
