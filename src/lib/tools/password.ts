const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?",
};

export function generatePassword(
  length = 20,
  opts: { lower?: boolean; upper?: boolean; digits?: boolean; symbols?: boolean } = {}
): string {
  const {
    lower = true,
    upper = true,
    digits = true,
    symbols = true,
  } = opts;
  let alphabet = "";
  if (lower) alphabet += SETS.lower;
  if (upper) alphabet += SETS.upper;
  if (digits) alphabet += SETS.digits;
  if (symbols) alphabet += SETS.symbols;
  if (!alphabet) throw new Error("Select at least one character set.");
  if (length < 4 || length > 128) throw new Error("Length must be 4–128.");

  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i]! % alphabet.length];
  }
  return out;
}

export function randomString(
  length = 32,
  alphabet = SETS.lower + SETS.upper + SETS.digits
): string {
  if (length < 1 || length > 512) throw new Error("Length must be 1–512.");
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[bytes[i]! % alphabet.length];
  return out;
}

export function secretKey(bytes = 32, format: "hex" | "base64" = "hex"): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  if (format === "hex") {
    return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let bin = "";
  buf.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

export function passwordStrength(pw: string): {
  score: number;
  label: string;
  tips: string[];
} {
  const tips: string[] = [];
  let score = 0;
  if (pw.length >= 12) score += 2;
  else if (pw.length >= 8) score += 1;
  else tips.push("Use at least 12 characters.");
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  else tips.push("Mix upper and lower case.");
  if (/\d/.test(pw)) score += 1;
  else tips.push("Add digits.");
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  else tips.push("Add symbols.");
  if (pw.length >= 16) score += 1;
  const label =
    score >= 5 ? "Strong" : score >= 3 ? "Fair" : score >= 2 ? "Weak" : "Very weak";
  return { score, label, tips };
}

export function processPassword(
  input: string,
  mode: string
): { output: string; error?: string } {
  try {
    if (mode === "generate") {
      const length = Math.min(
        128,
        Math.max(4, Number.parseInt(input.trim() || "20", 10) || 20)
      );
      return { output: generatePassword(length) };
    }
    if (mode === "random") {
      const length = Math.min(
        512,
        Math.max(1, Number.parseInt(input.trim() || "32", 10) || 32)
      );
      return { output: randomString(length) };
    }
    if (mode === "secret-hex") return { output: secretKey(32, "hex") };
    if (mode === "secret-base64") return { output: secretKey(32, "base64") };
    if (mode === "strength") {
      if (!input) return { output: "" };
      return { output: JSON.stringify(passwordStrength(input), null, 2) };
    }
    return { output: "", error: `Unknown mode: ${mode}` };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Password tool failed",
    };
  }
}
