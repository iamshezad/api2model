"use client";

import { useCallback } from "react";
import { SimpleIoTool } from "@/components/toolkit/SimpleIoTool";
import { processTextDiff } from "@/lib/tools/textDiff";
import type { ToolProps } from "@/tools/types";

const SAMPLE = `line one
line two
line three
---
line one
line 2
line three
line four`;

export default function TextDiffTool(_props: ToolProps) {
  const process = useCallback((input: string) => processTextDiff(input), []);
  return (
    <SimpleIoTool
      defaultMode="diff"
      sample={SAMPLE}
      placeholder={"left\n---\nright"}
      process={process}
      filename={() => "diff.txt"}
    />
  );
}
