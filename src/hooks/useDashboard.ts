/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import {
  GitHubRepo,
  PipelineAlert,
  PerformanceMetric,
} from "../types/dashboard";
import {
  INITIAL_ALERTS,
  INITIAL_ANALYTICS,
  DEFAULT_SLACK_WEBHOOK,
  DEFAULT_EMAIL,
} from "../utils/constants";

export function useDashboard() {
  // Dashboard Navigation
  const [dashboardSubTab, setDashboardSubTab] = useState<
    | "overview"
    | "repos"
    | "pipeline"
    | "tutorial"
    | "metrics"
    | "incidents"
    | "settings"
  >("overview");

  // Tutorial Sections
  const [activeTutorialSection, setActiveTutorialSection] = useState<
    "backend" | "github-api" | "cicd" | "docker" | "grafana"
  >("backend");

  // Repository state — populated ONLY from real GitHub OAuth data.
  // SmartPipelineDashboard fills this via useGithub().fetchUserRepos()
  // once the user is authenticated; nothing here is seeded with demo data.
  const [repos, setRepos] = useState<GitHubRepo[]>([]);

  const [selectedRepoId, setSelectedRepoId] = useState("");

  // Alerts — starts empty; real alerts arrive via the GitHub webhook ->
  // Postgres -> (future) a fetched-from-DB list, not hardcoded samples.
  const [alerts, setAlerts] = useState<PipelineAlert[]>(INITIAL_ALERTS);

  // Analytics — starts empty; wire this up to GET /api/metrics/analytics
  // on the FastAPI backend for real deployment-frequency numbers.
  const [analyticsData] = useState<PerformanceMetric[]>(INITIAL_ANALYTICS);

  // Notification Settings — left blank; fill in via the Settings tab.
  const [slackWebhookUrl, setSlackWebhookUrl] = useState(DEFAULT_SLACK_WEBHOOK);
  const [notificationEmail, setNotificationEmail] = useState(DEFAULT_EMAIL);
  const [isSavedConfig, setIsSavedConfig] = useState(true);

  const selectedRepo = repos.find((repo) => repo.id === selectedRepoId) ?? null;

  const buildSuccessRate =
    repos.length === 0
      ? 0
      : Math.round(
          (repos.filter((repo) => repo.lastBuild.status === "success").length /
            repos.length) *
            100
        );

  return {
    dashboardSubTab,
    setDashboardSubTab,

    activeTutorialSection,
    setActiveTutorialSection,

    repos,
    setRepos,

    selectedRepoId,
    setSelectedRepoId,

    selectedRepo,

    alerts,
    setAlerts,

    analyticsData,

    slackWebhookUrl,
    setSlackWebhookUrl,

    notificationEmail,
    setNotificationEmail,

    isSavedConfig,
    setIsSavedConfig,

    buildSuccessRate,
  };
}