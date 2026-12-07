const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "igshid",
]);

export function processUrl(
  input: string,
  mode: string
): { output: string; error?: string } {
  const text = input.trim();
  if (!text) return { output: "" };

  try {
    switch (mode) {
      case "parse": {
        const u = new URL(text);
        const query: Record<string, string[]> = {};
        u.searchParams.forEach((v, k) => {
          (query[k] ??= []).push(v);
        });
        return {
          output: JSON.stringify(
            {
              href: u.href,
              protocol: u.protocol,
              username: u.username,
              password: u.password ? "••••" : "",
              host: u.host,
              hostname: u.hostname,
              port: u.port,
              pathname: u.pathname,
              search: u.search,
              hash: u.hash,
              query,
            },
            null,
            2
          ),
        };
      }
      case "encode":
        return { output: encodeURIComponent(text) };
      case "decode":
        return { output: decodeURIComponent(text.replace(/\+/g, " ")) };
      case "query-parse": {
        const q = text.startsWith("?") || text.includes("://")
          ? new URL(text.includes("://") ? text : `https://x.local${text.startsWith("?") ? text : `?${text}`}`).searchParams
          : new URLSearchParams(text);
        const obj: Record<string, string[]> = {};
        q.forEach((v, k) => {
          (obj[k] ??= []).push(v);
        });
        return { output: JSON.stringify(obj, null, 2) };
      }
      case "query-build": {
        // lines of key=value
        const params = new URLSearchParams();
        for (const line of text.split("\n")) {
          const t = line.trim();
          if (!t || t.startsWith("#")) continue;
          const eq = t.indexOf("=");
          if (eq === -1) params.append(t, "");
          else params.append(t.slice(0, eq), t.slice(eq + 1));
        }
        return { output: params.toString() };
      }
      case "utm-clean":
      case "clean": {
        const u = new URL(text);
        for (const key of [...u.searchParams.keys()]) {
          if (TRACKING_PARAMS.has(key.toLowerCase())) u.searchParams.delete(key);
        }
        return { output: u.toString() };
      }
      case "utm-build": {
        // base URL on first line, then utm_*= lines
        const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
        const base = lines[0];
        if (!base) return { output: "", error: "First line must be the base URL." };
        const u = new URL(base);
        for (const line of lines.slice(1)) {
          const eq = line.indexOf("=");
          if (eq === -1) continue;
          u.searchParams.set(line.slice(0, eq), line.slice(eq + 1));
        }
        return { output: u.toString() };
      }
      default:
        return { output: "", error: `Unknown mode: ${mode}` };
    }
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Invalid URL",
    };
  }
}
