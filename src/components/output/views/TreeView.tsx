"use client";

import { useCallback, useState } from "react";
import { ChevronRight, ChevronDown, Pencil, Check, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { EmptyView, useParsedJson, formatValuePreview } from "@/lib/useParsedJson";

export function TreeView() {
  const { data } = useParsedJson();

  if (data === null) {
    return <EmptyView message="Parse JSON to view tree" />;
  }

  return (
    <div className="p-2">
      <table className="w-full border-collapse font-mono text-xs">
        <thead>
          <tr className="border-b border-app text-left text-[10px] uppercase tracking-wider text-app-muted">
            <th className="px-3 py-2 font-medium">Property</th>
            <th className="px-3 py-2 font-medium">Value</th>
          </tr>
        </thead>
        <tbody>
          <TreeRow label="root" value={data} path={[]} depth={0} isRoot />
        </tbody>
      </table>
    </div>
  );
}

function TreeRow({
  label,
  value,
  path,
  depth,
  isRoot = false,
}: {
  label: string;
  value: unknown;
  path: string[];
  depth: number;
  isRoot?: boolean;
}) {
  const isNested =
    (typeof value === "object" && value !== null) || Array.isArray(value);
  const [expanded, setExpanded] = useState(false);

  const entries = isNested
    ? Array.isArray(value)
      ? value.map((item, i) => ({ key: `[${i}]`, val: item, pathKey: String(i) }))
      : Object.entries(value as Record<string, unknown>).map(([k, val]) => ({
          key: k,
          val,
          pathKey: k,
        }))
    : [];

  return (
    <>
      <tr className="group border-b border-app-subtle hover:bg-app-elevated/60">
        <td className="px-3 py-1.5 align-top" style={{ paddingLeft: 12 + depth * 18 }}>
          <div className="flex items-center gap-1">
            {isNested ? (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex h-4 w-4 shrink-0 items-center justify-center text-app-muted hover:text-app-primary"
              >
                {expanded ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>
            ) : (
              <span className="inline-block w-4" />
            )}

            {!isRoot && label !== "item" && !label.startsWith("[") ? (
              <EditableKey keyName={label} path={path} />
            ) : (
              <span className={`${isRoot ? "text-app-secondary" : "json-key"}`}>
                {label}
              </span>
            )}
          </div>
        </td>
        <td className="px-3 py-1.5 align-top">
          {isNested ? (
            <span className="text-app-secondary">
              {Array.isArray(value)
                ? `Array (${(value as unknown[]).length} items)`
                : `Object (${entries.length} properties)`}
            </span>
          ) : (
            <PrimitiveValue value={value} />
          )}
        </td>
      </tr>

      {expanded &&
        entries.map(({ key, val, pathKey }) => (
          <TreeRow
            key={[...path, pathKey].join(".")}
            label={key}
            value={val}
            path={[...path, pathKey]}
            depth={depth + 1}
          />
        ))}
    </>
  );
}

function PrimitiveValue({ value }: { value: unknown }) {
  if (value === null) return <span className="json-null">null</span>;
  if (typeof value === "string")
    return (
      <span className="json-string break-all">
        &quot;{value.length > 120 ? `${value.slice(0, 120)}…` : value}&quot;
      </span>
    );
  if (typeof value === "number")
    return <span className="json-number">{value}</span>;
  if (typeof value === "boolean")
    return <span className="json-boolean">{String(value)}</span>;
  return <span className="text-app-secondary">{formatValuePreview(value)}</span>;
}

function EditableKey({
  keyName,
  path,
}: {
  keyName: string;
  path: string[];
}) {
  const renameKey = useAppStore((s) => s.renameKey);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(keyName);

  const commit = useCallback(() => {
    if (draft.trim() && draft !== keyName) {
      renameKey(path, draft);
    }
    setEditing(false);
  }, [draft, keyName, path, renameKey]);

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
          className="w-32 rounded border border-app bg-app-panel px-1.5 py-0.5 text-xs text-app-primary focus:outline-none focus:ring-1 focus:ring-[color:var(--app-accent)]"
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
      className="flex items-center gap-1 rounded px-0.5 json-key hover:underline"
      title="Click to rename"
    >
      {keyName}
      <Pencil className="h-2.5 w-2.5 opacity-0 group-hover:opacity-40" />
    </button>
  );
}
