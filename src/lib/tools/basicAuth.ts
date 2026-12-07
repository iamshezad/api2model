export function processBasicAuth(
  input: string,
  mode: string
): { output: string; error?: string } {
  const text = input.trim();
  if (!text) return { output: "" };

  try {
    if (mode === "encode") {
      // user:pass or two lines
      let user: string;
      let pass: string;
      if (text.includes("\n")) {
        const [u, ...rest] = text.split("\n");
        user = u ?? "";
        pass = rest.join("\n");
      } else {
        const idx = text.indexOf(":");
        if (idx === -1) {
          return {
            output: "",
            error: "Use user:password or user on line 1 and password on line 2.",
          };
        }
        user = text.slice(0, idx);
        pass = text.slice(idx + 1);
      }
      const token = btoa(unescape(encodeURIComponent(`${user}:${pass}`)));
      return {
        output: `Authorization: Basic ${token}\n\n${token}`,
      };
    }

    if (mode === "decode") {
      const raw = text.replace(/^Authorization:\s*Basic\s+/i, "").trim();
      const decoded = decodeURIComponent(escape(atob(raw)));
      const idx = decoded.indexOf(":");
      if (idx === -1) return { output: decoded };
      return {
        output: JSON.stringify(
          {
            username: decoded.slice(0, idx),
            password: decoded.slice(idx + 1),
          },
          null,
          2
        ),
      };
    }

    return { output: "", error: `Unknown mode: ${mode}` };
  } catch (e) {
    return {
      output: "",
      error: e instanceof Error ? e.message : "Basic auth failed",
    };
  }
}
