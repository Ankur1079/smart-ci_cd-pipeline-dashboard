/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Deployment, SlackMessage, LogLine } from '../types';
import { GitBranch, Server, Zap, RefreshCw, AlertTriangle, ArrowRight, CheckCircle2, XCircle, Play, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface DeploymentManagerProps {
  deployments: Deployment[];
  onTriggerDeploy: (type: 'stable' | 'faulty') => void;
  onClearHistory: () => void;
}

export default function DeploymentManager({
  deployments,
  onTriggerDeploy,
  onClearHistory,
}: DeploymentManagerProps) {
  const [deployType, setDeployType] = useState<'stable' | 'faulty'>('stable');

  // Find the active or last deployment
  const latestDeploy = deployments[0];

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case 'success': return 'text-emerald-400 border-emerald-800 bg-emerald-950/20';
      case 'failed': return 'text-rose-400 border-rose-900 bg-rose-950/20';
      case 'building':
      case 'deploying': return 'text-indigo-400 border-indigo-900 bg-indigo-950/20 animate-pulse';
      case 'rolling_back': return 'text-amber-400 border-amber-900 bg-amber-950/20 animate-pulse';
      case 'rolled_back': return 'text-cyan-400 border-cyan-900 bg-cyan-950/20';
      default: return 'text-gray-400 border-gray-700 bg-gray-900/40';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'success': return 'Pipeline Succeeded';
      case 'failed': return 'Pipeline Failed';
      case 'building': return 'Compiling Jenkins Agent...';
      case 'deploying': return 'K8s Rolling Update...';
      case 'rolling_back': return 'AUTO-ROLLBACK ACTIVE';
      case 'rolled_back': return 'Rolled Back to Stable';
      default: return 'Idle';
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration & Action Card */}
      <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-indigo-400" />
              Automated CI/CD Deployment Engine
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Integrated with GitHub Actions, Jenkins builds, AWS Elastic Container Registry, and Kubernetes Pods.
            </p>
          </div>

          <div className="flex gap-3 items-center w-full md:w-auto">
            <div className="flex items-center gap-2 bg-[#0E1424] border border-gray-800 p-1.5 rounded-lg text-xs">
              <button
                onClick={() => setDeployType('stable')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-all ${
                  deployType === 'stable'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Stable v2.1.0
              </button>
              <button
                onClick={() => setDeployType('faulty')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-all ${
                  deployType === 'faulty'
                    ? 'bg-rose-600 text-white'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Faulty v2.1.1
              </button>
            </div>

            <button
              onClick={() => onTriggerDeploy(deployType)}
              disabled={latestDeploy && (latestDeploy.status === 'building' || latestDeploy.status === 'deploying' || latestDeploy.status === 'rolling_back')}
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-lg flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-950/30 transition-all"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Trigger Deploy
            </button>
          </div>
        </div>

        {deployType === 'faulty' && (
          <div className="bg-rose-950/20 border border-rose-900/40 p-3 rounded-lg text-xs text-rose-300 mt-4 flex items-start gap-2 leading-relaxed animate-fadeIn">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong>Simulating Production Fault:</strong> Triggering v2.1.1 injects a bad Postgres routing configuration. While Jenkins and Docker will build successfully, the K8s readiness probe will fail, triggering the **Auto-Rollback Engine** to safeguard live traffic!
            </div>
          </div>
        )}
      </div>

      {/* Pipeline Visualization */}
      {latestDeploy && (latestDeploy.status === 'building' || latestDeploy.status === 'deploying' || latestDeploy.status === 'rolling_back' || latestDeploy.status === 'success' || latestDeploy.status === 'failed' || latestDeploy.status === 'rolled_back') && (
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl space-y-6">
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <div>
              <span className="text-xs text-gray-400 font-mono">ACTIVE PIPELINE RUN</span>
              <h4 className="text-sm font-bold text-gray-200 mt-0.5">
                Deploying tag <span className="font-mono text-indigo-400">[{latestDeploy.version}]</span> to <span className="text-emerald-400 font-mono">[{latestDeploy.environment}]</span>
              </h4>
            </div>
            <div className={`px-3 py-1 rounded-full border text-xs font-mono font-bold flex items-center gap-1.5 ${getStatusColorClass(latestDeploy.status)}`}>
              <span className={`w-2 h-2 rounded-full ${latestDeploy.status === 'success' ? 'bg-emerald-400' : latestDeploy.status === 'failed' ? 'bg-rose-400' : 'bg-indigo-400 animate-ping'}`} />
              {getStatusLabel(latestDeploy.status)}
            </div>
          </div>

          {/* Graphical Steps */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            {latestDeploy.steps.map((step, idx) => {
              const isRunning = step.status === 'running';
              const isSuccess = step.status === 'success';
              const isFailed = step.status === 'failed';

              return (
                <div
                  key={step.name}
                  className={`border rounded-lg p-4 flex flex-col justify-between relative transition-all ${
                    isRunning
                      ? 'border-indigo-500 bg-indigo-950/10 ring-1 ring-indigo-500/20'
                      : isSuccess
                      ? 'border-emerald-800/60 bg-emerald-950/5'
                      : isFailed
                      ? 'border-rose-900/60 bg-rose-950/5'
                      : 'border-gray-800 bg-gray-900/20 opacity-40'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-gray-500 font-mono font-bold">STEP 0{idx + 1}</span>
                    {isSuccess && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />}
                    {isFailed && <XCircle className="h-4.5 w-4.5 text-rose-500 animate-bounce" />}
                    {isRunning && <RefreshCw className="h-4.5 w-4.5 text-indigo-400 animate-spin" />}
                  </div>

                  <div className="mt-4">
                    <h5 className="text-xs font-bold text-gray-200 truncate">{step.name}</h5>
                    <p className="text-[10px] text-gray-400 font-mono mt-1">
                      {isRunning ? 'Executing...' : step.status === 'pending' ? 'Queued' : `${(step.durationMs / 1000).toFixed(1)}s elapsed`}
                    </p>
                  </div>

                  {/* Horizontal linking line for desktop layouts */}
                  {idx < 3 && (
                    <div className="hidden md:block absolute top-1/2 -right-3.5 transform -translate-y-1/2 z-10 pointer-events-none">
                      <ArrowRight className={`h-4.5 w-4.5 ${isSuccess ? 'text-emerald-500' : 'text-gray-700'}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Auto Rollback Flashing Callout Banner */}
          {latestDeploy.status === 'rolling_back' && (
            <div className="bg-amber-950/40 border border-amber-900 rounded-lg p-4 flex items-center gap-3 animate-pulse">
              <RefreshCw className="h-6 w-6 text-amber-400 animate-spin" />
              <div>
                <h5 className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">AUTOMATED ROLLBACK ENGAGED</h5>
                <p className="text-[11px] text-gray-300 mt-0.5">
                  Kubernetes readiness probe failure threshold of 3 reached. Traffic Routing is automatically falling back to previous stable container digest <span className="font-mono text-amber-400">[v2.1.0]</span>. Operational dispatch notification sent to Slack webhook channel.
                </p>
              </div>
            </div>
          )}

          {latestDeploy.status === 'rolled_back' && (
            <div className="bg-cyan-950/40 border border-cyan-900 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-cyan-400" />
              <div>
                <h5 className="text-xs font-bold text-cyan-400 uppercase tracking-wider font-mono">ROLLBACK SUCCESSFUL</h5>
                <p className="text-[11px] text-gray-300 mt-0.5">
                  Cluster safety systems isolated version <span className="font-mono text-rose-400">[v2.1.1]</span> and restored <span className="font-mono text-emerald-400">[v2.1.0]</span> as primary routing target. Pod health scores returned to nominal 100%. No further user intervention required.
                </p>
              </div>
            </div>
          )}

          {/* Real-time Pipeline Console Logs */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-wide">Deployment Pipeline Console Output</span>
            <div className="bg-black/85 border border-gray-900 rounded-lg p-4 font-mono text-[10px] space-y-1 text-gray-300 h-44 overflow-y-auto scrollbar-thin">
              {latestDeploy.logs.map((log, idx) => (
                <div key={idx} className={`leading-5 ${log.includes('ERROR') || log.includes('fail') ? 'text-rose-400' : log.includes('success') || log.includes('Success') ? 'text-emerald-400' : 'text-gray-300'}`}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Deployment History Table */}
      <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-sm font-bold text-gray-200">Deployment Logs & Version History</h4>
          <button
            onClick={onClearHistory}
            className="text-[10px] text-gray-500 hover:text-gray-300 font-mono uppercase tracking-wider cursor-pointer"
          >
            Clear History
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 font-mono uppercase text-[10px] tracking-wider pb-2">
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Environment</th>
                <th className="py-3 px-4">Triggered By</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/40 text-gray-300 font-mono">
              {deployments.map((d) => (
                <tr key={d.id} className="hover:bg-gray-900/20">
                  <td className="py-3 px-4 font-bold text-indigo-400">{d.version}</td>
                  <td className="py-3 px-4 uppercase">{d.environment}</td>
                  <td className="py-3 px-4 text-gray-400">{d.triggeredBy}</td>
                  <td className="py-3 px-4 text-gray-400">{new Date(d.startedAt).toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      d.status === 'success'
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/80'
                        : d.status === 'rolled_back'
                        ? 'bg-cyan-950/40 text-cyan-400 border-cyan-800/80'
                        : d.status === 'failed'
                        ? 'bg-rose-950/40 text-rose-400 border-rose-900/80'
                        : 'bg-indigo-950/40 text-indigo-400 border-indigo-800/80 animate-pulse'
                    }`}>
                      {d.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
