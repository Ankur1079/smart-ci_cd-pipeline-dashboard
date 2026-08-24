/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { githubService } from "../services/githubServices";
import { authService, GithubUser } from "../services/authService";
import { GitHubRepo } from "../types/dashboard";

const getDefaultBuildSteps = () => [
  { name: "Checkout", status: "pending" as const, durationMs: 0 },
  { name: "Install Dependencies", status: "pending" as const, durationMs: 0 },
  { name: "Run Tests", status: "pending" as const, durationMs: 0 },
  { name: "Build Package", status: "pending" as const, durationMs: 0 },
  { name: "Deploy", status: "pending" as const, durationMs: 0 },
];

const getDefaultBuild = (owner: string, repoName: string, branch: string, status: "queued" | "success" = "queued") => ({
  id: `build-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
  version: branch,
  status,
  startedAt: new Date().toISOString(),
  triggeredBy: owner,
  commitHash: "-------",
  commitMessage: status === "success" ? "Repository Imported" : "Waiting for the first workflow run",
  steps: getDefaultBuildSteps(),
  logs: status === "success"
    ? [
        `[INFO] Repository ${owner}/${repoName} is connected to GitHub Actions.`,
        "[INFO] No workflow runs have been recorded yet.",
      ]
    : [
        `[INFO] Repository ${owner}/${repoName} is connected to GitHub Actions.`,
        "[INFO] Ready to trigger the first pipeline run.",
      ],
});

export function useGithub() {
  const [user, setUser] = useState<GithubUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // On mount, ask the backend "am I logged in?" via the session cookie.
  useEffect(() => {
    authService.me().then((res) => {
      setUser(res.authenticated ? res.user ?? null : null);
      setAuthChecked(true);
    });
  }, []);

  const login = () => authService.loginWithGithub();

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const fetchUserRepos = async () => {
    setLoading(true);
    setError(null);

    try {
      const repos = await githubService.getRepositories();

      return repos.map((repo: any): GitHubRepo => ({
        id: `${repo.owner || "unknown"}/${repo.name}`,
        name: repo.name,
        owner: repo.owner || "Unknown",
        language: repo.language || "Unknown",
        framework:
          repo.language === "TypeScript"
            ? "Vite/React"
            : repo.language === "Python"
            ? "FastAPI"
            : "Express",
        activeBranch: repo.default_branch,
        pipelineType: "GitHub Actions",
        lastBuild: getDefaultBuild(repo.owner || "Unknown", repo.name, repo.default_branch, "queued"),
      }));
    } catch (err: any) {
      if (err.message === "UNAUTHENTICATED") {
        setUser(null);
        setError("Your GitHub session expired. Please log in again.");
      } else {
        setError(err.message);
      }
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchRealRepo = async (
    owner: string,
    repoName: string,
    activeBranch?: string
  ): Promise<GitHubRepo | null> => {
    setLoading(true);
    setError(null);
    const fullName = `${owner}/${repoName}`;

    try {
      const runs = await githubService.getWorkflowRuns(fullName);

      const latestRun =
        runs.length > 0
          ? {
              id: String(runs[0].id),
              version: runs[0].branch,
              status: runs[0].conclusion || "success",
              startedAt: runs[0].created_at,
              triggeredBy: owner,
              commitHash: runs[0].commit_sha,
              commitMessage: runs[0].workflow_name,
              steps: getDefaultBuildSteps(),
              logs: [
                `[INFO] Loaded workflow run for ${owner}/${repoName}.`,
                `[INFO] Workflow: ${runs[0].workflow_name || "GitHub Actions"}`,
              ],
            }
          : getDefaultBuild(owner, repoName, activeBranch || "main", "queued");

      return {
        id: `${owner}/${repoName}`,
        name: repoName,
        owner,
        language: "TypeScript",
        framework: "Vite/React",
        activeBranch: activeBranch || "main",
        pipelineType: "GitHub Actions",
        lastBuild: latestRun,
      };
    } catch (err: any) {
      if (err.message === "UNAUTHENTICATED") {
        setUser(null);
        setError("Your GitHub session expired. Please log in again.");
      } else {
        setError(err.message || "Failed to load repository.");
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    isAuthenticated: !!user,
    authChecked,
    login,
    logout,
    loading,
    error,
    fetchRealRepo,
    fetchUserRepos,
    setError,
  };
}