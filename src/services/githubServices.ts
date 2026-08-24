/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from "./api";

export const githubService = {
  async getRepositories() {
    // Repos of whoever is currently logged in via GitHub OAuth session —
    // no more hardcoded owner, no more PAT header.
    return apiRequest<any[]>("/github/repos");
  },

  async getWorkflowRuns(repoFullName: string) {
    // repoFullName is "owner/repo", e.g. "Ankur1079/PawGuard"
    try {
      return await apiRequest<any[]>(
        `/github/${encodeURIComponent(repoFullName)}/workflows`
      );
    } catch {
      return [];
    }
  },

  async getWorkflowJobs(repoFullName: string, runId: number) {
    try {
      return await apiRequest<any[]>(
        `/github/repos/${encodeURIComponent(repoFullName)}/runs/${runId}/jobs`
      );
    } catch {
      return [];
    }
  },

  async triggerWorkflow(repoFullName: string, ref?: string) {
    try {
      return await apiRequest<{ success: boolean; repository: string; workflow: string | null; ref: string; message?: string }>(
        `/github/${encodeURIComponent(repoFullName)}/dispatch`,
        {
          method: "POST",
          body: JSON.stringify({ ref: ref || "main" }),
        }
      );
    } catch (error) {
      console.warn("Workflow dispatch failed:", error);
      return { success: false, repository: repoFullName, workflow: null, ref: ref || "main", message: "Workflow dispatch failed" };
    }
  },
};