"use client";

import { AppCanvas } from "@/components/layout/AppCanvas";
import type { ToolProps } from "@/tools/types";

/** Existing api2model workspace — fullscreen tool host. */
export default function ApiToModelTool(_props: ToolProps) {
  return <AppCanvas embedded />;
}
