/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Clock, GitCommit, RefreshCw } from 'lucide-react';
import { GitHubRepo } from '../../types/dashboard';
import { githubService } from '../../services/githubServices';

interface WorkflowHistoryProps {
  repo: GitHubRepo;
}

interface RunRow {
  id: string;
  workflow_name: string;
  status: string;
  conclusion: string | null;
  branch: string;
  commit_sha: string;
  created_at: string;
  updated_at: string;
}

export default function WorkflowHistory({ repo }: WorkflowHistoryProps) {
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    githubService
      .getWorkflowRuns(`${repo.owner}/${repo.name}`)
      .then((data: RunRow[]) => {
        if (!cancelled) setRuns(data.slice(0, 5));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [repo.owner, repo.name]);

  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-md space-y-4">
      <div className="flex justify-between items-center border-b border-slate-200 pb-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Repository Run History</h3>
        <span className="text-[10px] text-slate-400 font-mono font-bold">
          {loading ? 'Loading...' : `Showing last ${runs.length} run${runs.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10 text-slate-400 text-xs gap-2">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Fetching workflow runs from GitHub...
        </div>
      ) : runs.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs font-medium">
          No GitHub Actions workflow runs found for this repository yet.
        </div>
      ) : (
        <div className="space-y-3">
          {runs.map((run, index) => {
            const isCurrent = index === 0;
            const success = run.conclusion === 'success';
            const durationSec = Math.max(
              0,
              (new Date(run.updated_at).getTime() - new Date(run.created_at).getTime()) / 1000
            );

            return (
              <div
                key={run.id}
                className={`p-4 rounded-xl border text-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                  isCurrent
                    ? 'bg-indigo-50/50 border-indigo-350 shadow-sm'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <h4 className="font-bold text-slate-800 truncate text-sm">
                      {run.workflow_name}
                    </h4>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded text-[8px] bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 uppercase tracking-wider">
                        Latest
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1">
                      <GitCommit className="h-3 w-3 text-cyan-600" />
                      {run.commit_sha} ({run.branch})
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      {new Date(run.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex md:flex-col items-end gap-2 shrink-0 w-full md:w-auto justify-between md:justify-center border-t md:border-t-0 border-slate-100 pt-2 md:pt-0">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase border ${
                    success
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                      : 'bg-rose-50 text-rose-700 border-rose-150'
                  }`}>
                    {run.conclusion || run.status}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono font-bold">
                    {durationSec.toFixed(1)}s elapsed
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}