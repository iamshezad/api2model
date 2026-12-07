"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processCase } from "@/lib/tools/caseConvert";
import type { ToolProps } from "@/tools/types";

export default function CaseTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processCase(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="camel"
      sample="API to model helper"
      process={process}
      filename={(m) => `case-${m}.txt`}
    />
  );
}
