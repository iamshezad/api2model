export const CORS_NETWORK_ERROR_MESSAGE =
  "Network request failed. This is typically caused by browser CORS (Cross-Origin Resource Sharing) safety restrictions blocking client-side API calls. Fixes: 1) Enable a browser CORS-unblock extension, 2) Configure your local server to return 'Access-Control-Allow-Origin: *' headers, or 3) Copy and paste the raw JSON response payload directly into Tab A.";

export function isNetworkFailure(err: unknown, status?: number): boolean {
  if (status === 0) return true;

  if (err instanceof TypeError) return true;

  const message =
    err instanceof Error ? err.message : typeof err === "string" ? err : "";

  const normalized = message.toLowerCase();

  return (
    message === "Failed to fetch" ||
    normalized.includes("networkerror") ||
    normalized.includes("network request failed") ||
    normalized.includes("load failed") ||
    normalized.includes("failed to fetch") ||
    normalized.includes("cors")
  );
}

export function resolveFetchError(
  err: unknown,
  status?: number
): string {
  if (isNetworkFailure(err, status)) {
    return CORS_NETWORK_ERROR_MESSAGE;
  }
  return err instanceof Error ? err.message : "Network request failed";
}
