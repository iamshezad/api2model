export type RegexProcessResult = {
  output: string;
  error?: string;
};

/** Input format: first line `/pattern/flags` or `pattern`, then blank line, then subject */
export function parseRegexInput(input: string): {
  pattern: string;
  flags: string;
  subject: string;
} {
  const lines = input.split("\n");
  const first = lines[0] ?? "";
  const slash = first.match(/^\/([\s\S]*)\/([gimsuy]*)$/);
  let pattern: string;
  let flags: string;
  let restStart: number;
  if (slash) {
    pattern = slash[1] ?? "";
    flags = slash[2] ?? "";
    restStart = 1;
  } else {
    pattern = first;
    flags = "g";
    restStart = 1;
  }
  if (lines[restStart] === "") restStart += 1;
  const subject = lines.slice(restStart).join("\n");
  return { pattern, flags, subject };
}

export function processRegex(
  input: string,
  mode: string
): RegexProcessResult {
  if (!input.trim()) return { output: "" };
  try {
    if (mode === "escape") {
      return {
        output: input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      };
    }

    const { pattern, flags, subject } = parseRegexInput(input);
    if (!pattern) return { output: "", error: "Pattern is empty." };
    const re = new RegExp(pattern, flags);

    if (mode === "match") {
      if (!flags.includes("g")) {
        const m = subject.match(re);
        if (!m) return { output: "No match." };
        return {
          output: JSON.stringify(
            {
              match: m[0],
              index: m.index,
              groups: m.groups ?? null,
              captures: m.slice(1),
            },
            null,
            2
          ),
        };
      }
      const matches = [...subject.matchAll(re)].map((m) => ({
        match: m[0],
        index: m.index,
        groups: m.groups ?? null,
        captures: m.slice(1),
      }));
      return {
        output:
          matches.length === 0
            ? "No matches."
            : JSON.stringify(matches, null, 2),
      };
    }

    if (mode === "replace") {
      // subject may include a final --- replacement block
      const split = subject.split(/\n---\n/);
      const text = split[0] ?? "";
      const replacement = split[1] ?? "";
      return { output: text.replace(re, replacement) };
    }

    if (mode === "split") {
      return { output: JSON.stringify(subject.split(re), null, 2) };
    }

    return { output: "", error: `Unknown mode: ${mode}` };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid regular expression",
    };
  }
}

export const REGEX_LIBRARY: { id: string; name: string; pattern: string; flags: string; sample: string }[] = [
  {
    id: "email",
    name: "Email",
    pattern: "[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}",
    flags: "gi",
    sample: "Contact ada@example.com or bob@test.org",
  },
  {
    id: "url",
    name: "URL",
    pattern: "https?:\\/\\/[^\\s]+",
    flags: "gi",
    sample: "See https://api2model.vercel.app and http://localhost:3000",
  },
  {
    id: "uuid",
    name: "UUID",
    pattern:
      "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}",
    flags: "g",
    sample: "id=550e8400-e29b-41d4-a716-446655440000",
  },
  {
    id: "ipv4",
    name: "IPv4",
    pattern:
      "\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b",
    flags: "g",
    sample: "Gateway 192.168.1.1 DNS 8.8.8.8",
  },
  {
    id: "semver",
    name: "SemVer",
    pattern:
      "\\bv?(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[\\w.-]+)?(?:\\+[\\w.-]+)?\\b",
    flags: "g",
    sample: "Requires >=1.2.3 and supports 2.0.0-beta.1",
  },
  {
    id: "iso-date",
    name: "ISO date",
    pattern: "\\d{4}-\\d{2}-\\d{2}(?:T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?Z?)?",
    flags: "g",
    sample: "Created 2026-07-22T12:00:00Z updated 2026-12-07",
  },
];
