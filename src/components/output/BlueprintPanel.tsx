"use client";

import { useEffect, useRef, useState } from "react";
import {
  Code2,
  LayoutList,
  FileText,
  GitBranch,
  Network,
  Apple,
  Smartphone,
  Globe,
  Database,
  ChevronDown,
} from "lucide-react";
import { TreeView } from "@/components/output/views/TreeView";
import { CodeView } from "@/components/output/views/CodeView";
import { FormView } from "@/components/output/views/FormView";
import { TextView } from "@/components/output/views/TextView";
import { BlueprintStudio } from "@/components/output/BlueprintStudio";
import { ModelFactoryModal } from "@/components/output/ModelFactoryModal";
import { useAppStore } from "@/store/useAppStore";

type BlueprintView = "code" | "form" | "text" | "tree" | "blueprint";
type Platform = "ios" | "android" | "web" | "database";

const VIEWS: { id: BlueprintView; label: string; icon: React.ReactNode }[] = [
  { id: "code", label: "Code", icon: <Code2 className="h-3.5 w-3.5" /> },
  { id: "form", label: "Form", icon: <LayoutList className="h-3.5 w-3.5" /> },
  { id: "text", label: "Text", icon: <FileText className="h-3.5 w-3.5" /> },
  { id: "tree", label: "Tree", icon: <GitBranch className="h-3.5 w-3.5" /> },
  { id: "blueprint", label: "Blueprint", icon: <Network className="h-3.5 w-3.5" /> },
];

const PLATFORMS: { id: Platform; label: string; icon: React.ReactNode }[] = [
  { id: "ios", label: "iOS (Swift)", icon: <Apple className="h-3.5 w-3.5" /> },
  { id: "android", label: "Android (Kotlin)", icon: <Smartphone className="h-3.5 w-3.5" /> },
  { id: "web", label: "Web (TypeScript / Zod)", icon: <Globe className="h-3.5 w-3.5" /> },
  { id: "database", label: "SQL Schema", icon: <Database className="h-3.5 w-3.5" /> },
];

function GenerateMenu({
  disabled,
  onSelect,
}: {
  disabled: boolean;
  onSelect: (platform: Platform) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Generate platform models from JSON"
        className="btn-secondary group flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[10px] transition-all hover:border-[color:var(--app-accent)] hover:text-app-accent disabled:cursor-not-allowed disabled:opacity-30"
      >
        Generate
        <ChevronDown
          className={`h-2.5 w-2.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : "opacity-60 group-hover:opacity-100"
          }`}
        />
      </button>

      <div
        role="menu"
        className={`absolute top-[calc(100%+4px)] right-0 z-50 min-w-[200px] origin-top-right overflow-hidden rounded-lg border border-app bg-app-panel shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition-all duration-200 ease-out ${
          open && !disabled
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <p className="border-b border-app px-3 py-2 font-mono text-[9px] leading-relaxed text-app-muted">
          Generate typed models from your JSON
        </p>
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSelect(p.id);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 font-mono text-[10px] text-app-secondary transition-colors hover:bg-app-elevated hover:text-app-primary"
          >
            {p.icon}
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BlueprintPanel() {
  const [view, setView] = useState<BlueprintView>("tree");
  const [modalPlatform, setModalPlatform] = useState<Platform | null>(null);
  const parsedBlueprint = useAppStore((s) => s.parsedBlueprint);

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-app px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] transition-all ${
                  view === v.id ? "tab-active ring-1 ring-[color:var(--app-border)]" : "tab-inactive"
                }`}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>

          <GenerateMenu
            disabled={!parsedBlueprint}
            onSelect={setModalPlatform}
          />
        </div>

        <div
          className={`min-h-0 flex-1 ${
            view === "blueprint" ? "overflow-hidden" : "console-scroll overflow-auto"
          }`}
        >
          {view === "code" && <CodeView />}
          {view === "form" && <FormView />}
          {view === "text" && <TextView />}
          {view === "tree" && <TreeView />}
          {view === "blueprint" && <BlueprintStudio />}
        </div>
      </div>

      <ModelFactoryModal
        platform={modalPlatform}
        onClose={() => setModalPlatform(null)}
      />
    </>
  );
}
