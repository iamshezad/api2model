const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/\s+/g, "").replace(/^0x/i, "");
  if (clean.length % 2 !== 0) throw new Error("Hex string must have even length.");
  if (!/^[0-9a-fA-F]*$/.test(clean)) throw new Error("Invalid hex characters.");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64(bytes: Uint8Array, urlSafe: boolean): string {
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  const b64 = btoa(bin);
  return urlSafe
    ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    : b64;
}

function fromBase64(text: string, urlSafe: boolean): Uint8Array {
  let b64 = text.trim().replace(/\s+/g, "");
  if (urlSafe) {
    b64 = b64.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function toBinary(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(2).padStart(8, "0")).join(" ");
}

function fromBinary(text: string): Uint8Array {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  return new Uint8Array(
    parts.map((p) => {
      if (!/^[01]{1,8}$/.test(p)) throw new Error(`Invalid binary byte: ${p}`);
      return parseInt(p, 2);
    })
  );
}

export function processEncode(
  input: string,
  mode: string
): { output: string; error?: string } {
  if (!input) return { output: "" };
  try {
    const bytes = textEncoder.encode(input);
    switch (mode) {
      case "base64-encode":
        return { output: toBase64(bytes, false) };
      case "base64-decode":
        return { output: textDecoder.decode(fromBase64(input, false)) };
      case "base64url-encode":
        return { output: toBase64(bytes, true) };
      case "base64url-decode":
        return { output: textDecoder.decode(fromBase64(input, true)) };
      case "url-encode":
        return { output: encodeURIComponent(input) };
      case "url-decode":
        return { output: decodeURIComponent(input.replace(/\+/g, " ")) };
      case "html-encode":
        return {
          output: input
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;"),
        };
      case "html-decode": {
        const doc =
          typeof DOMParser !== "undefined"
            ? new DOMParser().parseFromString(
                `<textarea>${input}</textarea>`,
                "text/html"
              )
            : null;
        if (doc) {
          const ta = doc.querySelector("textarea");
          return { output: ta?.value ?? input };
        }
        return {
          output: input
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&amp;/g, "&"),
        };
      }
      case "hex-encode":
        return { output: bytesToHex(bytes) };
      case "hex-decode":
        return { output: textDecoder.decode(hexToBytes(input)) };
      case "binary-encode":
        return { output: toBinary(bytes) };
      case "binary-decode":
        return { output: textDecoder.decode(fromBinary(input)) };
      case "unicode-escape":
        return {
          output: [...input]
            .map((ch) => {
              const cp = ch.codePointAt(0)!;
              return cp > 0xffff
                ? `\\u{${cp.toString(16)}}`
                : `\\u${cp.toString(16).padStart(4, "0")}`;
            })
            .join(""),
        };
      case "unicode-unescape": {
        const out = input
          .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, h) =>
            String.fromCodePoint(parseInt(h, 16))
          )
          .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
            String.fromCharCode(parseInt(h, 16))
          );
        return { output: out };
      }
      default:
        return { output: "", error: `Unknown mode: ${mode}` };
    }
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Encode/decode failed",
    };
  }
}
