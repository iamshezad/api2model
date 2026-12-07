"use client";

import { useCallback, useState } from "react";
import {
  Brackets,
  Box,
  Hash,
  ToggleLeft,
  Type,
  ChevronRight,
  ChevronDown,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { EmptyView } from "@/lib/useParsedJson";
import type { BlueprintField, FieldType } from "@/lib/blueprint";

const TYPE_STYLES: Record<
  FieldType,
  { label: string; className: string; icon: React.ReactNode }
> = {
  string: {
    label: "String",
    className: "bg-sky-500/10 text-sky-500 ring-sky-500/20 dark:text-sky-400",
    icon: <Type className="h-2.5 w-2.5" />,
  },
  number: {
    label: "Number",
    className: "bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:text-violet-400",
    icon: <Hash className="h-2.5 w-2.5" />,
  },
  boolean: {
    label: "Boolean",
    className: "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400",
    icon: <ToggleLeft className="h-2.5 w-2.5" />,
  },
  null: {
    label: "Null",
    className: "bg-[color:var(--app-hover)] text-app-muted ring-[color:var(--app-border)]",
    icon: <span className="text-[8px]">∅</span>,
  },
  array: {
    label: "Array",
    className: "bg-[color:var(--app-success-soft)] text-[color:var(--app-success)] ring-[color:var(--app-success)]/20",
    icon: <Brackets className="h-2.5 w-2.5" />,
  },
  object: {
    label: "Object",
    className: "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-400",
    icon: <Box className="h-2.5 w-2.5" />,
  },
};

export function FormView() {
  const parsedBlueprint = useAppStore((s) => s.parsedBlueprint);

  if (!parsedBlueprint) {
    return <EmptyView message="Parse JSON to view blueprint" />;
  }

  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-end">
        <span className="font-mono text-[10px] text-app-muted">click key to rename</span>
      </div>
      <TreeNode field={parsedBlueprint.root} path={[]} depth={0} isRoot />
    </div>
  );
}

function TreeNode({
  field,
  path,
  depth,
  isRoot = false,
}: {
  field: BlueprintField;
  path: string[];
  depth: number;
  isRoot?: boolean;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const renameKey = useAppStore((s) => s.renameKey);

  const hasChildren =
    (field.type === "object" && (field.children?.length ?? 0) > 0) ||
    (field.type === "array" && field.arrayItem);

  const style = TYPE_STYLES[field.type];

  return (
    <div className="select-none">
      <div
        className="group flex items-center gap-1.5 rounded-md py-0.5 pr-2 hover:bg-app-elevated/80"
        style={{ paddingLeft: depth * 16 }}
      >
        <button
          type="button"
          onClick={() => hasChildren && setExpanded(!expanded)}
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-app-muted ${
            hasChildren ? "hover:text-app-primary" : "invisible"
          }`}
        >
          {expanded ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )}
        </button>

        {!isRoot && field.key !== "item" && (
          <EditableKey
            key={`${path.join(".")}-${field.key}`}
            keyName={field.key}
            path={path}
            onRename={renameKey}
          />
        )}

        {field.key === "item" && (
          <span className="font-mono text-[10px] text-app-muted">[item]</span>
        )}

        {isRoot && (
          <span className="font-mono text-xs text-app-secondary">root</span>
        )}

        <TypeBadge style={style} />

        {field.type !== "object" && field.type !== "array" && (
          <span className="truncate font-mono text-[11px] text-app-secondary">
            {formatPreview(field)}
          </span>
        )}

        {field.type === "array" && field.arrayItem && (
          <span className="font-mono text-[10px] text-app-muted">
            [{field.arrayItem.type}]
          </span>
        )}

        {field.type === "object" && field.children && (
          <span className="font-mono text-[10px] text-app-muted">
            {field.children.length} keys
          </span>
        )}
      </div>

      {expanded && field.type === "object" && field.children?.map((child) => (
        <TreeNode
          key={`${path.join(".")}.${child.key}`}
          field={child}
          path={[...path, child.key]}
          depth={depth + 1}
        />
      ))}

      {expanded && field.type === "array" && field.arrayItem && (
        <TreeNode
          field={field.arrayItem}
          path={[...path, "item"]}
          depth={depth + 1}
        />
      )}
    </div>
  );
}

function EditableKey({
  keyName,
  path,
  onRename,
}: {
  keyName: string;
  path: string[];
  onRename: (path: string[], newKey: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(keyName);

  const commit = useCallback(() => {
    if (draft.trim() && draft !== keyName) {
      onRename(path, draft);
    }
    setEditing(false);
  }, [draft, keyName, path, onRename]);

  const cancel = useCallback(() => {
    setDraft(keyName);
    setEditing(false);
  }, [keyName]);

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") cancel();
          }}
          className="w-28 rounded border border-[color:var(--app-accent)]/30 bg-app-panel px-1.5 py-0.5 font-mono text-xs text-app-primary focus:outline-none focus:ring-1 focus:ring-[color:var(--app-accent)]/40"
        />
        <button type="button" onClick={commit} className="text-app-accent">
          <Check className="h-3 w-3" />
        </button>
        <button type="button" onClick={cancel} className="text-app-muted">
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="flex items-center gap-1 rounded px-1 font-mono text-xs text-app-primary transition-colors hover:bg-app-elevated hover:text-app-accent"
    >
      {keyName}
      <Pencil className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-50" />
    </button>
  );
}

function TypeBadge({
  style,
}: {
  style: (typeof TYPE_STYLES)[FieldType];
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ring-1 ${style.className}`}
    >
      {style.icon}
      {style.label}
    </span>
  );
}

function formatPreview(field: BlueprintField): string {
  if (field.type === "string") {
    const v = String(field.value ?? "");
    return v.length > 32 ? `"${v.slice(0, 32)}…"` : `"${v}"`;
  }
  if (field.type === "number" || field.type === "boolean") {
    return String(field.value);
  }
  if (field.type === "null") return "null";
  return "";
}
