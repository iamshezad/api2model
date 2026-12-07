export function textStats(input: string) {
  const chars = input.length;
  const charsNoSpaces = input.replace(/\s/g, "").length;
  const bytes = new TextEncoder().encode(input).length;
  const lines = input.length === 0 ? 0 : input.split("\n").length;
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;
  const paragraphs = input.trim()
    ? input
        .trim()
        .split(/\n\s*\n/)
        .filter(Boolean).length
    : 0;
  const readingMinutes = words / 200;
  return {
    characters: chars,
    charactersNoSpaces: charsNoSpaces,
    words,
    lines,
    paragraphs,
    bytes,
    readingTimeMinutes: Math.round(readingMinutes * 10) / 10,
  };
}

export function processTextStats(input: string): {
  output: string;
  error?: string;
} {
  return { output: JSON.stringify(textStats(input), null, 2) };
}
