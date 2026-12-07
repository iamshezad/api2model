"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processJwt } from "@/lib/tools/jwt";
import type { ToolProps } from "@/tools/types";

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjo0ODAwMDAwMDAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

export default function JwtTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processJwt(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="decode"
      sample={SAMPLE}
      process={process}
      filename={() => "jwt.json"}
    />
  );
}
