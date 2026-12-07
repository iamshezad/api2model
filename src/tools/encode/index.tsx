"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processEncode } from "@/lib/tools/encode";
import type { ToolProps } from "@/tools/types";

export default function EncodeTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processEncode(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="base64-encode"
      sample="Hello, developer!"
      process={process}
      filename={(m) => `${m}.txt`}
    />
  );
}
