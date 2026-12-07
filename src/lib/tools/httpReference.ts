export const HTTP_STATUS: { code: number; phrase: string; meaning: string }[] = [
  { code: 100, phrase: "Continue", meaning: "Interim response; continue the request." },
  { code: 101, phrase: "Switching Protocols", meaning: "Server switching protocols as requested." },
  { code: 200, phrase: "OK", meaning: "Request succeeded." },
  { code: 201, phrase: "Created", meaning: "Resource created." },
  { code: 202, phrase: "Accepted", meaning: "Accepted for processing; not completed." },
  { code: 204, phrase: "No Content", meaning: "Success with empty body." },
  { code: 301, phrase: "Moved Permanently", meaning: "Permanent redirect; update links." },
  { code: 302, phrase: "Found", meaning: "Temporary redirect." },
  { code: 304, phrase: "Not Modified", meaning: "Cached response is still valid." },
  { code: 307, phrase: "Temporary Redirect", meaning: "Retry with same method at new URI." },
  { code: 308, phrase: "Permanent Redirect", meaning: "Permanent; keep method." },
  { code: 400, phrase: "Bad Request", meaning: "Malformed request." },
  { code: 401, phrase: "Unauthorized", meaning: "Authentication required." },
  { code: 403, phrase: "Forbidden", meaning: "Authenticated but not allowed." },
  { code: 404, phrase: "Not Found", meaning: "Resource does not exist." },
  { code: 405, phrase: "Method Not Allowed", meaning: "HTTP method not supported." },
  { code: 409, phrase: "Conflict", meaning: "State conflict (e.g. duplicate)." },
  { code: 410, phrase: "Gone", meaning: "Permanently removed." },
  { code: 415, phrase: "Unsupported Media Type", meaning: "Payload format not supported." },
  { code: 422, phrase: "Unprocessable Entity", meaning: "Semantic validation failed." },
  { code: 429, phrase: "Too Many Requests", meaning: "Rate limited." },
  { code: 500, phrase: "Internal Server Error", meaning: "Generic server failure." },
  { code: 502, phrase: "Bad Gateway", meaning: "Invalid upstream response." },
  { code: 503, phrase: "Service Unavailable", meaning: "Overloaded or down for maintenance." },
  { code: 504, phrase: "Gateway Timeout", meaning: "Upstream timed out." },
];

export const HTTP_HEADERS: { name: string; meaning: string }[] = [
  { name: "Accept", meaning: "Media types the client can process." },
  { name: "Authorization", meaning: "Credentials for the request (Bearer, Basic, …)." },
  { name: "Cache-Control", meaning: "Caching directives for request/response." },
  { name: "Content-Type", meaning: "Media type of the body." },
  { name: "Content-Length", meaning: "Body size in bytes." },
  { name: "Cookie", meaning: "Stored HTTP cookies from the client." },
  { name: "ETag", meaning: "Validator for conditional requests." },
  { name: "If-None-Match", meaning: "Conditional GET using ETag." },
  { name: "Location", meaning: "Redirect or created resource URI." },
  { name: "Origin", meaning: "CORS origin of the request." },
  { name: "Referer", meaning: "Address of the previous page (misspelled historically)." },
  { name: "Set-Cookie", meaning: "Instructs client to store a cookie." },
  { name: "User-Agent", meaning: "Client software identification." },
  { name: "X-Request-Id", meaning: "Correlation id (common convention)." },
];

export function processHttpReference(
  input: string,
  mode: string
): { output: string; error?: string } {
  const q = input.trim().toLowerCase();

  if (mode === "status") {
    const list = !q
      ? HTTP_STATUS
      : HTTP_STATUS.filter(
          (s) =>
            String(s.code).includes(q) ||
            s.phrase.toLowerCase().includes(q) ||
            s.meaning.toLowerCase().includes(q)
        );
    return {
      output: list
        .map((s) => `${s.code} ${s.phrase}\n  ${s.meaning}`)
        .join("\n\n"),
    };
  }

  if (mode === "headers") {
    const list = !q
      ? HTTP_HEADERS
      : HTTP_HEADERS.filter(
          (h) =>
            h.name.toLowerCase().includes(q) ||
            h.meaning.toLowerCase().includes(q)
        );
    return {
      output: list.map((h) => `${h.name}\n  ${h.meaning}`).join("\n\n"),
    };
  }

  return { output: "", error: `Unknown mode: ${mode}` };
}
