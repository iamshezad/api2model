import { describe, expect, it } from "vitest";
import { fuzzyScore, searchTools } from "./search";
import type { ToolDefinition } from "./types";

const sample: ToolDefinition[] = [
  {
    id: "api-to-model",
    name: "API → Models",
    description: "JSON to Swift Kotlin models",
    category: "api",
    keywords: ["json", "swift", "postman"],
    icon: "Braces",
    capabilities: { offline: true },
    load: async () => ({ default: () => null }),
  },
  {
    id: "json-studio",
    name: "JSON Studio",
    description: "Format and validate JSON",
    category: "data",
    keywords: ["json", "format"],
    icon: "Braces",
    capabilities: { offline: true },
    load: async () => ({ default: () => null }),
  },
];

describe("fuzzyScore", () => {
  it("scores exact and substring matches", () => {
    expect(fuzzyScore("json", "json")).toBeGreaterThan(
      fuzzyScore("json", "json studio")
    );
    expect(fuzzyScore("api", "API → Models")).toBeGreaterThan(0);
    expect(fuzzyScore("zzz", "json")).toBe(0);
  });
});

describe("searchTools", () => {
  it("finds tools by keyword", () => {
    const hits = searchTools(sample, "postman");
    expect(hits.map((t) => t.id)).toEqual(["api-to-model"]);
  });

  it("finds tools by name fragment", () => {
    const hits = searchTools(sample, "studio");
    expect(hits.some((t) => t.id === "json-studio")).toBe(true);
  });
});
