"use client";

import { useCallback } from "react";
import { AsyncIoTool } from "@/components/toolkit/AsyncIoTool";
import { processHashAsync, processHashSyncHint } from "@/lib/tools/hash";
import type { ToolProps } from "@/tools/types";

function sampleForMode(mode: string): string {
  if (mode.startsWith("hmac")) {
    return "super-secret\n\napi2model";
  }
  return "api2model";
}

export default function HashTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processHashAsync(input, m),
    []
  );
  const m = mode ?? "sha-256";
  return (
    <AsyncIoTool
      mode={mode}
      defaultMode="sha-256"
      sampleForMode={sampleForMode}
      process={process}
      hint={processHashSyncHint(m)}
      filename={(x) => `${x}.txt`}
    />
  );
}
