"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processPassword } from "@/lib/tools/password";
import type { ToolProps } from "@/tools/types";

export default function PasswordTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processPassword(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="generate"
      sample="20"
      placeholder="Length (generate/random) or password (strength)"
      process={process}
      filename={() => "secret.txt"}
    />
  );
}
