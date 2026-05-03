/**
 * Safe fetch for proxying to backend. Avoids "Unexpected token '<'" when
 * backend returns HTML (e.g. 502, 404) by parsing response as text first
 * and only then as JSON.
 */
export async function fetchBackendJson<T = unknown>(
  url: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  let res: Response;
  try {
    res = await fetch(url, { ...options, cache: "no-store" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Backend unreachable";
    return { ok: false, status: 502, data: null, error: message };
  }

  let text: string;
  try {
    text = await res.text();
  } catch {
    return { ok: false, status: 502, data: null, error: "Failed to read response" };
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: res.ok, status: res.status, data: null };
  }

  const contentType = res.headers.get("content-type") ?? "";
  const looksLikeJson = trimmed.startsWith("{") || trimmed.startsWith("[");

  if (looksLikeJson) {
    try {
      const data = JSON.parse(text) as T;
      return { ok: res.ok, status: res.status, data };
    } catch {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: "Backend returned invalid JSON",
      };
    }
  }

  if (contentType.includes("application/json")) {
    return {
      ok: false,
      status: res.status,
      data: null,
      error: "Backend returned invalid JSON",
    };
  }

  return {
    ok: false,
    status: res.status,
    data: null,
    error: `Backend returned non-JSON (status ${res.status}). Check BACKEND_URL and that the backend is running.`,
  };
}

/** Get user-facing error from backend response or fallbacks. */
export function getBackendErrorMessage(
  data: unknown,
  networkError?: string,
  fallback = "Request failed"
): string {
  if (data && typeof data === "object" && "error" in data && typeof (data as { error?: string }).error === "string") {
    return (data as { error: string }).error;
  }
  if (data && typeof data === "object" && "message" in data && typeof (data as { message?: string }).message === "string") {
    return (data as { message: string }).message;
  }
  return networkError ?? fallback;
}

/** Use when you already have a Response (e.g. FormData upload) and need to safely parse JSON. */
export async function parseResponseJson<T = unknown>(
  res: Response
): Promise<{ data: T | null; error?: string }> {
  let text: string;
  try {
    text = await res.text();
  } catch {
    return { data: null, error: "Failed to read response" };
  }
  const trimmed = text.trim();
  if (!trimmed) return { data: null };
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return { data: JSON.parse(text) as T };
    } catch {
      return { data: null, error: "Backend returned invalid JSON" };
    }
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return { data: null, error: "Backend returned invalid JSON" };
  }
  return { data: null, error: "Backend returned non-JSON response." };
}
