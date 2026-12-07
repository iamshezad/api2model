import type { ToolCategory, ToolCategoryId } from "./types";

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "api",
    label: "API & Models",
    description: "Turn API payloads into typed models and blueprints.",
  },
  {
    id: "data",
    label: "Data",
    description: "JSON, YAML, XML, CSV, and related formats.",
  },
  {
    id: "encode",
    label: "Encode",
    description: "Base64, URL, JWT, QR, and binary encodings.",
  },
  {
    id: "crypto",
    label: "Crypto",
    description: "Hashes, IDs, passwords, and keys.",
  },
  {
    id: "text",
    label: "Text",
    description: "Case, clean, diff, and text utilities.",
  },
  {
    id: "regex",
    label: "Regex",
    description: "Test patterns and browse a library.",
  },
  {
    id: "time",
    label: "Time",
    description: "Timestamps, cron, and timezones.",
  },
  {
    id: "web",
    label: "Web & HTTP",
    description: "URLs, headers, status codes, and clients.",
  },
  {
    id: "code",
    label: "Code",
    description: "Formatters for SQL, HTML, CSS, and more.",
  },
  {
    id: "css",
    label: "CSS & Color",
    description: "Colors, gradients, shadows, and units.",
  },
  {
    id: "git",
    label: "Git",
    description: "Commits, branches, SemVer, and cheatsheets.",
  },
  {
    id: "net",
    label: "Network",
    description: "IP, CIDR, and related helpers.",
  },
  {
    id: "mobile",
    label: "Mobile",
    description: "Deep links, icons, and push payloads.",
  },
  {
    id: "assets",
    label: "Assets",
    description: "Favicons, placeholders, and OG images.",
  },
  {
    id: "ops",
    label: "DevOps",
    description: "chmod, Docker, env files, and ports.",
  },
  {
    id: "ref",
    label: "Reference",
    description: "Lookups and browser inspectors.",
  },
];

export const CATEGORY_BY_ID: Record<ToolCategoryId, ToolCategory> =
  Object.fromEntries(TOOL_CATEGORIES.map((c) => [c.id, c])) as Record<
    ToolCategoryId,
    ToolCategory
  >;
