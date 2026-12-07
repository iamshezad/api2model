"use client";

import { useEffect, useState, type ComponentType } from "react";
import { useSearchParams } from "next/navigation";
import { getTool } from "@/tools/registry";
import type { ToolDefinition, ToolProps } from "@/tools/types";
import { ToolShell } from "@/components/toolkit/ToolShell";
import { ToolkitShell } from "@/components/toolkit/ToolkitShell";
import { useToolkitStore } from "@/store/useToolkitStore";

type ToolHostProps = {
  slug: string;
};

export function ToolHost({ slug }: ToolHostProps) {
  const tool = getTool(slug);
  if (!tool) {
    return (
      <div className="flex h-screen items-center justify-center bg-app font-sans text-sm text-app-muted">
        Tool not found
      </div>
    );
  }

  return <ToolHostInner tool={tool} />;
}

function ToolHostInner({ tool }: { tool: ToolDefinition }) {
  const searchParams = useSearchParams();
  const recordRecent = useToolkitStore((s) => s.recordRecent);
  const lastModes = useToolkitStore((s) => s.lastModes);
  const setLastMode = useToolkitStore((s) => s.setLastMode);

  const modeFromUrl = searchParams.get("mode") ?? undefined;
  const initialMode =
    modeFromUrl ??
    lastModes[tool.id] ??
    tool.modes?.[0]?.id;

  const [mode, setMode] = useState(initialMode);
  const [Comp, setComp] = useState<ComponentType<ToolProps> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecent(tool.id);
  }, [tool.id, recordRecent]);

  useEffect(() => {
    let cancelled = false;
    setComp(null);
    setError(null);
    tool
      .load()
      .then((mod) => {
        if (!cancelled) setComp(() => mod.default);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load tool");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [tool]);

  const handleModeChange = (next: string) => {
    setMode(next);
    setLastMode(tool.id, next);
    const url = new URL(window.location.href);
    url.searchParams.set("mode", next);
    window.history.replaceState({}, "", url.pathname + url.search);
  };

  const body = error ? (
    <div className="flex h-full items-center justify-center p-6 font-sans text-sm text-[color:var(--app-danger)]">
      {error}
    </div>
  ) : !Comp ? (
    <div className="flex h-full items-center justify-center p-6 font-sans text-sm text-app-muted">
      Loading tool…
    </div>
  ) : tool.fullscreen ? (
    <Comp mode={mode} />
  ) : (
    <ToolShell tool={tool} mode={mode} onModeChange={handleModeChange}>
      <Comp mode={mode} />
    </ToolShell>
  );

  return (
    <ToolkitShell
      // Tool identity lives in ToolShell / AppCanvas — never duplicate titles here.
      hideMainHeader
      utilityBar={!tool.fullscreen}
    >
      {body}
    </ToolkitShell>
  );
}
