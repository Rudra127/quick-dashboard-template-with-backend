/**
 * Server-side fetch that automatically attaches the current Clerk session JWT
 * as an Authorization: Bearer header on every backend request.
 *
 * Use this in Next.js API route handlers (not in client components).
 * Client components should call the /api/* proxy routes instead.
 */
import { auth } from "@clerk/nextjs/server";
import { fetchBackendJson } from "./backend-fetch";

export async function fetchBackendJsonWithAuth<T = unknown>(
  url: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const { getToken } = await auth();
  const token = await getToken();

  const existingHeaders = (options?.headers ?? {}) as Record<string, string>;

  const headers: Record<string, string> = {
    ...existingHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  return fetchBackendJson<T>(url, { ...options, headers });
}

/**
 * Raw authenticated fetch — use this when you need to stream the response
 * or handle non-JSON bodies (e.g. binary file downloads / FormData uploads).
 */
export async function fetchBackendWithAuth(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const { getToken } = await auth();
  const token = await getToken();

  const existingHeaders = (options?.headers ?? {}) as Record<string, string>;

  const headers: Record<string, string> = {
    ...existingHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  return fetch(url, { ...options, headers, cache: "no-store" });
}
