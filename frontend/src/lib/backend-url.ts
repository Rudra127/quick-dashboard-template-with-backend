/**
 * Backend API base URL (no trailing slash).
 * In production, falls back to the live backend if BACKEND_URL is not set.
 */
export const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://backend.divinesyncserve.com"
    : "http://localhost:5003");
