/** Myers-inspired simple line LCS diff (readable, dependency-free). */
export function lineDiff(left: string, right: string): string {
  const a = left.split("\n");
  const b = right.split("\n");
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array(m + 1).fill(0)
  );
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i]![j] =
        a[i] === b[j]
          ? (dp[i + 1]![j + 1] ?? 0) + 1
          : Math.max(dp[i + 1]![j] ?? 0, dp[i]![j + 1] ?? 0);
    }
  }
  const lines: string[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      lines.push(`  ${a[i]}`);
      i++;
      j++;
    } else if ((dp[i + 1]![j] ?? 0) >= (dp[i]![j + 1] ?? 0)) {
      lines.push(`- ${a[i]}`);
      i++;
    } else {
      lines.push(`+ ${b[j]}`);
      j++;
    }
  }
  while (i < n) {
    lines.push(`- ${a[i++]}`);
  }
  while (j < m) {
    lines.push(`+ ${b[j++]}`);
  }
  return lines.join("\n");
}

export function processTextDiff(input: string): {
  output: string;
  error?: string;
} {
  const parts = input.split(/\n---\n/);
  if (parts.length < 2) {
    return {
      output: "",
      error: "Separate left and right text with a line containing only ---.",
    };
  }
  const left = parts[0] ?? "";
  const right = parts.slice(1).join("\n---\n");
  return { output: lineDiff(left, right) };
}
