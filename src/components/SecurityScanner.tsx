/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SecurityIssue } from '../types';
import { Shield, ShieldAlert, ShieldCheck, RefreshCw, AlertTriangle, Terminal, HelpCircle, FileText } from 'lucide-react';
import { motion } from 'motion/react';

interface SecurityScannerProps {
  issues: SecurityIssue[];
  onTriggerScan: () => Promise<void>;
  scanLoading: boolean;
}

export default function SecurityScanner({
  issues,
  onTriggerScan,
  scanLoading,
}: SecurityScannerProps) {
  const [activeIssue, setActiveIssue] = useState<SecurityIssue | null>(null);

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-400 border border-red-900 animate-pulse">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-950 text-orange-400 border border-orange-900">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-950 text-yellow-400 border border-yellow-950">MEDIUM</span>;
      case 'LOW':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-400 border border-blue-900">LOW</span>;
      default:
        return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'IAM': return 'text-purple-400 bg-purple-950/20 border-purple-900';
      case 'Vulnerability': return 'text-red-400 bg-red-950/20 border-red-900';
      case 'Network': return 'text-cyan-400 bg-cyan-950/20 border-cyan-900';
      case 'Configuration': return 'text-yellow-400 bg-yellow-950/20 border-yellow-900/60';
      default: return 'text-gray-400 bg-gray-900';
    }
  };

  const handleRunAudit = async () => {
    await onTriggerScan();
    // Default to selecting the first issue if available after scan
    if (issues.length > 0) {
      setActiveIssue(issues[0]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Scanner Control & Findings list */}
      <div className="lg:col-span-2 bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl flex flex-col h-[560px]">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider flex items-center gap-2">
              <Shield className="h-4.5 w-4.5 text-indigo-400" />
              SecOps Compliance & Vulnerability Audit
            </h3>
            <p className="text-xs text-gray-400">Scan Dockerfiles, Kubernetes manifests, IAM policies and ports</p>
          </div>
          <button
            onClick={handleRunAudit}
            disabled={scanLoading}
            className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer transition-all"
          >
            {scanLoading ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                Trigger Scan
              </>
            )}
          </button>
        </div>

        {/* Scan Status Summary Card */}
        <div className="grid grid-cols-3 gap-3 mb-4 text-xs font-mono">
          <div className="bg-[#0E1424] border border-gray-800 p-3 rounded-lg text-center">
            <span className="text-gray-500 block text-[10px] uppercase font-bold">CRITICAL ISSUES</span>
            <span className="text-lg font-bold text-rose-500 block mt-1">
              {issues.filter(i => i.severity === 'CRITICAL').length}
            </span>
          </div>
          <div className="bg-[#0E1424] border border-gray-800 p-3 rounded-lg text-center">
            <span className="text-gray-500 block text-[10px] uppercase font-bold">HIGH / MEDIUM</span>
            <span className="text-lg font-bold text-amber-500 block mt-1">
              {issues.filter(i => i.severity === 'HIGH' || i.severity === 'MEDIUM').length}
            </span>
          </div>
          <div className="bg-[#0E1424] border border-gray-800 p-3 rounded-lg text-center">
            <span className="text-gray-500 block text-[10px] uppercase font-bold">COMPLIANCE SCORE</span>
            <span className="text-lg font-bold text-emerald-400 block mt-1">
              {issues.length === 0 ? '100%' : `${Math.max(45, 100 - issues.length * 12)}%`}
            </span>
          </div>
        </div>

        {/* Issue list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {scanLoading ? (
            <div className="py-24 text-center text-gray-500 flex flex-col items-center justify-center">
              <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin mb-3" />
              <span className="text-xs font-mono">Running Static Application Security Testing (SAST)</span>
              <span className="text-[10px] text-gray-600 mt-1">Inspecting Kubernetes configuration templates via Gemini</span>
            </div>
          ) : issues.length === 0 ? (
            <div className="py-24 border border-dashed border-gray-800 rounded-lg flex flex-col items-center justify-center text-center p-6">
              <ShieldCheck className="h-10 w-10 text-emerald-400 mb-3" />
              <span className="text-sm font-bold text-gray-300">Compliance Audit Clean</span>
              <span className="text-xs text-gray-500 mt-1 max-w-sm">
                No active threats or container leaks discovered. Click "Trigger Scan" above to run an AI-backed audit on the mock cluster.
              </span>
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => setActiveIssue(issue)}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                  activeIssue?.id === issue.id
                    ? 'bg-slate-800 border-indigo-500 ring-1 ring-indigo-500/20'
                    : 'bg-[#0E1424]/60 border-gray-800/80 hover:border-gray-700'
                }`}
              >
                <div className="flex gap-3">
                  <div className={`mt-0.5 p-1 rounded ${
                    issue.severity === 'CRITICAL' || issue.severity === 'HIGH' ? 'text-red-400 bg-red-950/25' : 'text-amber-400 bg-amber-950/25'
                  }`}>
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-200 leading-tight">{issue.title}</h4>
                    <div className="flex items-center gap-2 mt-1.5 font-mono text-[9px]">
                      <span className="text-indigo-400 font-semibold">{issue.resource}</span>
                      <span className="text-gray-600">|</span>
                      <span className={`px-1.5 py-0.5 rounded border ${getCategoryColor(issue.category)}`}>
                        {issue.category}
                      </span>
                    </div>
                  </div>
                </div>
                {getSeverityBadge(issue.severity)}
              </div>
            ))
          )}
        </div>
      </div>

      {/* AI Remediation Detail Panel */}
      <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl flex flex-col h-[560px] justify-between">
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          <div className="flex items-center gap-2 mb-1 border-b border-gray-800 pb-3">
            <FileText className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider font-mono">
              AI Security Remediation
            </h3>
          </div>

          {activeIssue ? (
            <div className="space-y-4 text-xs animate-fadeIn">
              {/* Title & Resource details */}
              <div>
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase block">Vulnerability</span>
                <h4 className="text-sm font-bold text-gray-200 mt-1 leading-snug">{activeIssue.title}</h4>
                <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-gray-400 bg-gray-900/40 p-2 border border-gray-800 rounded">
                  <span className="text-indigo-400 font-bold">TARGET:</span>
                  <span className="truncate">{activeIssue.resource}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase block">Risk Assessment</span>
                <p className="text-gray-300 leading-relaxed bg-gray-950/40 border border-gray-800 rounded-lg p-3">
                  {activeIssue.description}
                </p>
              </div>

              {/* Remediation */}
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase block">Remediation Patch / Config</span>
                <div className="bg-black/80 p-3 rounded-lg border border-gray-800 font-mono text-[10px] text-indigo-300 overflow-x-auto whitespace-pre leading-relaxed">
                  {activeIssue.remediation}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-gray-500 flex flex-col items-center justify-center h-[340px]">
              <HelpCircle className="h-8 w-8 text-gray-600 mb-2" />
              <span className="text-xs">No issue selected.</span>
              <span className="text-[10px] text-gray-600 mt-1 max-w-[200px]">
                Trigger a scan and select an issue from the left console to generate a remediation report.
              </span>
            </div>
          )}
        </div>

        {activeIssue && (
          <div className="pt-4 border-t border-gray-800">
            <button
              onClick={() => {
                alert(`Applying AI patch to secure ${activeIssue.resource}... Config file written!`);
              }}
              className="w-full py-2 px-4 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg hover:shadow-emerald-950/20"
            >
              <ShieldCheck className="h-4 w-4" />
              Apply Compliance Patch
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
