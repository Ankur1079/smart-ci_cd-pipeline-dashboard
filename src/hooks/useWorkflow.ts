/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GitHubRepo, PipelineAlert } from '../types/dashboard';
import { githubService } from '../services/githubServices';

interface UseWorkflowProps {
  repos: GitHubRepo[];
  setRepos: React.Dispatch<React.SetStateAction<GitHubRepo[]>>;
  setAlerts: React.Dispatch<React.SetStateAction<PipelineAlert[]>>;
}

export function useWorkflow({ repos, setRepos, setAlerts }: UseWorkflowProps) {
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);

  const handleTriggerBuildSimulation = async (repoId: string, buildType: 'stable' | 'failing' = 'stable') => {
    const targetRepo = repos.find(r => r.id === repoId);
    if (!targetRepo) return;

    setActiveSimulation(repoId);

    const fullName = `${targetRepo.owner}/${targetRepo.name}`;
    try {
      await githubService.triggerWorkflow(fullName, targetRepo.activeBranch);
    } catch {
      // Continue with local UI feedback even when GitHub dispatch is unavailable.
    }

    const buildVersion = `v${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 9) + 1}.${Math.floor(Math.random() * 20) + 1}`;
    const shortHash = Math.random().toString(16).slice(2, 9);
    const buildMessage = buildType === 'stable'
      ? `feat: deploy ${targetRepo.name} validation and release gate`
      : `fix: recover ${targetRepo.name} build regression and rollback guard`;

    const baseSteps = targetRepo.lastBuild.steps.length > 0
      ? targetRepo.lastBuild.steps.map(step => ({ ...step, status: 'pending' as const, durationMs: 0 }))
      : [
          { name: 'Checkout', status: 'pending' as const, durationMs: 0 },
          { name: 'Install Dependencies', status: 'pending' as const, durationMs: 0 },
          { name: 'Run Tests', status: 'pending' as const, durationMs: 0 },
          { name: 'Build Package', status: 'pending' as const, durationMs: 0 },
          { name: 'Deploy', status: 'pending' as const, durationMs: 0 }
        ];

    const initialLogs = [
      `[INFO] Triggered pipeline for ${targetRepo.owner}/${targetRepo.name} on branch ${targetRepo.activeBranch}`,
      `[INFO] Build mode: ${buildType === 'stable' ? 'stable' : 'failing'} | version ${buildVersion}`,
      `[INFO] Initializing runner and preparing environment...`
    ];

    setRepos(prev => prev.map(r => {
      if (r.id !== repoId) return r;
      return {
        ...r,
        lastBuild: {
          ...r.lastBuild,
          id: `b-${Date.now().toString().slice(-4)}`,
          version: buildVersion,
          status: 'running',
          startedAt: new Date().toISOString(),
          completedAt: undefined,
          durationMs: undefined,
          triggeredBy: targetRepo.owner,
          commitHash: shortHash,
          commitMessage: buildMessage,
          steps: baseSteps.map((step, idx) => idx === 0 ? { ...step, status: 'running' as const } : step),
          logs: initialLogs
        }
      };
    }));

    let currentStepIdx = 0;
    const totalSteps = baseSteps.length;
    const intervalId = setInterval(() => {
      setRepos(prev => {
        const repo = prev.find(r => r.id === repoId);
        if (!repo) {
          clearInterval(intervalId);
          return prev;
        }

        const currentBuild = repo.lastBuild;
        const stepName = currentBuild.steps[currentStepIdx]?.name;

        if (!stepName || currentBuild.status !== 'running') {
          clearInterval(intervalId);
          setActiveSimulation(null);
          return prev;
        }

        let stepOutcome: 'success' | 'failed' = 'success';
        if (buildType === 'failing' && currentStepIdx === Math.max(2, Math.floor(totalSteps / 2))) {
          stepOutcome = 'failed';
        }

        const updatedSteps = currentBuild.steps.map((step, idx) => {
          if (idx === currentStepIdx) {
            return { ...step, status: stepOutcome, durationMs: 1800 + Math.floor(Math.random() * 2200) };
          }
          if (idx === currentStepIdx + 1 && stepOutcome === 'success') {
            return { ...step, status: 'running' as const, durationMs: 0 };
          }
          return step;
        });

        const newLogs = [...currentBuild.logs];
        if (stepOutcome === 'success') {
          newLogs.push(`[INFO] Step [${stepName}] completed successfully.`);
          if (currentStepIdx + 1 < totalSteps) {
            newLogs.push(`[INFO] Running step [${currentBuild.steps[currentStepIdx + 1].name}]...`);
          }
        } else {
          newLogs.push(`[ERROR] Step [${stepName}] failed during execution.`);
          newLogs.push('[ERROR] Dependency resolution or validation check failed.');
          newLogs.push('[FATAL] Pipeline aborted because a required validation gate failed.');
        }

        const isFinal = stepOutcome === 'failed' || currentStepIdx === totalSteps - 1;
        const finalStatus = stepOutcome === 'failed' ? 'failed' : 'success';

        if (isFinal) {
          clearInterval(intervalId);
          setActiveSimulation(null);

          if (finalStatus === 'failed') {
            const alertId = `alert-${Date.now()}`;
            const newAlert: PipelineAlert = {
              id: alertId,
              repoName: repo.name,
              version: buildVersion,
              commitHash: shortHash,
              author: repo.owner,
              errorSummary: `Pipeline failed while running step [${stepName}]`,
              timestamp: new Date().toISOString(),
              channelsSent: ['Slack', 'Email'],
              status: 'active'
            };
            setAlerts(prevAlerts => [newAlert, ...prevAlerts]);
          }

          newLogs.push(`[INFO] Pipeline finished with status: ${finalStatus.toUpperCase()}`);
        }

        return prev.map(r => r.id !== repoId ? r : {
          ...r,
          lastBuild: {
            ...currentBuild,
            status: isFinal ? finalStatus : 'running',
            completedAt: isFinal ? new Date().toISOString() : undefined,
            durationMs: isFinal ? (currentStepIdx + 1) * 3500 : undefined,
            steps: updatedSteps,
            logs: newLogs
          }
        });
      });

      currentStepIdx += 1;
    }, 1800);
  };

  return {
    activeSimulation,
    setActiveSimulation,
    handleTriggerBuildSimulation,
  };
}
