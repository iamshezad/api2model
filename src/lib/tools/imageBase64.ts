/** Text/data-URI helpers (file pick handled in UI). */
export function processImageBase64(
  input: string,
  mode: string
): { output: string; error?: string } {
  const text = input.trim();
  if (!text) return { output: "" };

  try {
    if (mode === "to-data-uri") {
      // Assume raw base64 + optional mime on first line: image/png\nBASE64
      if (text.includes("\n")) {
        const [mime, ...rest] = text.split("\n");
        const b64 = rest.join("").replace(/\s+/g, "");
        return { output: `data:${mime};base64,${b64}` };
      }
      return { output: `data:application/octet-stream;base64,${text.replace(/\s+/g, "")}` };
    }
    if (mode === "from-data-uri") {
      const m = text.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
      if (!m) return { output: "", error: "Not a data URI." };
      return {
        output: JSON.stringify(
          {
            mime: m[1] || "application/octet-stream",
            base64: !!m[2],
            data: m[3],
          },
          null,
          2
        ),
      };
    }
    if (mode === "strip") {
      const m = text.match(/^data:[^;]+;base64,([\s\S]*)$/);
      return { output: (m?.[1] ?? text).replace(/\s+/g, "") };
    }
    return { output: "", error: `Unknown mode: ${mode}` };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Base64 image tool failed",
    };
  }
}
