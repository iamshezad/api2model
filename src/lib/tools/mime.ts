const EXT_TO_MIME: Record<string, string> = {
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  js: "text/javascript",
  mjs: "text/javascript",
  json: "application/json",
  jsonld: "application/ld+json",
  xml: "application/xml",
  txt: "text/plain",
  csv: "text/csv",
  md: "text/markdown",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  pdf: "application/pdf",
  zip: "application/zip",
  gz: "application/gzip",
  wasm: "application/wasm",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  webm: "video/webm",
  yaml: "application/yaml",
  yml: "application/yaml",
  toml: "application/toml",
  ts: "text/typescript",
  tsx: "text/tsx",
};

const MIME_TO_EXT: Record<string, string[]> = {};
for (const [ext, mime] of Object.entries(EXT_TO_MIME)) {
  (MIME_TO_EXT[mime] ??= []).push(ext);
}

export function processMime(
  input: string,
  mode: string
): { output: string; error?: string } {
  const q = input.trim().toLowerCase().replace(/^\./, "");
  if (!q) {
    return {
      output: Object.entries(EXT_TO_MIME)
        .map(([ext, mime]) => `.${ext} → ${mime}`)
        .join("\n"),
    };
  }

  if (mode === "ext-to-mime" || mode === "lookup") {
    if (q.includes("/")) {
      const exts = MIME_TO_EXT[q];
      if (!exts) return { output: "", error: `No extension mapped for ${q}` };
      return { output: exts.map((e) => `.${e}`).join(", ") };
    }
    const mime = EXT_TO_MIME[q];
    if (!mime) return { output: "", error: `Unknown extension: .${q}` };
    return { output: mime };
  }

  return { output: "", error: `Unknown mode: ${mode}` };
}
