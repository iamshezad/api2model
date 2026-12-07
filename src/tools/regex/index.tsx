"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processRegex } from "@/lib/tools/regex";
import type { ToolProps } from "@/tools/types";

const SAMPLE = `/\\b\\w+@\\w+\\.\\w+\\b/gi

Contact ada@example.com or team@api2model.dev`;

export default function RegexTool({ mode }: ToolProps) {
  const process = useCallback(
    (input: string, m: string) => processRegex(input, m),
    []
  );
  return (
    <SimpleIoTool
      mode={mode}
      defaultMode="match"
      sample={SAMPLE}
      placeholder={" /pattern/flags\\n\\nsubject text\\n---\\nreplacement (replace mode)"}
      process={process}
      filename={() => "regex-result.txt"}
      extras={
        <p className="font-sans text-[11px] text-app-muted">
          Line 1: /pattern/flags · blank line · subject. Replace mode: add --- then replacement.
        </p>
      }
    />
  );
}
