export function processTextClean(
  input: string,
  mode: string
): { output: string; error?: string } {
  if (!input && mode !== "visualize") return { output: "" };
  const lines = input.split("\n");

  switch (mode) {
    case "trim-lines":
      return { output: lines.map((l) => l.trimEnd()).join("\n").trim() };
    case "dedupe": {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const line of lines) {
        if (seen.has(line)) continue;
        seen.add(line);
        out.push(line);
      }
      return { output: out.join("\n") };
    }
    case "sort-asc":
      return { output: [...lines].sort((a, b) => a.localeCompare(b)).join("\n") };
    case "sort-desc":
      return {
        output: [...lines].sort((a, b) => b.localeCompare(a)).join("\n"),
      };
    case "remove-empty":
      return { output: lines.filter((l) => l.trim() !== "").join("\n") };
    case "reverse-lines":
      return { output: [...lines].reverse().join("\n") };
    case "visualize": {
      const vis = input
        .replace(/\t/g, "→\t")
        .replace(/ /g, "·")
        .replace(/\u00a0/g, "⍽")
        .replace(/\r/g, "␍");
      return { output: vis };
    }
    default:
      return { output: "", error: `Unknown mode: ${mode}` };
  }
}
