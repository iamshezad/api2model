export interface JsonParseResult {
  success: true;
  data: unknown;
}

export interface JsonParseError {
  success: false;
  message: string;
  line?: number;
  column?: number;
}

export type ParseOutcome = JsonParseResult | JsonParseError;

export function parseJsonWithDetails(raw: string): ParseOutcome {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { success: false, message: "Empty payload — paste JSON to begin." };
  }

  try {
    const data = JSON.parse(trimmed);
    return { success: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid JSON";
    const position = extractPosition(message, trimmed);
    return {
      success: false,
      message: formatParseError(message, position),
      line: position?.line,
      column: position?.column,
    };
  }
}

function extractPosition(
  message: string,
  raw: string
): { line: number; column: number } | undefined {
  const match = message.match(/position\s+(\d+)/i);
  if (!match) return undefined;

  const pos = parseInt(match[1], 10);
  const before = raw.slice(0, pos);
  const lines = before.split("\n");
  return {
    line: lines.length,
    column: (lines[lines.length - 1]?.length ?? 0) + 1,
  };
}

function formatParseError(
  message: string,
  position?: { line: number; column: number }
): string {
  if (position) {
    return `Syntax error at line ${position.line}, column ${position.column}: ${message}`;
  }
  return message;
}

export function prettifyJson(raw: string): { result: string; error?: string } {
  const outcome = parseJsonWithDetails(raw);
  if (!outcome.success) {
    return { result: raw, error: outcome.message };
  }
  return { result: JSON.stringify(outcome.data, null, 2) };
}
