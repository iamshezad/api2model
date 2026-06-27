import { isNetworkFailure, resolveFetchError } from "./networkErrors";

export { CORS_NETWORK_ERROR_MESSAGE } from "./networkErrors";

export interface PostmanRequestItem {
  id: string;
  name: string;
  method: string;
  url: string;
  folder: string;
  responseBody: string | null;
  responseStatus: number | null;
  requestBody: string | null;
  envVars: string[];
}

export type PostmanEnvMap = Record<string, string>;

interface PostmanVariable {
  key?: string;
  value?: string;
  enabled?: boolean;
  disabled?: boolean;
}

interface PostmanUrl {
  raw?: string;
  host?: string[];
  path?: string[];
  protocol?: string;
}

interface PostmanItem {
  name?: string;
  item?: PostmanItem[];
  request?: {
    method?: string;
    url?: string | PostmanUrl;
    header?: Array<{ key?: string; value?: string }>;
    body?: { mode?: string; raw?: string };
    description?: string;
  };
  response?: Array<{
    name?: string;
    code?: number;
    body?: string;
    _postman_previewlanguage?: string;
  }>;
}

interface PostmanCollection {
  info?: { name?: string; schema?: string };
  item?: PostmanItem[];
  variable?: PostmanVariable[];
}

interface PostmanEnvironment {
  name?: string;
  values?: PostmanVariable[];
}

const VAR_PATTERN = /\{\{([^}]+)\}\}/g;

export function extractPostmanVariableNames(...texts: (string | null | undefined)[]): string[] {
  const names = new Set<string>();
  for (const text of texts) {
    if (!text) continue;
    for (const match of text.matchAll(VAR_PATTERN)) {
      const name = match[1]?.trim();
      if (name) names.add(name);
    }
  }
  return [...names];
}

function variablesFromEntries(entries: PostmanVariable[] | undefined): PostmanEnvMap {
  const vars: PostmanEnvMap = {};
  if (!entries) return vars;
  for (const entry of entries) {
    if (!entry.key) continue;
    if (entry.enabled === false || entry.disabled === true) continue;
    vars[entry.key] = entry.value ?? "";
  }
  return vars;
}

export function mergePostmanVariables(...maps: PostmanEnvMap[]): PostmanEnvMap {
  return Object.assign({}, ...maps);
}

export function substitutePostmanVariables(
  text: string,
  variables: PostmanEnvMap
): { text: string; unresolved: string[] } {
  const unresolved = new Set<string>();

  const result = text.replace(VAR_PATTERN, (_match, rawName: string) => {
    const name = rawName.trim();
    const value = variables[name];
    if (value === undefined || value === "") {
      unresolved.add(name);
      return `{{${name}}}`;
    }
    return value;
  });

  return { text: result, unresolved: [...unresolved] };
}

export function resolvePostmanRequest(
  request: PostmanRequestItem,
  variables: PostmanEnvMap
): {
  url: string;
  requestBody: string | null;
  unresolved: string[];
} {
  const unresolved = new Set<string>();
  const urlResult = substitutePostmanVariables(request.url, variables);
  urlResult.unresolved.forEach((v) => unresolved.add(v));

  let requestBody = request.requestBody;
  if (requestBody) {
    const bodyResult = substitutePostmanVariables(requestBody, variables);
    bodyResult.unresolved.forEach((v) => unresolved.add(v));
    requestBody = bodyResult.text;
  }

  return {
    url: urlResult.text,
    requestBody,
    unresolved: [...unresolved],
  };
}

export function collectRequiredVariables(requests: PostmanRequestItem[]): string[] {
  const names = new Set<string>();
  for (const req of requests) {
    req.envVars.forEach((v) => names.add(v));
  }
  return [...names].sort();
}

export function detectPostmanFileType(
  data: unknown
): "collection" | "environment" | "unknown" {
  if (!data || typeof data !== "object") return "unknown";
  const record = data as Record<string, unknown>;

  if (Array.isArray(record.item)) return "collection";
  if (Array.isArray(record.values)) return "environment";
  return "unknown";
}

export function parsePostmanEnvironment(
  raw: string
): { name: string; variables: PostmanEnvMap } | { error: string } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: "Invalid JSON — upload a valid Postman Environment file." };
  }

  if (detectPostmanFileType(data) !== "environment") {
    return {
      error: "Not a Postman Environment — expected an object with a `values` array.",
    };
  }

  const env = data as PostmanEnvironment;
  const variables = variablesFromEntries(env.values);

  return {
    name: env.name ?? "Postman Environment",
    variables,
  };
}

function resolveUrl(url: string | PostmanUrl | undefined): string {
  if (!url) return "";
  if (typeof url === "string") return url;
  if (url.raw) return url.raw;
  const host = url.host?.join(".") ?? "";
  const path = url.path?.join("/") ?? "";
  const protocol = url.protocol ?? "https";
  if (host) return `${protocol}://${host}/${path}`.replace(/\/+$/, "");
  return "";
}

function walkItems(
  items: PostmanItem[] | undefined,
  folder: string,
  results: PostmanRequestItem[]
): void {
  if (!items) return;

  for (const item of items) {
    const itemName = item.name ?? "Untitled";

    if (item.item) {
      const nestedFolder = folder ? `${folder} / ${itemName}` : itemName;
      walkItems(item.item, nestedFolder, results);
      continue;
    }

    if (!item.request) continue;

    const savedResponse = item.response?.find((r) => r.body?.trim());
    const responseBody = savedResponse?.body?.trim() ?? null;
    const url = resolveUrl(item.request.url);
    const requestBody =
      item.request.body?.mode === "raw"
        ? item.request.body.raw?.trim() ?? null
        : null;
    const headerValues = item.request.header?.map((h) => h.value) ?? [];

    results.push({
      id: `${folder}-${itemName}-${results.length}`,
      name: itemName,
      method: (item.request.method ?? "GET").toUpperCase(),
      url,
      folder,
      responseBody,
      responseStatus: savedResponse?.code ?? null,
      requestBody,
      envVars: extractPostmanVariableNames(url, requestBody, ...headerValues),
    });
  }
}

export function parsePostmanCollection(
  raw: string
): {
  collectionName: string;
  requests: PostmanRequestItem[];
  collectionVariables: PostmanEnvMap;
} | { error: string } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: "Invalid JSON — upload a valid Postman Collection v2.0/v2.1 file." };
  }

  if (detectPostmanFileType(data) !== "collection") {
    return {
      error: "Not a Postman Collection — expected an object with an `item` array.",
    };
  }

  const collection = data as PostmanCollection;
  const requests: PostmanRequestItem[] = [];
  walkItems(collection.item, "", requests);

  if (requests.length === 0) {
    return { error: "No requests found in this collection." };
  }

  return {
    collectionName: collection.info?.name ?? "Postman Collection",
    requests,
    collectionVariables: variablesFromEntries(collection.variable),
  };
}

export function extractJsonFromRequest(
  request: PostmanRequestItem
): { json: string; source: "response" | "request" } | { error: string } {
  const candidates: { body: string; source: "response" | "request" }[] = [];

  if (request.responseBody) {
    candidates.push({ body: request.responseBody, source: "response" });
  }
  if (request.requestBody) {
    candidates.push({ body: request.requestBody, source: "request" });
  }

  for (const { body, source } of candidates) {
    try {
      const parsed = JSON.parse(body);
      return { json: JSON.stringify(parsed, null, 2), source };
    } catch {
      /* try next */
    }
  }

  if (request.responseBody) {
    return {
      error: "Saved response exists but is not valid JSON. Paste the body manually.",
    };
  }

  return {
    error:
      "No saved JSON response on this request. Run it in Postman, save the example, and re-export.",
  };
}

export interface PostmanFetchRequest {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: string | null;
}

export async function executePostmanFetch(
  request: PostmanFetchRequest
): Promise<{ data: unknown; status: number } | { error: string }> {
  let response: Response;

  try {
    const init: RequestInit = {
      method: request.method.toUpperCase(),
      headers: request.headers ?? {},
    };

    const method = init.method ?? "GET";
    if (request.body && method !== "GET" && method !== "HEAD") {
      init.body = request.body;
    }

    response = await fetch(request.url, init);
  } catch (err) {
    return { error: resolveFetchError(err) };
  }

  if (isNetworkFailure(null, response.status)) {
    return {
      error: resolveFetchError(new TypeError("Failed to fetch"), response.status),
    };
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
