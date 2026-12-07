function pad(n: number, w = 2): string {
  return String(n).padStart(w, "0");
}

function formatParts(d: Date) {
  return {
    iso: d.toISOString(),
    utc: d.toUTCString(),
    local: d.toString(),
    unixSeconds: Math.floor(d.getTime() / 1000),
    unixMillis: d.getTime(),
    year: d.getUTCFullYear(),
    month: pad(d.getUTCMonth() + 1),
    day: pad(d.getUTCDate()),
    hours: pad(d.getUTCHours()),
    minutes: pad(d.getUTCMinutes()),
    seconds: pad(d.getUTCSeconds()),
  };
}

export function parseTimestampInput(input: string): Date {
  const t = input.trim();
  if (!t || t === "now") return new Date();
  if (/^-?\d+$/.test(t)) {
    const n = Number(t);
    // 10-digit ≈ seconds, 13-digit ≈ millis
    if (Math.abs(n) < 1e11) return new Date(n * 1000);
    return new Date(n);
  }
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) throw new Error("Unrecognized date/time.");
  return d;
}

export function processTimestamp(
  input: string,
  mode: string
): { output: string; error?: string } {
  try {
    const value = input.trim() || "now";
    const d = parseTimestampInput(value);
    const parts = formatParts(d);

    if (mode === "convert" || mode === "all") {
      return {
        output: JSON.stringify(
          {
            input: value,
            ...parts,
            relativeFromNowSeconds: Math.round((d.getTime() - Date.now()) / 1000),
          },
          null,
          2
        ),
      };
    }
    if (mode === "unix") return { output: String(parts.unixSeconds) };
    if (mode === "millis") return { output: String(parts.unixMillis) };
    if (mode === "iso") return { output: parts.iso };
    return { output: "", error: `Unknown mode: ${mode}` };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid timestamp",
    };
  }
}
