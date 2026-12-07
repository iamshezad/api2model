export type DiffOp =
  | { type: "add"; path: string; value: unknown }
  | { type: "remove"; path: string; value: unknown }
  | { type: "change"; path: string; from: unknown; to: unknown };

function isObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

export function diffJson(
  left: unknown,
  right: unknown,
  path = "$"
): DiffOp[] {
  const ops: DiffOp[] = [];

  if (Object.is(left, right)) return ops;

  if (Array.isArray(left) && Array.isArray(right)) {
    const max = Math.max(left.length, right.length);
    for (let i = 0; i < max; i++) {
      const p = `${path}[${i}]`;
      if (i >= left.length) ops.push({ type: "add", path: p, value: right[i] });
      else if (i >= right.length)
        ops.push({ type: "remove", path: p, value: left[i] });
      else ops.push(...diffJson(left[i], right[i], p));
    }
    return ops;
  }

  if (isObject(left) && isObject(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of [...keys].sort()) {
      const p = path === "$" ? `$.${key}` : `${path}.${key}`;
      if (!(key in left)) ops.push({ type: "add", path: p, value: right[key] });
      else if (!(key in right))
        ops.push({ type: "remove", path: p, value: left[key] });
      else ops.push(...diffJson(left[key], right[key], p));
    }
    return ops;
  }

  ops.push({ type: "change", path, from: left, to: right });
  return ops;
}

/** Input: two JSON values separated by a line containing only `---` */
export function processJsonDiff(input: string): {
  output: string;
  error?: string;
} {
  const parts = input.split(/\n---\n/);
  if (parts.length < 2) {
    return {
      output: "",
      error:
        "Provide two JSON documents separated by a line with only --- (left above, right below).",
    };
  }
  try {
    const left = JSON.parse(parts[0]!);
    const right = JSON.parse(parts.slice(1).join("\n---\n"));
    const ops = diffJson(left, right);
    if (ops.length === 0) return { output: "No differences." };
    return {
      output: ops
        .map((op) => {
          if (op.type === "add")
            return `+ ${op.path} = ${JSON.stringify(op.value)}`;
          if (op.type === "remove")
            return `- ${op.path} = ${JSON.stringify(op.value)}`;
          return `~ ${op.path}\n    - ${JSON.stringify(op.from)}\n    + ${JSON.stringify(op.to)}`;
        })
        .join("\n"),
    };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
  }
}
