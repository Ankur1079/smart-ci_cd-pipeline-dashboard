/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { API_BASE, apiRequest } from "./api";

export interface GithubUser {
  login: string;
  name: string | null;
  avatar_url: string | null;
}

export interface MeResponse {
  authenticated: boolean;
  user?: GithubUser;
}

export const authService = {
  /**
   * Full-page redirect to the backend's OAuth entry point.
   * This is NOT a fetch() call — GitHub's consent screen must be a real
   * top-level navigation, not an XHR/fetch request.
   */
  loginWithGithub() {
    window.location.href = `${API_BASE}/auth/github/login`;
  },

  async me(): Promise<MeResponse> {
    try {
      return await apiRequest<MeResponse>("/auth/github/me");
    } catch {
      return { authenticated: false };
    }
  },

  async logout(): Promise<void> {
    await apiRequest("/auth/github/logout", { method: "POST" });
  },
};