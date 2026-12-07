function words(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-.\/]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

export function toCamel(input: string): string {
  const w = words(input);
  return w
    .map((part, i) =>
      i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
    )
    .join("");
}

export function toPascal(input: string): string {
  return words(input)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function toSnake(input: string): string {
  return words(input).join("_");
}

export function toKebab(input: string): string {
  return words(input).join("-");
}

export function toConstant(input: string): string {
  return words(input).join("_").toUpperCase();
}

export function toTitle(input: string): string {
  return words(input)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function toSentence(input: string): string {
  const t = input.trim();
  if (!t) return "";
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

export function toSlug(input: string): string {
  return words(input)
    .join("-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function processCase(
  input: string,
  mode: string
): { output: string; error?: string } {
  if (!input) return { output: "" };
  switch (mode) {
    case "camel":
      return { output: toCamel(input) };
    case "pascal":
      return { output: toPascal(input) };
    case "snake":
      return { output: toSnake(input) };
    case "kebab":
      return { output: toKebab(input) };
    case "constant":
      return { output: toConstant(input) };
    case "title":
      return { output: toTitle(input) };
    case "sentence":
      return { output: toSentence(input) };
    case "slug":
      return { output: toSlug(input) };
    case "lower":
      return { output: input.toLowerCase() };
    case "upper":
      return { output: input.toUpperCase() };
    default:
      return { output: "", error: `Unknown mode: ${mode}` };
  }
}
