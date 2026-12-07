import type { ToolDefinition } from "./types";

/** Lightweight fuzzy score — higher is better. 0 = no match. */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = text.toLowerCase();

  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;

  let ti = 0;
  let score = 0;
  let streak = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const ch = q[qi];
    let found = false;
    while (ti < t.length) {
      if (t[ti] === ch) {
        found = true;
        streak += 1;
        score += 1 + streak;
        ti += 1;
        break;
      }
      streak = 0;
      ti += 1;
    }
    if (!found) return 0;
  }
  return score;
}

export function searchTools(
  tools: ToolDefinition[],
  query: string,
  limit = 50
): ToolDefinition[] {
  const q = query.trim();
  if (!q) return tools.slice(0, limit);

  const ranked = tools
    .map((tool) => {
      const haystacks = [
        tool.name,
        tool.id,
        tool.description,
        tool.category,
        ...tool.keywords,
        ...(tool.modes?.map((m) => m.label) ?? []),
      ];
      const score = Math.max(...haystacks.map((h) => fuzzyScore(q, h)));
      return { tool, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));

  return ranked.slice(0, limit).map((r) => r.tool);
}
