"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processLorem } from "@/lib/tools/lorem";
import type { ToolProps } from "@/tools/types";

export default function LoremTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processLorem(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="paragraphs"
      sample="3"
      placeholder="Count"
      process={process}
      filename={() => "lorem.txt"}
    />
  );
}
