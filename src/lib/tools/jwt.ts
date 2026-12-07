function b64UrlToBytes(input: string): Uint8Array {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodePart(part: string): unknown {
  const json = new TextDecoder().decode(b64UrlToBytes(part));
  return JSON.parse(json);
}

export type JwtDecodeResult = {
  header: unknown;
  payload: unknown;
  signature: string;
  warnings: string[];
};

export function decodeJwt(token: string): JwtDecodeResult {
  const raw = token.trim().replace(/^Bearer\s+/i, "");
  const parts = raw.split(".");
  if (parts.length !== 3) {
    throw new Error("JWT must have three Base64URL parts separated by dots.");
  }
  const [h, p, s] = parts as [string, string, string];
  const header = decodePart(h);
  const payload = decodePart(p);
  const warnings: string[] = [];

  if (payload && typeof payload === "object") {
    const claims = payload as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    if (typeof claims.exp === "number") {
      if (claims.exp < now) warnings.push(`Expired at ${new Date(claims.exp * 1000).toISOString()}`);
      else
        warnings.push(
          `Expires at ${new Date(claims.exp * 1000).toISOString()} (in ${claims.exp - now}s)`
        );
    }
    if (typeof claims.nbf === "number" && claims.nbf > now) {
      warnings.push(`Not valid before ${new Date(claims.nbf * 1000).toISOString()}`);
    }
    if (typeof claims.iat === "number") {
      warnings.push(`Issued at ${new Date(claims.iat * 1000).toISOString()}`);
    }
  }

  return { header, payload, signature: s, warnings };
}

export function processJwt(
  input: string,
  mode: string
): { output: string; error?: string } {
  if (!input.trim()) return { output: "" };
  try {
    if (mode === "decode" || mode === "inspect") {
      const result = decodeJwt(input);
      return {
        output: JSON.stringify(
          {
            header: result.header,
            payload: result.payload,
            signature: result.signature,
            notes: result.warnings,
          },
          null,
          2
        ),
      };
    }
    return {
      output: "",
      error:
        "HMAC verify/sign needs a secret field UI — use Decode/Inspect for now, or Phase 1 follow-up.",
    };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid JWT",
    };
  }
}
