"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processBasicAuth } from "@/lib/tools/basicAuth";
import type { ToolProps } from "@/tools/types";

export default function BasicAuthTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processBasicAuth(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="encode"
      sample="ada:s3cret"
      placeholder="user:password  or  Authorization: Basic …"
      process={process}
      filename={() => "basic-auth.txt"}
    />
  );
}
