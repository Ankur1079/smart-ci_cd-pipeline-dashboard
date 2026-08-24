/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GitBranch, Github, CheckCircle2, XCircle, RefreshCw, Terminal, User } from 'lucide-react';
import { GitHubRepo } from '../types/dashboard';

interface PipelineOverviewProps {
  repo: GitHubRepo;
  activeSimulation: string | null;
}

export async function getWorkflowJobs(
  owner: string,
  repo: string,
  runId: number,
  token: string
) {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/actions/runs/${runId}/jobs`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch workflow jobs");
  }

  return await response.json();
}

export default function PipelineOverview({ repo, activeSimulation }: PipelineOverviewProps) {
  const latestBuild = repo.lastBuild;
  const create = React.createElement;

  const stepElements = latestBuild.steps.map((step, idx) => {
    const isSuccess = step.status === 'success';
    const isFailed = step.status === 'failed';
    const isRunning = step.status === 'running';

    const statusClass =
      isRunning
        ? 'border-indigo-500 bg-indigo-50/50'
        : isSuccess
        ? 'border-emerald-200 bg-emerald-50/50'
        : isFailed
        ? 'border-rose-200 bg-rose-50/50'
        : 'border-slate-200 bg-slate-50/50 opacity-50';

    const statusIcon =
      isSuccess
        ? create(CheckCircle2, { className: 'h-4 w-4 text-emerald-600' })
        : isFailed
        ? create(XCircle, { className: 'h-4 w-4 text-rose-600' })
        : isRunning
        ? create(RefreshCw, { className: 'h-4 w-4 text-indigo-600 animate-spin' })
        : null;

    return create(
      'div',
      { key: step.name, className: `p-3.5 border rounded-xl flex flex-col justify-between transition-all ${statusClass}` },
      create('div', { className: 'flex justify-between items-center' }, [
        create('span', { className: 'text-[10px] text-slate-500 font-mono font-bold' }, `0${idx + 1}`),
        statusIcon,
      ]),
      create('div', { className: 'mt-4' }, [
        create(
          'h5',
          {
            className: 'text-[11px] font-black text-slate-800 truncate',
            title: step.name,
          },
          step.name,
        ),
        create(
          'p',
          { className: 'text-[9px] text-slate-500 font-mono mt-0.5 font-bold' },
          isRunning
            ? 'Building...'
            : step.status === 'pending'
            ? 'Queued'
            : `${(step.durationMs / 1000).toFixed(1)}s`,
        ),
      ]),
    );
  });

  const logElements = latestBuild.logs.map((log, idx) => {
    const isError = log.includes('ERROR') || log.includes('FATAL');
    const isSuccess = log.includes('SUCCESS') || log.includes('success');

    const logClassName = isError
      ? 'text-rose-400 bg-rose-950/25 px-1.5 py-0.5 rounded border border-rose-900/10 font-semibold my-0.5'
      : isSuccess
      ? 'text-emerald-400 font-semibold'
      : log.includes('WARNING')
      ? 'text-amber-400'
      : 'text-slate-300';

    return create('div', { key: idx, className: logClassName }, log);
  });

  return create(
    'div',
    { className: 'bg-white border border-slate-200 rounded-[24px] p-6 shadow-md space-y-6' },
    create(
      'div',
      { className: 'flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4' },
      create('div', { className: 'space-y-1' }, [
        create(
          'span',
          { className: 'text-[10px] text-indigo-600 font-mono font-bold tracking-wider uppercase' },
          'Active Pipeline Inspector',
        ),
        create(
          'h3',
          { className: 'text-base font-bold text-slate-800 flex items-center gap-2' },
          create(Github, { className: 'h-5 w-5 text-slate-500' }),
          `${repo.owner}/${repo.name}`,
        ),
      ]),
      create(
        'div',
        { className: 'flex flex-wrap gap-4 text-xs font-mono' },
        create(
          'div',
          { className: 'text-slate-500' },
          'Engine: ',
          create('strong', { className: 'text-indigo-600' }, repo.pipelineType),
        ),
        create(
          'div',
          { className: 'text-slate-500' },
          'Branch: ',
          create('strong', { className: 'text-emerald-600' }, repo.activeBranch),
        ),
        create(
          'div',
          { className: 'text-slate-500' },
          'Commit ID: ',
          create('strong', { className: 'text-cyan-600 font-bold' }, latestBuild.commitHash),
        ),
      ),
    ),
    create(
      'div',
      { className: 'bg-slate-50 border border-slate-200 p-4 rounded-xl flex gap-3' },
      create(
        'div',
        { className: 'p-2.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0 h-fit border border-indigo-100' },
        create(User, { className: 'h-5 w-5' }),
      ),
      create('div', { className: 'space-y-1 text-xs w-full' }, [
        create(
          'div',
          { className: 'flex justify-between items-center text-slate-500 font-mono text-[10px]' },
          create(
            'span',
            null,
            'Triggered by: ',
            create('strong', { className: 'text-slate-800' }, latestBuild.triggeredBy),
          ),
          create('span', null, new Date(latestBuild.startedAt).toLocaleString()),
        ),
        create('p', { className: 'text-slate-900 font-bold text-sm' }, `"${latestBuild.commitMessage}"`),
        latestBuild.durationMs
          ? create(
              'p',
              { className: 'text-[10px] text-slate-500 font-mono mt-1' },
              `Duration: ${(latestBuild.durationMs / 1000).toFixed(1)}s`,
            )
          : null,
      ]),
    ),
    create('div', { className: 'grid grid-cols-1 sm:grid-cols-5 gap-3' }, stepElements),
    create(
      'div',
      { className: 'space-y-2.5' },
      create(
        'div',
        { className: 'flex justify-between items-center' },
        create(
          'span',
          { className: 'text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest flex items-center gap-1.5' },
          create(Terminal, { className: 'h-3.5 w-3.5 text-indigo-600' }),
          ' Pipeline Console Logs',
        ),
        activeSimulation === repo.id
          ? create(
              'span',
              { className: 'text-[9px] text-indigo-600 font-mono uppercase tracking-wide flex items-center gap-1 animate-pulse' },
              create(RefreshCw, { className: 'h-2.5 w-2.5 animate-spin' }),
              ' Stream active...',
            )
          : null,
      ),
      create(
        'div',
        {
          className:
            'bg-slate-900 border border-slate-950 rounded-xl p-4 font-mono text-[11px] leading-6 text-slate-300 h-56 overflow-y-auto scrollbar-thin select-all',
        },
        logElements,
      ),
    ),
  );
}
