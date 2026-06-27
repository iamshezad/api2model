import { isNetworkFailure, resolveFetchError } from "./networkErrors";

export { CORS_NETWORK_ERROR_MESSAGE } from "./networkErrors";

export interface ParsedCurl {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
}

export function parseCurlCommand(input: string): ParsedCurl | { error: string } {
  const normalized = input
    .trim()
    .replace(/\\\s*\n/g, " ")
    .replace(/\s+/g, " ");

  if (!normalized.toLowerCase().includes("curl")) {
    return { error: "Input does not appear to be a curl command." };
  }

  let method = "GET";
  const headers: Record<string, string> = {};
  let body: string | null = null;
  let url = "";

  const methodMatch = normalized.match(/-X\s+(['"]?)(\w+)\1/i);
  if (methodMatch) {
    method = methodMatch[2].toUpperCase();
  }

  const headerRegex = /-H\s+(['"])(.*?)\1/gi;
  let headerMatch: RegExpExecArray | null;
  while ((headerMatch = headerRegex.exec(normalized)) !== null) {
    const headerLine = headerMatch[2];
    const colonIdx = headerLine.indexOf(":");
    if (colonIdx > 0) {
      const key = headerLine.slice(0, colonIdx).trim();
      const value = headerLine.slice(colonIdx + 1).trim();
      headers[key] = value;
    }
  }

  const dataMatch = normalized.match(
    /(?:--data-raw|--data-binary|--data|-d)\s+(['"])([\s\S]*?)\1/i
  );
  if (dataMatch) {
    body = dataMatch[2];
    if (method === "GET") method = "POST";
  }

  const urlPatterns = [
    /curl\s+(?:[^'"]*\s+)?(['"])(https?:\/\/[^'"]+)\1/i,
    /curl\s+(?:[^'"]*\s+)?(https?:\/\/[^\s'"]+)/i,
    /(['"])(https?:\/\/[^'"]+)\1/,
  ];

  for (const pattern of urlPatterns) {
    const match = normalized.match(pattern);
    if (match) {
      url = match[match.length - 1];
      break;
    }
  }

  if (!url) {
    return { error: "Could not extract URL from curl command." };
  }

  return { url, method, headers, body };
}

export async function executeCurlFetch(
  parsed: ParsedCurl
): Promise<{ data: unknown; status: number } | { error: string }> {
  let response: Response;

  try {
    const init: RequestInit = {
      method: parsed.method,
      headers: parsed.headers,
    };

    if (parsed.body && parsed.method !== "GET" && parsed.method !== "HEAD") {
      init.body = parsed.body;
    }

    response = await fetch(parsed.url, init);
  } catch (err) {
    return { error: resolveFetchError(err) };
  }

  if (isNetworkFailure(null, response.status)) {
    return { error: resolveFetchError(new TypeError("Failed to fetch"), response.status) };
  }

  let text: string;
  try {
    text = await response.text();
  } catch (err) {
    return { error: resolveFetchError(err, response.status) };
  }

  try {
    const data = JSON.parse(text);
    return { data, status: response.status };
  } catch {
    return {
      data: { _raw: text, _status: response.status },
      status: response.status,
    };
  }
}
