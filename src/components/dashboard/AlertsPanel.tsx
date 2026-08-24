/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, CheckCircle2, Slack, Mail, Trash2, Clock } from 'lucide-react';
import { PipelineAlert } from '../../types/dashboard';

interface AlertsPanelProps {
  alerts: PipelineAlert[];
  onResolveAlert: (alertId: string) => void;
  onClearAlerts: () => void;
}

export default function AlertsPanel({
  alerts,
  onResolveAlert,
  onClearAlerts,
}: AlertsPanelProps) {
  const activeAlerts = alerts.filter(a => a.status === 'active');
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved');

  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-md space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-800">Dispatched Notification Incidents</h3>
          <p className="text-xs text-slate-500">Review system warnings broadcasted to connected channels</p>
        </div>
        {alerts.length > 0 && (
          <button
            onClick={onClearAlerts}
            className="text-[11px] bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 font-semibold shadow-sm"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
          <h4 className="text-sm font-bold text-slate-800">Operational Slate is Clear</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">No pipeline compilation failures or environment outages are currently registered in this workspace.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Active Incidents */}
          {activeAlerts.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 animate-pulse" /> Active Outages ({activeAlerts.length})
              </h4>

              <div className="space-y-3">
                {activeAlerts.map(alert => (
                  <div
                     key={alert.id}
                     className="p-4 bg-rose-50/50 border border-rose-100 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{alert.repoName}</span>
                        <span className="text-[10px] font-mono text-slate-500">({alert.version})</span>
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold font-mono bg-rose-100 text-rose-700 border border-rose-200 tracking-wider">
                          CRITICAL
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-700">"{alert.errorSummary}"</p>

                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-500" />
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                        <span>Author: <strong className="text-slate-600">{alert.author}</strong></span>
                        <span className="flex items-center gap-1.5">
                          Dispatched:
                          {alert.channelsSent.includes('Slack') && <Slack className="h-3 w-3 text-indigo-500" title="Slack Webhook" />}
                          {alert.channelsSent.includes('Email') && <Mail className="h-3 w-3 text-emerald-600" title="Email recipient" />}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onResolveAlert(alert.id)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition-all cursor-pointer shadow-lg shadow-emerald-600/10 shrink-0 self-end sm:self-center"
                    >
                      Acknowledge & Resolve
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resolved History */}
          {resolvedAlerts.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Resolved Incidents ({resolvedAlerts.length})
              </h4>

              <div className="space-y-2">
                {resolvedAlerts.map(alert => (
                  <div
                    key={alert.id}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-800">{alert.repoName}</span>
                        <span className="text-[10px] font-mono text-slate-500">({alert.version})</span>
                        <span className="text-[10px] text-emerald-600 font-mono font-bold">✓ Resolved</span>
                      </div>
                      <p className="text-[11px] text-slate-600 italic">"{alert.errorSummary}"</p>
                    </div>

                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(alert.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
