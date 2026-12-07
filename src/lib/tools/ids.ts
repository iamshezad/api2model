function randomBytes(n: number): Uint8Array {
  const out = new Uint8Array(n);
  crypto.getRandomValues(out);
  return out;
}

export function uuidV4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = randomBytes(16);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** UUID v7 (time-ordered) */
export function uuidV7(now = Date.now()): string {
  const b = randomBytes(16);
  // 48-bit timestamp into first 6 bytes
  let ts = now;
  for (let i = 5; i >= 0; i--) {
    b[i] = ts & 0xff;
    ts = Math.floor(ts / 256);
  }
  b[6] = (b[6]! & 0x0f) | 0x70;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function ulid(now = Date.now()): string {
  let time = now;
  let str = "";
  for (let i = 0; i < 10; i++) {
    str = CROCKFORD[time % 32] + str;
    time = Math.floor(time / 32);
  }
  const rand = randomBytes(10);
  let randStr = "";
  // 80 bits of randomness as 16 crockford chars
  let acc = 0;
  let bits = 0;
  for (const byte of rand) {
    acc = (acc << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      randStr += CROCKFORD[(acc >> bits) & 31];
    }
  }
  if (bits > 0) randStr += CROCKFORD[(acc << (5 - bits)) & 31];
  return str + randStr.slice(0, 16);
}

const NANO_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";

export function nanoid(size = 21, alphabet = NANO_ALPHABET): string {
  if (size < 1) throw new Error("Size must be >= 1");
  if (alphabet.length < 2) throw new Error("Alphabet too short");
  const bytes = randomBytes(size);
  let id = "";
  for (let i = 0; i < size; i++) {
    id += alphabet[bytes[i]! % alphabet.length];
  }
  return id;
}

export function processIds(
  input: string,
  mode: string
): { output: string; error?: string } {
  try {
    const count = Math.min(
      100,
      Math.max(1, Number.parseInt(input.trim() || "1", 10) || 1)
    );
    const gen = () => {
      switch (mode) {
        case "uuid-v4":
          return uuidV4();
        case "uuid-v7":
          return uuidV7();
        case "ulid":
          return ulid();
        case "nanoid":
          return nanoid();
        default:
          throw new Error(`Unknown mode: ${mode}`);
      }
    };
    return { output: Array.from({ length: count }, gen).join("\n") };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "ID generation failed",
    };
  }
}
