"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processPorts } from "@/lib/tools/ports";
import type { ToolProps } from "@/tools/types";

export default function PortsTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processPorts(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="safe"
      sample="5"
      placeholder="How many ports"
      process={process}
      filename={() => "ports.txt"}
    />
  );
}
