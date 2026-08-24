/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GitHubRepo {
  id: string;
  name: string;
  owner: string;
  language: string;
  framework: string;
  activeBranch: string;
  pipelineType: 'GitHub Actions' | 'Jenkins';

  stars?: number;
  forks?: number;
  url?: string;
  description?: string;

  lastBuild: WorkflowRun;
}

export interface PipelineStep {
  name: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  durationMs: number;
}

export interface WorkflowRun {
  id: string;
  version: string;
  status: 'success' | 'failed' | 'running' | 'queued';
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  triggeredBy: string;
  commitHash: string;
  commitMessage: string;
  steps: PipelineStep[];
  logs: string[];
}

export interface PerformanceMetric {
  day: string;
  deploys: number;
  leadTimeMin: number;
  successRate: number;
  failures: number;
}

export interface PipelineAlert {
  id: string;
  repoName: string;
  version: string;
  commitHash: string;
  author: string;
  errorSummary: string;
  timestamp: string;
  channelsSent: string[];
  status: 'active' | 'resolved';
}
