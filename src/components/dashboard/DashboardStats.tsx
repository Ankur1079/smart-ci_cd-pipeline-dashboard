/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Activity, ShieldAlert, GitBranch, RefreshCw } from 'lucide-react';
import { GitHubRepo, PipelineAlert } from '../../types/dashboard';

interface DashboardStatsProps {
  repos: GitHubRepo[];
  alerts: PipelineAlert[];
}

export default function DashboardStats({ repos, alerts }: DashboardStatsProps) {
  // Calculate dynamic stats
  const totalRepos = repos.length;
  const failingCount = repos.filter(r => r.lastBuild.status === 'failed').length;
  const activeAlerts = alerts.filter(a => a.status === 'active').length;
  
  // Calculate dynamic success rate
  const successCount = repos.filter(r => r.lastBuild.status === 'success').length;
  const runningCount = repos.filter(r => r.lastBuild.status === 'running').length;
  const completedCount = successCount + failingCount;
  const successRate = completedCount > 0 ? Math.round((successCount / completedCount) * 100) : 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Tracked Repositories */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center justify-between hover:border-slate-300 transition-all">
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block font-bold">TrackedRepositories</span>
          <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{totalRepos}</h3>
          <p className="text-[10px] text-indigo-600 font-mono font-bold">
            {repos.filter(r => r.pipelineType === 'GitHub Actions').length} Actions • {repos.filter(r => r.pipelineType === 'Jenkins').length} Jenkins
          </p>
        </div>
        <div className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl shrink-0">
          <GitBranch className="h-5 w-5" />
        </div>
      </div>

      {/* Success Rate */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center justify-between hover:border-slate-300 transition-all">
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block font-bold">Core Success Rate</span>
          <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{successRate}%</h3>
          <p className="text-[10px] text-emerald-600 font-mono font-bold">
            {successCount} Active Successes {runningCount > 0 && `• ${runningCount} Running`}
          </p>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl shrink-0">
          <Activity className="h-5 w-5" />
        </div>
      </div>

      {/* Active Failures */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center justify-between hover:border-slate-300 transition-all">
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block font-bold">Failing Pipelines</span>
          <h3 className={`text-2xl font-bold tracking-tight ${failingCount > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
            {failingCount}
          </h3>
          <p className={`text-[10px] font-mono font-bold ${failingCount > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-500'}`}>
            {failingCount > 0 ? 'Immediate action required' : 'All systems operating normal'}
          </p>
        </div>
        <div className={`p-3 rounded-xl border shrink-0 ${
          failingCount > 0 
            ? 'bg-rose-50 text-rose-600 border-rose-200' 
            : 'bg-slate-50 text-slate-400 border-slate-200'
        }`}>
          <ShieldAlert className="h-5 w-5" />
        </div>
      </div>

      {/* Active Alerts */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center justify-between hover:border-slate-300 transition-all">
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block font-bold">Incident Warnings</span>
          <h3 className={`text-2xl font-bold tracking-tight ${activeAlerts > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
            {activeAlerts}
          </h3>
          <p className="text-[10px] text-slate-500 font-mono font-bold">
            {alerts.length} Total Warnings Dispatched
          </p>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl shrink-0">
          <RefreshCw className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
