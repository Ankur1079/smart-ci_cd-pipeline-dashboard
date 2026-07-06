/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { LogLine } from '../types';
import { Terminal, Cpu, Play, Search, AlertCircle, Copy, Check, Sparkles, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface LogAnalyzerProps {
  logs: LogLine[];
  onAddLog: (log: LogLine) => void;
  selectedServiceFilter: string;
  onClearFilter: () => void;
}

export default function LogAnalyzer({
  logs,
  onAddLog,
  selectedServiceFilter,
  onClearFilter,
}: LogAnalyzerProps) {
  const [service, setService] = useState<string>('all');
  const [logLevel, setLogLevel] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [diagnosisLoading, setDiagnosisLoading] = useState<boolean>(false);
  const [diagnosticResult, setDiagnosticResult] = useState<{
    explanation: string;
    rootCause: string;
    suggestedCommands: string[];
    preventionSteps: string[];
    impactSeverity: string;
  } | null>(null);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Sync service filter with parent selection
  useEffect(() => {
    if (selectedServiceFilter) {
      setService(selectedServiceFilter);
    }
  }, [selectedServiceFilter]);

  // Scroll terminal to bottom on new logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Unique services lists for dropdown filtering
  const services = ['all', ...Array.from(new Set(logs.map((l) => l.service)))];

  const filteredLogs = logs.filter((log) => {
    const serviceMatch = service === 'all' || log.service === service;
    const levelMatch = logLevel === 'all' || log.level === logLevel;
    return serviceMatch && levelMatch;
  });

  const getLogLevelStyle = (level: string) => {
    switch (level) {
      case 'INFO': return 'text-emerald-400 font-bold';
      case 'WARN': return 'text-amber-400 font-bold';
      case 'ERROR': return 'text-rose-400 font-bold';
      case 'FATAL': return 'text-red-500 font-extrabold bg-red-950/40 px-1 rounded animate-pulse';
      default: return 'text-gray-400';
    }
  };

  const handleCopyCommand = (cmd: string, index: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedId(`cmd-${index}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const triggerAIDiagnosis = async () => {
    setDiagnosisLoading(true);
    setDiagnosticResult(null);

    // Grab the last 15 filtered logs to analyze as context
    const contextLogsText = filteredLogs
      .slice(-15)
      .map((log) => `[${log.timestamp}] [${log.level}] [${log.service}] - ${log.message}`)
      .join('\n');

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logs: contextLogsText,
          serviceName: service === 'all' ? 'Cluster Aggregate' : service,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setDiagnosticResult(data);
      } else {
        console.error('Diagnosis error:', data);
        if (data.fallback) {
          setDiagnosticResult(data.fallback);
        }
      }
    } catch (error) {
      console.error('AI diagnosis request failed:', error);
    } finally {
      setDiagnosisLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Terminal Pane */}
      <div className="lg:col-span-2 bg-[#0d131f] border border-gray-800 rounded-xl p-5 shadow-xl flex flex-col h-[600px] relative">
        {/* Terminal Header */}
        <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider font-mono">
              Live Log Console (stdout)
            </h3>
          </div>
          {/* Controls */}
          <div className="flex gap-2 text-xs">
            {/* Service filter */}
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="bg-[#1E293B] border border-gray-700 rounded px-2.5 py-1 text-gray-300 font-mono focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Services</option>
              {services.filter(s => s !== 'all').map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {/* Log Level filter */}
            <select
              value={logLevel}
              onChange={(e) => setLogLevel(e.target.value)}
              className="bg-[#1E293B] border border-gray-700 rounded px-2.5 py-1 text-gray-300 font-mono focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Levels</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
              <option value="FATAL">FATAL</option>
            </select>

            {selectedServiceFilter && (
              <button
                onClick={onClearFilter}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 px-2.5 py-1 rounded cursor-pointer transition-colors"
              >
                Clear Pin
              </button>
            )}
          </div>
        </div>

        {/* Console logs */}
        <div className="flex-1 overflow-y-auto bg-black/40 border border-gray-950 rounded-lg p-4 font-mono text-xs space-y-2 h-96 scrollbar-thin scrollbar-thumb-gray-800">
          {filteredLogs.length === 0 ? (
            <div className="text-gray-500 flex flex-col items-center justify-center h-full text-center">
              <Search className="h-5 w-5 mb-2 text-gray-600" />
              <span>No logs found matching current query parameters.</span>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="flex gap-2 items-start leading-5 select-text hover:bg-gray-900/40 py-0.5 rounded px-1 group">
                <span className="text-gray-500 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className={getLogLevelStyle(log.level)}>[{log.level}]</span>
                <span className="text-indigo-300 font-semibold select-none">[{log.service}]</span>
                <span className="text-gray-300 flex-1 break-all">{log.message}</span>
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>

        {/* Terminal status line */}
        <div className="mt-4 flex justify-between items-center text-[10px] text-gray-500 font-mono uppercase tracking-wide border-t border-gray-800/40 pt-3">
          <span>{filteredLogs.length} matching lines shown</span>
          <span className="flex items-center gap-1.5 animate-pulse text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            ELK STACK / PROMETHEUS AGENT CONNECTED
          </span>
        </div>
      </div>

      {/* AI Diagnostic Side Panel */}
      <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl flex flex-col justify-between h-[600px]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <h3 className="text-base font-bold text-gray-100">AI Log Diagnostician</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            Utilizes Gemini models to parse logs, deduce failures, and generate fix instructions instantly.
          </p>

          <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
            {diagnosisLoading ? (
              <div className="py-20 flex flex-col items-center justify-center text-center">
                <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin mb-3" />
                <span className="text-xs text-gray-400 font-mono">Querying Gemini model...</span>
                <span className="text-[10px] text-gray-500 mt-1">Deducing failure dependencies</span>
              </div>
            ) : diagnosticResult ? (
              <div className="space-y-4 text-xs animate-fadeIn">
                {/* Severity Badge */}
                <div className="flex justify-between items-center bg-gray-900/40 p-2.5 border border-gray-800 rounded-lg">
                  <span className="text-gray-400 font-mono">Severity Rating:</span>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                    diagnosticResult.impactSeverity === 'HIGH'
                      ? 'bg-red-950/60 text-red-400 border border-red-900'
                      : 'bg-amber-950/60 text-amber-400 border border-amber-900'
                  }`}>
                    {diagnosticResult.impactSeverity} RISK
                  </span>
                </div>

                {/* Explanation */}
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-200">Issue Overview</h4>
                  <p className="text-gray-300 leading-relaxed bg-gray-950/40 border border-gray-800/80 rounded-lg p-3">
                    {diagnosticResult.explanation}
                  </p>
                </div>

                {/* Root Cause */}
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-200">Root Cause</h4>
                  <div className="bg-amber-950/10 border border-amber-900/30 text-amber-300 rounded-lg p-3">
                    {diagnosticResult.rootCause}
                  </div>
                </div>

                {/* Suggested Commands */}
                {diagnosticResult.suggestedCommands.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-gray-200">Remediation Terminal Commands</h4>
                    <div className="space-y-2">
                      {diagnosticResult.suggestedCommands.map((cmd, idx) => (
                        <div key={idx} className="flex flex-col bg-black/60 rounded border border-gray-800 font-mono text-[10px]">
                          <div className="flex justify-between items-center bg-[#0e1424] px-2 py-1 border-b border-gray-800">
                            <span className="text-gray-400">bash / cli</span>
                            <button
                              onClick={() => handleCopyCommand(cmd, idx)}
                              className="text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === `cmd-${idx}` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-400" />
                                  <span className="text-[9px] text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span className="text-[9px]">Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="p-2.5 text-indigo-300 overflow-x-auto whitespace-pre">{cmd}</pre>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Prevention Steps */}
                {diagnosticResult.preventionSteps.length > 0 && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-gray-200">Prevention Guidelines</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-300 pl-1 leading-relaxed">
                      {diagnosticResult.preventionSteps.map((step, idx) => (
                        <li key={idx} className="marker:text-indigo-400">{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-24 flex flex-col items-center justify-center text-center">
                <AlertCircle className="h-8 w-8 text-gray-600 mb-3" />
                <span className="text-xs text-gray-400">Diagnostic console inactive.</span>
                <span className="text-[10px] text-gray-500 mt-1 max-w-[200px]">
                  Click the diagnostic trigger below to analyze the active console stream log.
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-800">
          <button
            onClick={triggerAIDiagnosis}
            disabled={diagnosisLoading || filteredLogs.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/20 hover:shadow-indigo-950/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            Analyze Logs with Gemini AI
          </button>
        </div>
      </div>
    </div>
  );
}
