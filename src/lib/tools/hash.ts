async function digest(
  algo: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512",
  data: Uint8Array
): Promise<string> {
  const buf = await crypto.subtle.digest(algo, data.buffer as ArrayBuffer);
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(
  algo: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512",
  keyText: string,
  data: Uint8Array
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(keyText),
    { name: "HMAC", hash: algo },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, data.buffer as ArrayBuffer);
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Sync wrapper used by UI — returns a Promise result shape for async modes via processHashAsync */
export function processHashSyncHint(mode: string): string {
  return mode.startsWith("hmac")
    ? "Input format: first line = secret, blank line, then message"
    : "";
}

export async function processHashAsync(
  input: string,
  mode: string
): Promise<{ output: string; error?: string }> {
  if (!input) return { output: "" };
  const enc = new TextEncoder();
  try {
    if (mode.startsWith("hmac-")) {
      const parts = input.split(/\n\n/);
      if (parts.length < 2) {
        return {
          output: "",
          error: "HMAC input: secret on first paragraph, blank line, then message.",
        };
      }
      const secret = parts[0] ?? "";
      const message = parts.slice(1).join("\n\n");
      const algo = mode.replace("hmac-", "").toUpperCase() as
        | "SHA-1"
        | "SHA-256"
        | "SHA-384"
        | "SHA-512";
      if (!["SHA-1", "SHA-256", "SHA-384", "SHA-512"].includes(algo)) {
        return { output: "", error: `Unknown HMAC algo: ${mode}` };
      }
      const out = await hmac(algo, secret, enc.encode(message));
      return { output: out };
    }

    const map: Record<string, "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"> = {
      "sha-1": "SHA-1",
      "sha-256": "SHA-256",
      "sha-384": "SHA-384",
      "sha-512": "SHA-512",
    };
    const algo = map[mode];
    if (!algo) return { output: "", error: `Unknown mode: ${mode}` };
    return { output: await digest(algo, enc.encode(input)) };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Hash failed",
    };
  }
}
