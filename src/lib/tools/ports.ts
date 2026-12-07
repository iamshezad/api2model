const COMMON = new Set([
  20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 587, 993, 995, 3306, 5432,
  6379, 27017, 8080, 8443,
]);

export function randomPort(avoidCommon = true): number {
  for (let i = 0; i < 50; i++) {
    const buf = new Uint16Array(1);
    crypto.getRandomValues(buf);
    const p = 1024 + (buf[0]! % (65535 - 1024));
    if (!avoidCommon || !COMMON.has(p)) return p;
  }
  return 49152 + Math.floor(Math.random() * (65535 - 49152));
}

export function processPorts(
  input: string,
  mode: string
): { output: string; error?: string } {
  const count = Math.min(
    50,
    Math.max(1, Number.parseInt(input.trim() || "1", 10) || 1)
  );
  if (mode === "any") {
    return {
      output: Array.from({ length: count }, () => randomPort(false)).join("\n"),
    };
  }
  if (mode === "random" || mode === "safe") {
    return {
      output: Array.from({ length: count }, () => randomPort(true)).join("\n"),
    };
  }
  return { output: "", error: `Unknown mode: ${mode}` };
}
