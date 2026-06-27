import { pluralize, toSnakeCase } from "./blueprint";

export interface SchemaColumn {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  referencesTable?: string;
  /** Hidden diagnostic — first non-null primitive example from payload */
  sampleValue?: string;
}

export interface SchemaTable {
  id: string;
  name: string;
  columns: SchemaColumn[];
}

export interface SchemaRelation {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface BlueprintSchema {
  tables: SchemaTable[];
  relations: SchemaRelation[];
}

function inferType(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  if (Array.isArray(value)) return "array";
  return "string";
}

/** IDs and *_id fields: infer from value; null/unknown defaults to string (alphanumeric / UUID). */
function inferIdLikeType(value: unknown): string {
  if (value === null || value === undefined) return "string";
  return inferType(value);
}

function defaultIdType(obj: Record<string, unknown>): string {
  if (Object.prototype.hasOwnProperty.call(obj, "id")) {
    return inferIdLikeType(obj.id);
  }
  for (const [key, value] of Object.entries(obj)) {
    if (key.endsWith("_id") || key.endsWith("Id")) {
      return inferIdLikeType(value);
    }
  }
  return "string";
}

function primaryKeyType(table: SchemaTable): string {
  const pk = table.columns.find((col) => col.isPrimaryKey);
  return pk?.type ?? "string";
}

function tableNameFromKey(key: string, isRoot: boolean): string {
  if (isRoot && (key === "root" || key === "items")) return "root_models";
  return pluralize(toSnakeCase(key));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isObjectArray(value: unknown): value is Record<string, unknown>[] {
  return Array.isArray(value) && value.some((item) => isObject(item));
}

function formatSampleValue(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "object") return undefined;
  if (typeof value === "string") return value.length > 64 ? `${value.slice(0, 61)}…` : value;
  return String(value);
}

function firstNonNullPrimitive(
  rows: Record<string, unknown>[],
  fieldKey: string
): unknown {
  for (const row of rows) {
    const value = row[fieldKey];
    if (value !== null && value !== undefined && typeof value !== "object") {
      return value;
    }
  }
  return undefined;
}

function mergeObjectArraySamples(
  arr: Record<string, unknown>[]
): Record<string, unknown> {
  const merged: Record<string, unknown> = {};

  for (const item of arr) {
    if (!isObject(item)) continue;

    for (const [key, value] of Object.entries(item)) {
      if (!(key in merged) || merged[key] === null || merged[key] === undefined) {
        if (value !== null && value !== undefined) {
          merged[key] = value;
        } else if (!(key in merged)) {
          merged[key] = value;
        }
        continue;
      }

      if (Array.isArray(value) && Array.isArray(merged[key])) {
        const existing = merged[key] as unknown[];
        const combined = [...existing, ...value].filter(isObject) as Record<
          string,
          unknown
        >[];
        if (combined.length > 0) {
          merged[key] = combined;
        }
        continue;
      }

      if (isObject(value) && isObject(merged[key])) {
        merged[key] = {
          ...(merged[key] as Record<string, unknown>),
          ...value,
        };
      }
    }
  }

  return merged;
}

function structuralSignature(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) {
    const objectRows = value.filter(isObject) as Record<string, unknown>[];
    if (objectRows.length > 0) {
      const merged = mergeObjectArraySamples(objectRows);
      return `array<object:${structuralSignature(merged)}>`;
    }
    return `array<${inferType(value[0])}>`;
  }
  if (!isObject(value)) return inferType(value);

  const parts: string[] = [];
  for (const [key, child] of Object.entries(value).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    parts.push(`${key}:${structuralSignature(child)}`);
  }
  return `{${parts.join(",")}}`;
}

function mergeColumns(existing: SchemaColumn[], incoming: SchemaColumn[]): SchemaColumn[] {
  const map = new Map(existing.map((col) => [col.name, { ...col }]));
  for (const col of incoming) {
    const prev = map.get(col.name);
    if (!prev) {
      map.set(col.name, col);
      continue;
    }
    map.set(col.name, {
      ...prev,
      ...col,
      sampleValue: prev.sampleValue ?? col.sampleValue,
      referencesTable: col.referencesTable ?? prev.referencesTable,
    });
  }
  return [...map.values()];
}

function inferFkTable(columnName: string, tableIds: Set<string>): string | undefined {
  if (!columnName.endsWith("_id")) return undefined;
  const base = columnName.slice(0, -3);
  const candidates = [pluralize(base), base];
  return candidates.find((name) => tableIds.has(name));
}

function resolveForeignKeys(tables: SchemaTable[], tableIds: Set<string>) {
  for (const table of tables) {
    for (const col of table.columns) {
      if (col.isForeignKey && !col.referencesTable) {
        col.referencesTable = inferFkTable(col.name, tableIds);
      }
    }
  }
}

export function parseJsonToSchema(data: unknown): BlueprintSchema {
  const tables: SchemaTable[] = [];
  const relations: SchemaRelation[] = [];
  const tableIds = new Set<string>();
  const structureRegistry = new Map<string, string>();

  function ensureTable(name: string): SchemaTable {
    const existing = tables.find((t) => t.id === name);
    if (existing) return existing;
    const table: SchemaTable = { id: name, name, columns: [] };
    tables.push(table);
    tableIds.add(name);
    return table;
  }

  function registerStructure(
    signature: string,
    tableId: string
  ): string {
    const existing = structureRegistry.get(signature);
    if (existing) return existing;
    structureRegistry.set(signature, tableId);
    return tableId;
  }

  function addRelation(source: string, target: string, label: string) {
    const id = `${source}::${target}::${label}`;
    if (!relations.some((r) => r.id === id)) {
      relations.push({ id, source, target, label });
    }
  }

  function parseObject(
    obj: Record<string, unknown>,
    key: string,
    isRoot: boolean,
    parent?: { tableId: string; fieldKey: string; parentIdType?: string },
    sourceRows?: Record<string, unknown>[]
  ): string {
    const signature = structuralSignature(obj);
    const preferredTableId = tableNameFromKey(key, isRoot);
    const existingByStructure = structureRegistry.get(signature);
    const tableId = existingByStructure ?? preferredTableId;
    registerStructure(signature, tableId);

    const table = ensureTable(tableId);
    const columns: SchemaColumn[] = [];
    const hasIdField = Object.prototype.hasOwnProperty.call(obj, "id");
    const rows = sourceRows ?? [obj];

    if (!hasIdField) {
      columns.push({
        name: "id",
        type: defaultIdType(obj),
        isPrimaryKey: true,
        isForeignKey: false,
        sampleValue: formatSampleValue(firstNonNullPrimitive(rows, "id")),
      });
    }

    if (parent) {
      columns.push({
        name: `${toSnakeCase(parent.fieldKey)}_id`,
        type: parent.parentIdType ?? "string",
        isPrimaryKey: false,
        isForeignKey: true,
        referencesTable: parent.tableId,
        sampleValue: formatSampleValue(
          firstNonNullPrimitive(rows, `${toSnakeCase(parent.fieldKey)}_id`)
        ),
      });
    }

    for (const [fieldKey, value] of Object.entries(obj)) {
      const colName = toSnakeCase(fieldKey);
      const sampleValue = formatSampleValue(firstNonNullPrimitive(rows, fieldKey));

      if (fieldKey === "id") {
        columns.push({
          name: colName,
          type: inferIdLikeType(value),
          isPrimaryKey: true,
          isForeignKey: false,
          sampleValue,
        });
        continue;
      }

      if (colName.endsWith("_id")) {
        columns.push({
          name: colName,
          type: inferIdLikeType(value),
          isPrimaryKey: false,
          isForeignKey: true,
          referencesTable: inferFkTable(colName, tableIds),
          sampleValue,
        });
        continue;
      }

      if (isObject(value)) {
        const childId = parseObject(value, fieldKey, false);
        const childTable = tables.find((t) => t.id === childId);
        columns.push({
          name: `${colName}_id`,
          type: childTable ? primaryKeyType(childTable) : "string",
          isPrimaryKey: false,
          isForeignKey: true,
          referencesTable: childId,
          sampleValue,
        });
        addRelation(tableId, childId, "1:1");
        continue;
      }

      if (isObjectArray(value)) {
        const merged = mergeObjectArraySamples(value);
        const childId = parseObject(merged, fieldKey, false, {
          tableId,
          fieldKey,
          parentIdType: hasIdField ? inferIdLikeType(obj.id) : defaultIdType(obj),
        }, value);
        addRelation(tableId, childId, "1:M");
        continue;
      }

      if (Array.isArray(value)) {
        columns.push({
          name: colName,
          type: "array",
          isPrimaryKey: false,
          isForeignKey: false,
          sampleValue,
        });
        continue;
      }

      columns.push({
        name: colName,
        type: inferType(value),
        isPrimaryKey: false,
        isForeignKey: false,
        sampleValue,
      });
    }

    table.columns = mergeColumns(table.columns, columns);
    return tableId;
  }

  if (Array.isArray(data)) {
    const objectRows = data.filter(isObject) as Record<string, unknown>[];
    if (objectRows.length > 0) {
      const merged = mergeObjectArraySamples(objectRows);
      parseObject(merged, "items", true, undefined, objectRows);
    } else {
      const table = ensureTable("items");
      table.columns = [
        {
          name: "value",
          type: inferType(data[0]),
          isPrimaryKey: false,
          isForeignKey: false,
          sampleValue: formatSampleValue(data[0]),
        },
      ];
    }
  } else if (isObject(data)) {
    parseObject(data, "root", true);
  } else {
    const table = ensureTable("value");
    table.columns = [
      {
        name: "value",
        type: inferType(data),
        isPrimaryKey: false,
        isForeignKey: false,
        sampleValue: formatSampleValue(data),
      },
    ];
  }

  resolveForeignKeys(tables, tableIds);
  return { tables, relations };
}

const NODE_WIDTH = 248;
const ROW_HEIGHT = 26;
const HEADER_HEIGHT = 44;
const TABLE_GAP_X = 140;
const TABLE_GAP_Y = 48;
const CANVAS_PAD = 48;

function estimateTableHeight(table: SchemaTable): number {
  return HEADER_HEIGHT + table.columns.length * ROW_HEIGHT + 12;
}

export function layoutSchemaGraph(
  schema: BlueprintSchema,
  selectedId: string | null
) {
  const { tables, relations } = schema;
  const children = new Map<string, string[]>();
  const hasParent = new Set<string>();

  for (const rel of relations) {
    if (!children.has(rel.source)) children.set(rel.source, []);
    children.get(rel.source)!.push(rel.target);
    hasParent.add(rel.target);
  }

  const roots = tables.filter((t) => !hasParent.has(t.id)).map((t) => t.id);
  const rootIds = roots.length > 0 ? roots : tables.map((t) => t.id);

  const depth = new Map<string, number>();
  const queue = rootIds.map((id) => ({ id, d: 0 }));
  const visited = new Set<string>();

  while (queue.length > 0) {
    const { id, d } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    depth.set(id, d);
    for (const childId of children.get(id) ?? []) {
      queue.push({ id: childId, d: d + 1 });
    }
  }

  for (const table of tables) {
    if (!depth.has(table.id)) depth.set(table.id, 0);
  }

  const byDepth = new Map<number, SchemaTable[]>();
  for (const table of tables) {
    const d = depth.get(table.id) ?? 0;
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d)!.push(table);
  }

  const highlightedIds = new Set<string>();
  if (selectedId) {
    highlightedIds.add(selectedId);
    for (const rel of relations) {
      if (rel.source === selectedId) highlightedIds.add(rel.target);
      if (rel.target === selectedId) highlightedIds.add(rel.source);
    }
  }

  const positions = new Map<string, { x: number; y: number }>();
  const maxDepth = Math.max(...depth.values(), 0);

  for (let d = 0; d <= maxDepth; d++) {
    const row = byDepth.get(d) ?? [];
    let y = CANVAS_PAD;
    const x = CANVAS_PAD + d * (NODE_WIDTH + TABLE_GAP_X);

    for (const table of row) {
      positions.set(table.id, { x, y });
      y += estimateTableHeight(table) + TABLE_GAP_Y;
    }
  }

  const nodes = tables.map((table) => ({
    id: table.id,
    type: "tableNode" as const,
    position: positions.get(table.id) ?? { x: CANVAS_PAD, y: CANVAS_PAD },
    width: NODE_WIDTH,
    height: estimateTableHeight(table),
    data: {
      table,
      selectedId,
      highlighted: highlightedIds.has(table.id),
    },
  }));

  const edges = relations.map((rel) => {
    const active =
      selectedId !== null && (rel.source === selectedId || rel.target === selectedId);
    return {
      id: rel.id,
      source: rel.source,
      target: rel.target,
      sourceHandle: "table-source",
      targetHandle: "table-target",
      type: "smoothstep" as const,
      label: rel.label,
      animated: active,
      style: {
        stroke: active ? "var(--app-accent)" : "var(--studio-edge)",
        strokeWidth: active ? 2 : 1.25,
      },
      labelStyle: {
        fill: active ? "var(--app-accent)" : "var(--app-muted)",
        fontSize: 10,
        fontFamily: "var(--font-geist-mono), monospace",
      },
      labelBgStyle: {
        fill: "var(--app-panel)",
        fillOpacity: 0.92,
      },
    };
  });

  return { nodes, edges };
}
