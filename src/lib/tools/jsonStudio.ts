export type JsonStudioMode =
  | "format"
  | "minify"
  | "validate"
  | "sort-keys"
  | "escape"
  | "unescape"
  | "flatten"
  | "unflatten";

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return Object.keys(obj)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortKeysDeep(obj[key]);
        return acc;
      }, {});
  }
  return value;
}

export function flattenJson(
  value: unknown,
  prefix = "",
  out: Record<string, unknown> = {}
): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj);
    if (keys.length === 0 && prefix) {
      out[prefix] = {};
      return out;
    }
    for (const key of keys) {
      const path = prefix ? `${prefix}.${key}` : key;
      flattenJson(obj[key], path, out);
    }
    return out;
  }
  if (Array.isArray(value)) {
    if (value.length === 0 && prefix) {
      out[prefix] = [];
      return out;
    }
    value.forEach((item, i) => {
      flattenJson(item, prefix ? `${prefix}.${i}` : String(i), out);
    });
    return out;
  }
  if (prefix) out[prefix] = value;
  return out;
}

export function unflattenJson(flat: Record<string, unknown>): unknown {
  const root: Record<string, unknown> = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(".");
    let cur: Record<string, unknown> | unknown[] = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const last = i === parts.length - 1;
      const nextIsIndex = !last && /^\d+$/.test(parts[i + 1] ?? "");
      if (last) {
        if (Array.isArray(cur) && /^\d+$/.test(part)) {
          cur[Number(part)] = value;
        } else {
          (cur as Record<string, unknown>)[part] = value;
        }
      } else {
        const container = Array.isArray(cur)
          ? cur[Number(part)]
          : (cur as Record<string, unknown>)[part];
        if (container == null) {
          const next = nextIsIndex ? [] : {};
          if (Array.isArray(cur) && /^\d+$/.test(part)) {
            cur[Number(part)] = next;
          } else {
            (cur as Record<string, unknown>)[part] = next;
          }
          cur = next as Record<string, unknown> | unknown[];
        } else {
          cur = container as Record<string, unknown> | unknown[];
        }
      }
    }
  }
  return root;
}

export function processJsonStudio(
  input: string,
  mode: string
): { output: string; error?: string } {
  const text = input.trim();
  if (!text) return { output: "" };

  try {
    switch (mode as JsonStudioMode) {
      case "escape":
        return { output: JSON.stringify(input) };
      case "unescape": {
        const parsed = JSON.parse(text);
        if (typeof parsed !== "string") {
          return {
            output: "",
            error: "Unescape expects a JSON string literal (e.g. \"hello\\nworld\").",
          };
        }
        return { output: parsed };
      }
      case "validate": {
        JSON.parse(text);
        return { output: "Valid JSON ✓" };
      }
      case "format": {
        const data = JSON.parse(text);
        return { output: JSON.stringify(data, null, 2) };
      }
      case "minify": {
        const data = JSON.parse(text);
        return { output: JSON.stringify(data) };
      }
      case "sort-keys": {
        const data = JSON.parse(text);
        return { output: JSON.stringify(sortKeysDeep(data), null, 2) };
      }
      case "flatten": {
        const data = JSON.parse(text);
        return { output: JSON.stringify(flattenJson(data), null, 2) };
      }
      case "unflatten": {
        const data = JSON.parse(text);
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          return {
            output: "",
            error: "Unflatten expects a flat object of dot-path keys.",
          };
        }
        return {
          output: JSON.stringify(
            unflattenJson(data as Record<string, unknown>),
            null,
            2
          ),
        };
      }
      default:
        return { output: "", error: `Unknown mode: ${mode}` };
    }
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
  }
}
