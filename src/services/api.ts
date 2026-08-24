/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Backend API URL
 */
export const API_BASE = API_BASE_URL;

/**
 * Common fetch wrapper for backend API.
 *
 * `credentials: "include"` is the important bit for OAuth: it tells the
 * browser to send/accept the signed session cookie set by
 * /auth/github/callback, even though frontend (5173) and backend (8000)
 * are different origins. Without this, every request would look logged-out.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 401) {
    throw new Error("UNAUTHENTICATED");
  }

  if (!response.ok) {
    throw new Error(`API Error ${response.status}`);
  }

  return response.json();
}