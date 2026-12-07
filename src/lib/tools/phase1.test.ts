import { describe, expect, it } from "vitest";
import { processJsonStudio, flattenJson, unflattenJson } from "./jsonStudio";
import { processJsonDiff, diffJson } from "./jsonDiff";
import { processEncode } from "./encode";
import { decodeJwt, processJwt } from "./jwt";
import { processRegex, parseRegexInput } from "./regex";
import { processTimestamp, parseTimestampInput } from "./timestamp";
import { processHashAsync } from "./hash";
import { processIds, uuidV4, ulid, nanoid } from "./ids";
import { processPassword, passwordStrength } from "./password";
import { processCase, toCamel, toSlug } from "./caseConvert";
import { processTextClean } from "./textClean";
import { lineDiff, processTextDiff } from "./textDiff";
import { processUrl } from "./urlToolkit";
import { processHttpReference } from "./httpReference";
import { processMime } from "./mime";
import { processBasicAuth } from "./basicAuth";
import { textStats } from "./textStats";
import { processLorem } from "./lorem";
import { processPorts, randomPort } from "./ports";
import { processImageBase64 } from "./imageBase64";

describe("jsonStudio", () => {
  it("formats and minifies", () => {
    const raw = '{"a":1}';
    expect(processJsonStudio(raw, "format").output).toContain("\n");
    expect(processJsonStudio(raw, "minify").output).toBe('{"a":1}');
    expect(processJsonStudio(raw, "validate").output).toMatch(/Valid/);
  });

  it("flattens and unflattens", () => {
    const flat = flattenJson({ a: { b: 1 } });
    expect(flat["a.b"]).toBe(1);
    expect(unflattenJson(flat)).toEqual({ a: { b: 1 } });
  });
});

describe("jsonDiff", () => {
  it("detects changes", () => {
    const ops = diffJson({ a: 1 }, { a: 2, b: 3 });
    expect(ops.some((o) => o.type === "change")).toBe(true);
    expect(ops.some((o) => o.type === "add")).toBe(true);
  });

  it("parses dual input", () => {
    const r = processJsonDiff('{"a":1}\n---\n{"a":1}');
    expect(r.output).toBe("No differences.");
  });
});

describe("encode", () => {
  it("round-trips base64 and url", () => {
    const src = "Hello ✓";
    const b64 = processEncode(src, "base64-encode").output;
    expect(processEncode(b64, "base64-decode").output).toBe(src);
    const url = processEncode("a b", "url-encode").output;
    expect(processEncode(url, "url-decode").output).toBe("a b");
  });
});

describe("jwt", () => {
  it("decodes header and payload", () => {
    const token =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0IiwibmFtZSI6IkFkYSJ9.sig";
    const d = decodeJwt(token);
    expect((d.header as { alg: string }).alg).toBe("HS256");
    expect((d.payload as { name: string }).name).toBe("Ada");
    expect(processJwt("not-a-jwt", "decode").error).toBeTruthy();
  });
});

describe("regex", () => {
  it("parses slash form and matches", () => {
    const parsed = parseRegexInput("/foo/g\n\nfoo bar foo");
    expect(parsed.pattern).toBe("foo");
    const r = processRegex("/foo/g\n\nfoo bar foo", "match");
    expect(r.output).toContain("foo");
  });
});

describe("timestamp", () => {
  it("parses unix and now", () => {
    expect(parseTimestampInput("0").toISOString()).toBe(
      "1970-01-01T00:00:00.000Z"
    );
    expect(processTimestamp("1609459200", "iso").output).toBe(
      "2021-01-01T00:00:00.000Z"
    );
  });
});

describe("hash", () => {
  it("sha-256 hashes known value", async () => {
    const r = await processHashAsync("abc", "sha-256");
    expect(r.output).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });
});

describe("ids", () => {
  it("generates plausible ids", () => {
    expect(uuidV4()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(ulid()).toHaveLength(26);
    expect(nanoid()).toHaveLength(21);
    expect(processIds("3", "uuid-v4").output.split("\n")).toHaveLength(3);
  });
});

describe("password", () => {
  it("generates and scores", () => {
    expect(processPassword("16", "generate").output).toHaveLength(16);
    expect(passwordStrength("Short1!").label).not.toBe("Strong");
  });
});

describe("case", () => {
  it("converts cases", () => {
    expect(toCamel("API to model")).toBe("apiToModel");
    expect(toSlug("Hello World!")).toBe("hello-world");
    expect(processCase("x", "upper").output).toBe("X");
  });
});

describe("textClean / textDiff", () => {
  it("dedupes and diffs", () => {
    expect(processTextClean("a\na\nb", "dedupe").output).toBe("a\nb");
    expect(lineDiff("a\nb", "a\nc")).toContain("- b");
    expect(processTextDiff("a\n---\na").output).toContain("  a");
  });
});

describe("url / http / mime / basicAuth", () => {
  it("parses url and references", () => {
    const u = processUrl("https://ex.com/?utm_source=x&id=1", "clean");
    expect(u.output).not.toContain("utm_source");
    expect(processHttpReference("404", "status").output).toContain("Not Found");
    expect(processMime("json", "lookup").output).toBe("application/json");
    const auth = processBasicAuth("u:p", "encode");
    expect(auth.output).toContain("Authorization: Basic");
  });
});

describe("textStats / lorem / ports / imageBase64", () => {
  it("covers remaining hubs", () => {
    expect(textStats("one two").words).toBe(2);
    expect(processLorem("2", "words").output.split(" ")).toHaveLength(2);
    expect(randomPort()).toBeGreaterThanOrEqual(1024);
    expect(processPorts("2", "safe").output.split("\n")).toHaveLength(2);
    expect(
      processImageBase64("data:text/plain;base64,YQ==", "from-data-uri").output
    ).toContain("text/plain");
  });
});
