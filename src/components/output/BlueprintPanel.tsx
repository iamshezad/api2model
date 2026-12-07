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
        className="btn-primary group flex items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-3 py-1.5 font-sans text-[12px] transition-all disabled:cursor-not-allowed disabled:opacity-30"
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
        className={`absolute top-[calc(100%+4px)] right-0 z-50 min-w-[220px] origin-top-right overflow-hidden rounded-[var(--app-radius)] border border-app bg-app-panel shadow-[var(--app-shadow-lg)] transition-all duration-200 ease-out ${
          open && !disabled
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <p className="border-b border-app px-3 py-2.5 font-sans text-[11px] leading-relaxed text-app-muted">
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
            className="flex w-full items-center gap-2.5 px-3 py-2.5 font-sans text-[12px] text-app-secondary transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary"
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-app bg-app-panel px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] font-medium transition-all ${
                  view === v.id ? "tab-active" : "tab-inactive"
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
