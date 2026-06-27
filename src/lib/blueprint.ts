export type PrimitiveType = "string" | "number" | "boolean" | "null";

export type FieldType = PrimitiveType | "object" | "array";

export interface BlueprintField {
  key: string;
  type: FieldType;
  value?: string | number | boolean | null;
  children?: BlueprintField[];
  arrayItem?: BlueprintField;
}

export interface ParsedBlueprint {
  root: BlueprintField;
}

export function inferType(value: unknown): FieldType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  switch (typeof value) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "object":
      return "object";
    default:
      return "string";
  }
}

export function jsonToBlueprint(data: unknown, key = "root"): BlueprintField {
  const type = inferType(data);

  if (type === "null") {
    return { key, type: "null", value: null };
  }

  if (type === "string" || type === "number" || type === "boolean") {
    return { key, type, value: data as string | number | boolean };
  }

  if (type === "array") {
    const arr = data as unknown[];
    const sample = arr[0];
    const arrayItem = sample !== undefined ? jsonToBlueprint(sample, "item") : undefined;
    return { key, type: "array", arrayItem };
  }

  const obj = data as Record<string, unknown>;
  const children = Object.entries(obj).map(([k, v]) => jsonToBlueprint(v, k));
  return { key, type: "object", children };
}

export function blueprintToJson(field: BlueprintField): unknown {
  switch (field.type) {
    case "null":
      return null;
    case "string":
    case "number":
    case "boolean":
      return field.value ?? null;
    case "array":
      return field.arrayItem ? [blueprintToJson(field.arrayItem)] : [];
    case "object":
      return (field.children ?? []).reduce<Record<string, unknown>>((acc, child) => {
        acc[child.key] = blueprintToJson(child);
        return acc;
      }, {});
    default:
      return null;
  }
}

export function findFieldByPath(
  root: BlueprintField,
  path: string[]
): BlueprintField | null {
  let current: BlueprintField | undefined = root;
  for (const segment of path) {
    if (!current) return null;
    if (current.type === "object" && current.children) {
      current = current.children.find((c) => c.key === segment);
    } else if (current.type === "array" && segment === "item" && current.arrayItem) {
      current = current.arrayItem;
    } else {
      return null;
    }
  }
  return current ?? null;
}

export function renameKeyInBlueprint(
  root: BlueprintField,
  path: string[],
  newKey: string
): BlueprintField {
  if (path.length === 0) return root;

  const clone = structuredClone(root);

  if (path.length === 1) {
    const targetKey = path[0];
    const parent = findParent(clone, path);
    if (parent?.children) {
      const field = parent.children.find((c) => c.key === targetKey);
      if (field) field.key = newKey;
    }
    return clone;
  }

  const parentPath = path.slice(0, -1);
  const parent = findFieldByPath(clone, parentPath);
  if (parent?.children) {
    const field = parent.children.find((c) => c.key === path[path.length - 1]);
    if (field) field.key = newKey;
  } else if (parent?.type === "array" && parent.arrayItem && path[path.length - 1] === "item") {
    parent.arrayItem.key = newKey;
  }

  return clone;
}

function findParent(root: BlueprintField, path: string[]): BlueprintField | null {
  if (path.length <= 1) {
    if (root.type === "object") return root;
    return null;
  }
  return findFieldByPath(root, path.slice(0, -1));
}

export function toCamelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c: string) => (c ? c.toUpperCase() : ""))
    .replace(/^(.)/, (m) => m.toLowerCase());
}

export function toPascalCase(str: string): string {
  const camel = toCamelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

export function toSnakeCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "_$1")
    .replace(/[-\s]+/g, "_")
    .toLowerCase()
    .replace(/^_/, "");
}

export function pluralize(name: string): string {
  if (name.endsWith("s")) return name;
  if (name.endsWith("y") && !name.endsWith("ay") && !name.endsWith("ey")) {
    return name.slice(0, -1) + "ies";
  }
  return name + "s";
}

export function swiftType(field: BlueprintField): string {
  switch (field.type) {
    case "string":
      return "String";
    case "number":
      return Number.isInteger(field.value as number) ? "Int" : "Double";
    case "boolean":
      return "Bool";
    case "null":
      return "String?";
    case "array":
      return field.arrayItem
        ? `[${swiftType(field.arrayItem)}]`
        : "[AnyCodable]";
    case "object":
      return toPascalCase(field.key || "NestedObject");
    default:
      return "String";
  }
}

export function kotlinType(field: BlueprintField): string {
  switch (field.type) {
    case "string":
      return "String";
    case "number":
      return Number.isInteger(field.value as number) ? "Int" : "Double";
    case "boolean":
      return "Boolean";
    case "null":
      return "String?";
    case "array":
      return field.arrayItem
        ? `List<${kotlinType(field.arrayItem)}>`
        : "List<String>";
    case "object":
      return toPascalCase(field.key || "NestedObject");
    default:
      return "String";
  }
}

export function tsType(field: BlueprintField): string {
  switch (field.type) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "null":
      return "null";
    case "array":
      return field.arrayItem ? `${tsType(field.arrayItem)}[]` : "unknown[]";
    case "object":
      return toPascalCase(field.key || "NestedObject");
    default:
      return "unknown";
  }
}

export function zodType(field: BlueprintField): string {
  switch (field.type) {
    case "string":
      return "z.string()";
    case "number":
      return "z.number()";
    case "boolean":
      return "z.boolean()";
    case "null":
      return "z.null()";
    case "array":
      return field.arrayItem
        ? `z.array(${zodType(field.arrayItem)})`
        : "z.array(z.unknown())";
    case "object":
      return `${toPascalCase(field.key || "NestedObject")}Schema`;
    default:
      return "z.unknown()";
  }
}

export function sqlType(field: BlueprintField): string {
  switch (field.type) {
    case "string":
      return "TEXT";
    case "number":
      return Number.isInteger(field.value as number) ? "INTEGER" : "REAL";
    case "boolean":
      return "BOOLEAN";
    case "null":
      return "TEXT";
    case "array":
      return "JSONB";
    case "object":
      return "INTEGER";
    default:
      return "TEXT";
  }
}
