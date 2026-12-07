import { describe, expect, it } from "vitest";
import {
  getAllToolIds,
  getTool,
  tools,
  toolsByCategoryMap,
} from "./registry";
import { TOOL_CATEGORIES } from "./categories";

describe("tool registry", () => {
  it("has unique ids", () => {
    const ids = getAllToolIds();
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("registers api-to-model", () => {
    const tool = getTool("api-to-model");
    expect(tool).toBeDefined();
    expect(tool?.fullscreen).toBe(true);
    expect(tool?.category).toBe("api");
  });

  it("every tool has a load function and required fields", () => {
    for (const tool of tools) {
      expect(tool.id).toBeTruthy();
      expect(tool.name).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(typeof tool.load).toBe("function");
      expect(TOOL_CATEGORIES.some((c) => c.id === tool.category)).toBe(true);
    }
  });

  it("category map covers all categories", () => {
    const map = toolsByCategoryMap();
    for (const cat of TOOL_CATEGORIES) {
      expect(map[cat.id]).toBeDefined();
    }
    expect(map.api.length).toBeGreaterThan(0);
  });
});
