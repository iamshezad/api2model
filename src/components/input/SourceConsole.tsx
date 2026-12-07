"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  Braces,
  ClipboardPaste,
  Play,
  Sparkles,
  Terminal,
  Trash2,
  Wand2,
  Upload,
  FolderOpen,
  ChevronRight,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { prettifyJson } from "@/lib/jsonParse";
import { parseCurlCommand, executeCurlFetch } from "@/lib/curlParser";
import { CORS_NETWORK_ERROR_MESSAGE } from "@/lib/networkErrors";
import {
  parsePostmanCollection,
  parsePostmanEnvironment,
  extractJsonFromRequest,
  resolvePostmanRequest,
  collectRequiredVariables,
  mergePostmanVariables,
  detectPostmanFileType,
  executePostmanFetch,
  type PostmanRequestItem,
  type PostmanEnvMap,
} from "@/lib/postmanParser";

type Tab = "json" | "curl" | "postman";

export function SourceConsole() {
  const [activeTab, setActiveTab] = useState<Tab>("json");
  const [curlInput, setCurlInput] = useState("");
  const [curlMeta, setCurlMeta] = useState<{
    url: string;
    method: string;
    headers: Record<string, string>;
  } | null>(null);
  const [fetchStatus, setFetchStatus] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  const [postmanCollection, setPostmanCollection] = useState<string | null>(null);
  const [postmanName, setPostmanName] = useState<string | null>(null);
  const [postmanRequests, setPostmanRequests] = useState<PostmanRequestItem[]>([]);
  const [postmanEnv, setPostmanEnv] = useState<PostmanEnvMap>({});
  const [postmanEnvName, setPostmanEnvName] = useState<string | null>(null);
  const [postmanError, setPostmanError] = useState<string | null>(null);
  const [postmanStatus, setPostmanStatus] = useState<string | null>(null);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const envFileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const rawJson = useAppStore((s) => s.rawJson);
  const parseError = useAppStore((s) => s.parseError);
  const setRawJson = useAppStore((s) => s.setRawJson);
  const parseAndBuild = useAppStore((s) => s.parseAndBuild);
  const purge = useAppStore((s) => s.purge);

  const lineCount = useMemo(() => {
    const lines = rawJson.split("\n");
    return Math.max(lines.length, 1);
  }, [rawJson]);

  const requiredEnvVars = useMemo(
    () => collectRequiredVariables(postmanRequests),
    [postmanRequests]
  );

  const envKeys = useMemo(() => {
    const keys = new Set([...requiredEnvVars, ...Object.keys(postmanEnv)]);
    return [...keys].sort();
  }, [requiredEnvVars, postmanEnv]);

  const resolvedRequests = useMemo(
    () =>
      postmanRequests.map((req) => ({
        request: req,
        resolved: resolvePostmanRequest(req, postmanEnv),
      })),
    [postmanRequests, postmanEnv]
  );

  const unsetEnvCount = useMemo(
    () =>
      requiredEnvVars.filter((key) => !postmanEnv[key]?.trim()).length,
    [requiredEnvVars, postmanEnv]
  );

  const handleChange = useCallback(
    (value: string) => setRawJson(value),
    [setRawJson]
  );

  const handleBlur = useCallback(() => {
    if (rawJson.trim()) parseAndBuild();
  }, [rawJson, parseAndBuild]);

  const handleFormat = useCallback(() => {
    const { result, error } = prettifyJson(rawJson);
    if (error) {
      useAppStore.setState({ parseError: error });
      return;
    }
    setRawJson(result);
    parseAndBuild(result);
  }, [rawJson, setRawJson, parseAndBuild]);

  const handlePasteAndPurge = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setRawJson(text);
      parseAndBuild(text);
    } catch {
      useAppStore.setState({
        parseError: "Clipboard access denied — paste manually or grant permission.",
      });
    }
  }, [setRawJson, parseAndBuild]);

  const handlePurge = useCallback(() => {
    purge();
    setCurlInput("");
    setCurlMeta(null);
    setFetchStatus(null);
    setPostmanCollection(null);
    setPostmanName(null);
    setPostmanRequests([]);
    setPostmanEnv({});
    setPostmanEnvName(null);
    setPostmanError(null);
    setPostmanStatus(null);
    setSelectedRequestId(null);
  }, [purge]);

  const handleCurlChange = useCallback((value: string) => {
    setCurlInput(value);
    setFetchStatus(null);
    const parsed = parseCurlCommand(value);
    if ("error" in parsed) {
      setCurlMeta(null);
    } else {
      setCurlMeta({
        url: parsed.url,
        method: parsed.method,
        headers: parsed.headers,
      });
    }
  }, []);

  const handleExecuteFetch = useCallback(async () => {
    const parsed = parseCurlCommand(curlInput);
    if ("error" in parsed) {
      setFetchStatus(parsed.error);
      return;
    }

    setIsFetching(true);
    setFetchStatus("Executing…");

    const result = await executeCurlFetch(parsed);
    setIsFetching(false);

    if ("error" in result) {
      setFetchStatus(`Error: ${result.error}`);
      if (result.error === CORS_NETWORK_ERROR_MESSAGE) {
        useAppStore.setState({ parseError: result.error });
      }
      return;
    }

    const formatted = JSON.stringify(result.data, null, 2);
    setRawJson(formatted);
    parseAndBuild(formatted);
    setActiveTab("json");
    setFetchStatus(`✓ ${result.status} — payload loaded`);
  }, [curlInput, setRawJson, parseAndBuild]);

  const applyPostmanEnvironment = useCallback((text: string) => {
    const parsed = parsePostmanEnvironment(text);
    if ("error" in parsed) {
      setPostmanError(parsed.error);
      return false;
    }
    setPostmanError(null);
    setPostmanEnv((prev) => mergePostmanVariables(prev, parsed.variables));
    setPostmanEnvName(parsed.name);
    setPostmanStatus(`Loaded environment "${parsed.name}"`);
    return true;
  }, []);

  const handlePostmanFile = useCallback(
    (file: File) => {
      setPostmanError(null);
      setPostmanStatus(null);
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        let data: unknown;
        try {
          data = JSON.parse(text);
        } catch {
          setPostmanError("Invalid JSON file.");
          return;
        }

        if (detectPostmanFileType(data) === "environment") {
          applyPostmanEnvironment(text);
          return;
        }

        const parsed = parsePostmanCollection(text);
        if ("error" in parsed) {
          setPostmanError(parsed.error);
          setPostmanRequests([]);
          setPostmanName(null);
          setPostmanEnv({});
          return;
        }
        setPostmanCollection(text);
        setPostmanName(parsed.collectionName);
        setPostmanRequests(parsed.requests);
        setPostmanEnv((prev) =>
          mergePostmanVariables(parsed.collectionVariables, prev)
        );
        setPostmanEnvName(null);
        const varHint =
          collectRequiredVariables(parsed.requests).length > 0
            ? " — set environment variables below or upload an Environment file"
            : "";
        setPostmanStatus(
          `Loaded ${parsed.requests.length} request${parsed.requests.length !== 1 ? "s" : ""} from "${parsed.collectionName}"${varHint}`
        );
      };
      reader.onerror = () => setPostmanError("Failed to read file.");
      reader.readAsText(file);
    },
    [applyPostmanEnvironment]
  );

  const handlePostmanEnvFile = useCallback(
    (file: File) => {
      setPostmanError(null);
      const reader = new FileReader();
      reader.onload = () => applyPostmanEnvironment(reader.result as string);
      reader.onerror = () => setPostmanError("Failed to read environment file.");
      reader.readAsText(file);
    },
    [applyPostmanEnvironment]
  );

  const handleLoadRequest = useCallback(
    (request: PostmanRequestItem) => {
      setSelectedRequestId(request.id);
      const extracted = extractJsonFromRequest(request);
      if ("error" in extracted) {
        setPostmanError(extracted.error);
        return;
      }
      setPostmanError(null);
      setRawJson(extracted.json);
      parseAndBuild(extracted.json);
      setActiveTab("json");
      setPostmanStatus(
        `Loaded ${extracted.source} body from "${request.name}" (${request.method})`
      );
    },
    [setRawJson, parseAndBuild]
  );

  const handleFetchPostmanRequest = useCallback(
    async (request: PostmanRequestItem) => {
      const { url, requestBody, unresolved } = resolvePostmanRequest(
        request,
        postmanEnv
      );

      if (!url || url.includes("{{")) {
        setPostmanError(
          unresolved.length
            ? `Unresolved variables: ${unresolved.join(", ")}. Set them in the environment panel.`
            : "Request has no URL."
        );
        return;
      }

      setSelectedRequestId(request.id);
      setIsFetching(true);
      setPostmanStatus(`Fetching ${request.method} ${url}…`);

      const result = await executePostmanFetch({
        url,
        method: request.method,
        headers: {},
        body: requestBody,
      });

      setIsFetching(false);

      if ("error" in result) {
        setPostmanError(result.error);
        if (result.error === CORS_NETWORK_ERROR_MESSAGE) {
          useAppStore.setState({ parseError: result.error });
        }
        return;
      }

      const formatted = JSON.stringify(result.data, null, 2);
      setRawJson(formatted);
      parseAndBuild(formatted);
      setActiveTab("json");
      setPostmanStatus(`✓ ${result.status} — fetched "${request.name}"`);
    },
    [setRawJson, parseAndBuild, postmanEnv]
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-app px-3 py-2.5">
        <TabButton
          active={activeTab === "json"}
          onClick={() => setActiveTab("json")}
          icon={<Braces className="h-3.5 w-3.5" />}
          label="Raw Payload"
        />
        <TabButton
          active={activeTab === "curl"}
          onClick={() => setActiveTab("curl")}
          icon={<Terminal className="h-3.5 w-3.5" />}
          label="cURL"
        />
        <TabButton
          active={activeTab === "postman"}
          onClick={() => setActiveTab("postman")}
          icon={<FolderOpen className="h-3.5 w-3.5" />}
          label="Postman"
        />
      </div>

      {activeTab === "json" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app px-3 py-2">
            <ActionButton
              onClick={() => {
                if (rawJson.trim()) parseAndBuild();
              }}
              icon={<Play className="h-3.5 w-3.5" />}
              variant="primary"
              disabled={!rawJson.trim()}
            >
              Build
            </ActionButton>
            <ActionButton onClick={handleFormat} icon={<Wand2 className="h-3.5 w-3.5" />}>
              Format
            </ActionButton>
            <ActionButton
              onClick={handlePasteAndPurge}
              icon={<ClipboardPaste className="h-3.5 w-3.5" />}
            >
              Paste
            </ActionButton>
            <ActionButton onClick={handlePurge} icon={<Trash2 className="h-3.5 w-3.5" />}>
              Clear
            </ActionButton>
          </div>

          {parseError && (
            <div className="shrink-0 border-b border-[color:var(--app-danger)]/20 bg-[color:var(--app-danger-soft)] px-4 py-2.5 font-sans text-xs leading-relaxed text-[color:var(--app-danger)]">
              {parseError}
            </div>
          )}

          <div className="relative flex min-h-0 flex-1">
            <div
              className="console-scroll shrink-0 overflow-hidden border-r border-app bg-app-elevated py-3 pr-2 pl-3 text-right font-mono text-[11px] leading-[1.625rem] text-app-muted select-none"
              aria-hidden
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={rawJson}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              placeholder='{"paste": "your json here"}'
              spellCheck={false}
              className="console-scroll flex-1 resize-none bg-transparent py-3 pr-4 pl-3 font-mono text-[13px] leading-[1.625rem] text-app-primary placeholder:text-app-muted focus:outline-none"
            />
          </div>
        </div>
      )}

      {activeTab === "curl" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b border-app px-3 py-2">
            <ActionButton
              onClick={handleExecuteFetch}
              icon={<Play className="h-3.5 w-3.5" />}
              variant="primary"
              disabled={isFetching}
            >
              {isFetching ? "Fetching…" : "Execute Fetch"}
            </ActionButton>
          </div>

          {fetchStatus && (
            <div
              className={`shrink-0 border-b px-4 py-2 font-sans text-xs ${
                fetchStatus.startsWith("Error")
                  ? "border-[color:var(--app-danger)]/20 bg-[color:var(--app-danger-soft)] text-[color:var(--app-danger)]"
                  : "border-[color:var(--app-accent-solid)]/25 bg-[color:var(--app-accent-soft)] text-app-accent"
              }`}
            >
              {fetchStatus}
            </div>
          )}

          <textarea
            value={curlInput}
            onChange={(e) => handleCurlChange(e.target.value)}
            placeholder={`curl -X GET 'https://api.example.com/users' \\\n  -H 'Authorization: Bearer token'`}
            spellCheck={false}
            className="console-scroll min-h-0 flex-1 resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed text-app-primary placeholder:text-app-muted focus:outline-none"
          />

          {curlMeta && (
            <div className="shrink-0 border-t border-app bg-app-elevated px-4 py-3">
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-app-muted">
                <Sparkles className="h-3 w-3 text-app-accent/70" />
                Parsed
              </div>
              <dl className="space-y-1.5 font-mono text-xs">
                <div className="flex gap-2">
                  <dt className="text-app-muted">Method</dt>
                  <dd className="text-app-accent">{curlMeta.method}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="shrink-0 text-app-muted">URL</dt>
                  <dd className="truncate text-app-primary">{curlMeta.url}</dd>
                </div>
                {Object.keys(curlMeta.headers).length > 0 && (
                  <div>
                    <dt className="mb-1 text-app-muted">Headers</dt>
                    <dd className="space-y-0.5">
                      {Object.entries(curlMeta.headers).map(([k, v]) => (
                        <div key={k} className="text-app-secondary">
                          <span className="text-app-muted">{k}:</span> {v}
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      )}

      {activeTab === "postman" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-app px-3 py-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePostmanFile(file);
                e.target.value = "";
              }}
            />
            <input
              ref={envFileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePostmanEnvFile(file);
                e.target.value = "";
              }}
            />
            <ActionButton
              onClick={() => fileInputRef.current?.click()}
              icon={<Upload className="h-3.5 w-3.5" />}
              variant="primary"
            >
              Upload Collection
            </ActionButton>
            <ActionButton
              onClick={() => envFileInputRef.current?.click()}
              icon={<Upload className="h-3.5 w-3.5" />}
            >
              Upload Environment
            </ActionButton>
            {postmanCollection && (
              <span className="truncate font-mono text-[10px] text-app-muted">
                {postmanName}
                {postmanEnvName ? ` · ${postmanEnvName}` : ""}
              </span>
            )}
          </div>

          {postmanError && (
            <div className="shrink-0 border-b border-[color:var(--app-danger)]/20 bg-[color:var(--app-danger-soft)] px-4 py-2 font-sans text-xs text-[color:var(--app-danger)]">
              {postmanError}
            </div>
          )}

          {postmanStatus && !postmanError && (
            <div className="shrink-0 border-b border-[color:var(--app-accent-solid)]/25 bg-[color:var(--app-accent-soft)] px-4 py-2 font-sans text-xs text-app-accent">
              {postmanStatus}
            </div>
          )}

          {postmanRequests.length > 0 && (
            <div className="shrink-0 border-b border-app bg-app-elevated px-3 py-2.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-app-muted">
                  Environment Variables
                </span>
                {unsetEnvCount > 0 && (
                  <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-400">
                    {unsetEnvCount} unset
                  </span>
                )}
              </div>
              {envKeys.length === 0 ? (
                <p className="font-mono text-[10px] text-app-muted">
                  No {"{{variables}}"} in this collection. Upload an Environment file if you add them later.
                </p>
              ) : (
                <div className="console-scroll max-h-36 space-y-1.5 overflow-auto">
                  {envKeys.map((key) => {
                    const isRequired = requiredEnvVars.includes(key);
                    const isUnset = isRequired && !postmanEnv[key]?.trim();
                    return (
                      <div key={key} className="flex items-center gap-1.5">
                        <label
                          htmlFor={`postman-env-${key}`}
                          className={`w-24 shrink-0 truncate font-mono text-[10px] ${
                            isUnset ? "text-amber-400" : "text-app-secondary"
                          }`}
                          title={key}
                        >
                          {`{{${key}}}`}
                        </label>
                        <input
                          id={`postman-env-${key}`}
                          type="text"
                          value={postmanEnv[key] ?? ""}
                          onChange={(e) =>
                            setPostmanEnv((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          placeholder={isRequired ? "Required" : "Optional"}
                          className={`min-w-0 flex-1 rounded-[var(--app-radius-sm)] border bg-app-panel px-2 py-1 font-mono text-[10px] text-app-primary outline-none placeholder:text-app-muted focus:border-[color:var(--app-accent-solid)] focus:shadow-[0_0_0_3px_var(--app-accent-soft)] ${
                            isUnset ? "border-amber-500/40" : "border-app"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {!postmanRequests.length ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
              <FolderOpen className="h-8 w-8 text-app-muted" />
              <p className="font-mono text-xs leading-relaxed text-app-muted">
                Upload a Postman Collection v2.0/v2.1 JSON export.
                <br />
                If requests use {"{{variables}}"}, upload a matching Environment file or fill values in manually.
                <br />
                Select a request to load its saved example response.
              </p>
            </div>
          ) : (
            <div className="console-scroll min-h-0 flex-1 overflow-auto">
              {resolvedRequests.map(({ request: req, resolved }) => {
                const hasUnresolved = resolved.unresolved.length > 0;
                const displayUrl = hasUnresolved ? req.url : resolved.url;
                return (
                <div
                  key={req.id}
                  className={`border-b border-app px-4 py-3 transition-colors ${
                    selectedRequestId === req.id ? "bg-app-elevated" : "hover:bg-app-elevated/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                            req.method === "GET"
                              ? "bg-[color:var(--app-accent-soft)] text-app-accent"
                              : req.method === "POST"
                                ? "bg-sky-500/10 text-sky-400"
                                : "bg-violet-500/10 text-violet-400"
                          }`}
                        >
                          {req.method}
                        </span>
                        <span className="truncate font-mono text-xs text-app-primary">
                          {req.name}
                        </span>
                        {hasUnresolved && (
                          <span className="shrink-0 rounded bg-amber-500/10 px-1 py-0.5 font-mono text-[8px] text-amber-400">
                            env
                          </span>
                        )}
                      </div>
                      {req.folder && (
                        <p className="mt-0.5 truncate font-mono text-[10px] text-app-muted">
                          {req.folder}
                        </p>
                      )}
                      <p
                        className={`mt-1 truncate font-mono text-[10px] ${
                          hasUnresolved ? "text-amber-400/90" : "text-app-secondary"
                        }`}
                        title={displayUrl}
                      >
                        {displayUrl || "No URL"}
                      </p>
                      {!hasUnresolved && resolved.url !== req.url && (
                        <p className="mt-0.5 truncate font-mono text-[9px] text-app-muted">
                          raw: {req.url}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      {req.responseBody && (
                        <button
                          type="button"
                          onClick={() => handleLoadRequest(req)}
                          className="btn-secondary flex items-center gap-1 rounded-[var(--app-radius-sm)] border px-2 py-1 font-sans text-[11px]"
                        >
                          Example
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      )}
                      {req.url && (
                        <button
                          type="button"
                          disabled={isFetching || hasUnresolved}
                          title={
                            hasUnresolved
                              ? `Set: ${resolved.unresolved.join(", ")}`
                              : undefined
                          }
                          onClick={() => handleFetchPostmanRequest(req)}
                          className="btn-primary flex items-center gap-1 rounded-[var(--app-radius-sm)] border px-2 py-1 font-sans text-[11px] disabled:opacity-40"
                        >
                          Fetch
                          <Play className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-[var(--app-radius-sm)] px-2.5 py-1.5 font-sans text-[12px] font-medium transition-all ${
        active ? "tab-active" : "tab-inactive"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ActionButton({
  onClick,
  icon,
  children,
  variant = "default",
  disabled = false,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
  variant?: "default" | "primary";
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex cursor-pointer items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[12px] transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
        variant === "primary" ? "btn-primary" : "btn-secondary"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
