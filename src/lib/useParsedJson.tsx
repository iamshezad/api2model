"use client";

import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { parseJsonWithDetails } from "@/lib/jsonParse";

export function useParsedJson() {
  const rawJson = useAppStore((s) => s.rawJson);

  return useMemo(() => {
    if (!rawJson.trim()) return { data: null as unknown, error: null as string | null };
    const outcome = parseJsonWithDetails(rawJson);
    if (!outcome.success) return { data: null, error: outcome.message };
    return { data: outcome.data, error: null };
  }, [rawJson]);
}

export function EmptyView({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center font-mono text-xs text-app-secondary">
      {message}
    </div>
  );
}

export function formatValuePreview(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") {
    const v = value.length > 64 ? `${value.slice(0, 64)}…` : value;
    return `"${v}"`;
  }
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `Array[${value.length}]`;
  if (typeof value === "object") return `Object{${Object.keys(value as object).length}}`;
  return String(value);
}

export function valueTypeLabel(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
