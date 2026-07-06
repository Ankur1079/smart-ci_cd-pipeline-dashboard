/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AlertRule, SlackMessage } from '../types';
import { Bell, BellOff, Settings, Check, Mail, MessageSquare, Send, Trash2, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface AlertsManagerProps {
  alertRules: AlertRule[];
  onToggleRule: (id: string) => void;
  slackHistory: SlackMessage[];
  onTriggerTestAlert: (rule: AlertRule) => void;
}

export default function AlertsManager({
  alertRules,
  onToggleRule,
  slackHistory,
  onTriggerTestAlert,
}: AlertsManagerProps) {
  const [activeTab, setActiveTab] = useState<'rules' | 'slack'>('rules');

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'cpu': return 'CPU Utilization';
      case 'ram': return 'RAM Consumption';
      case 'disk': return 'Disk Utilization';
      default: return 'Throughput';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Alert Config / Settings Rules */}
      <div className="lg:col-span-3 bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl flex flex-col h-[560px]">
        {/* Header */}
        <div className="border-b border-gray-800 pb-3 mb-4 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider flex items-center gap-2">
              <Bell className="h-4.5 w-4.5 text-indigo-400" />
              Operational Dispatch Configuration
            </h3>
            <p className="text-xs text-gray-400">Configure notifications threshold, Slack webhooks, and email routes</p>
          </div>
          <div className="flex gap-1.5 p-1 bg-[#0E1424] border border-gray-800 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setActiveTab('rules')}
              className={`px-3 py-1 rounded cursor-pointer transition-all ${
                activeTab === 'rules' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Dispatch Rules
            </button>
            <button
              onClick={() => setActiveTab('slack')}
              className={`px-3 py-1 rounded cursor-pointer transition-all flex items-center gap-1 ${
                activeTab === 'slack' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Slack Webhook Setup
            </button>
          </div>
        </div>

        {activeTab === 'rules' ? (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {alertRules.map((rule) => (
              <div
                key={rule.id}
                className={`p-4 border rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                  rule.enabled
                    ? 'border-gray-800 bg-[#0E1424]/60'
                    : 'border-gray-900 bg-gray-950/20 opacity-50'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${rule.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`} />
                    <h4 className="text-xs font-bold text-gray-200 leading-tight">{rule.name}</h4>
                  </div>
                  <p className="text-[11px] font-mono text-gray-400 leading-normal">
                    Fires when <strong className="text-gray-300">{getMetricIcon(rule.metric)}</strong> is{' '}
                    <strong className="text-gray-300">{rule.operator === 'gt' ? 'greater than' : 'less than'}</strong>{' '}
                    <strong className="text-indigo-400">{rule.threshold}%</strong> for{' '}
                    <strong className="text-gray-300">{rule.durationMinutes} minutes</strong>.
                  </p>

                  <div className="flex items-center gap-3 text-[10px] text-gray-500 font-mono">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3 text-indigo-400" />
                      Slack Enabled
                    </span>
                    {rule.channels.includes('email') && (
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3 text-emerald-400" />
                        Email Dispatcher
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-gray-800">
                  <button
                    onClick={() => onTriggerTestAlert(rule)}
                    disabled={!rule.enabled}
                    className="flex-1 md:flex-none py-1.5 px-3 bg-[#0E1424] border border-gray-700 hover:border-gray-500 disabled:opacity-30 disabled:cursor-not-allowed text-gray-300 text-xs font-semibold rounded flex items-center justify-center gap-1 cursor-pointer transition-all"
                  >
                    <Send className="h-3 w-3 text-indigo-400" />
                    Test Fire
                  </button>

                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className={`py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      rule.enabled
                        ? 'bg-amber-950/20 text-amber-400 border border-amber-900 hover:bg-amber-950/40'
                        : 'bg-emerald-950/20 text-emerald-400 border border-emerald-900 hover:bg-emerald-950/40'
                    }`}
                  >
                    {rule.enabled ? (
                      <>
                        <BellOff className="h-3 w-3" />
                        Disable
                      </>
                    ) : (
                      <>
                        <Bell className="h-3 w-3" />
                        Enable
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 space-y-4 text-xs pr-1">
            <div className="bg-[#0E1424] p-4 border border-gray-800 rounded-lg space-y-3">
               <h4 className="text-xs font-bold text-gray-200 font-mono">
                   Slack Integration
               </h4>

               <p className="text-gray-400 text-[11px] leading-relaxed">
                  Slack notifications are securely managed by the FastAPI backend.
                  Webhook credentials are stored as environment variables and are never
                  exposed to the frontend.
               </p>

               <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
               <span className="text-emerald-400 text-[11px] font-semibold">
                  Backend Integration Enabled
               </span>
             </div>
           </div>
            <div className="bg-emerald-950/20 border border-emerald-900/40 p-4 rounded-lg space-y-2 leading-relaxed text-gray-300">
              <span className="font-bold text-emerald-400">SMTP Server config:</span>
              <p className="text-[11px]">
                Operational notifications are routed through internal SMTP gateway <strong className="text-emerald-300 font-mono">smtp.devops.internal:587</strong> to distribution mailings <strong className="text-emerald-300 font-mono">noc-alerts@google.com</strong>. Alerts fire on edge states automatically.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Slack Live Simulator Sandbox Feed */}
      <div className="lg:col-span-2 bg-[#1C1F2E] border border-[#2D3142] rounded-xl p-5 shadow-xl flex flex-col h-[560px] relative">
        {/* Slack Workspace Header */}
        <div className="flex justify-between items-center border-b border-[#2D3142] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-700 font-extrabold text-[10px] text-white flex items-center justify-center font-mono">
              SL
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-100 font-sans leading-none">
                Slack Workspace
              </h3>
              <span className="text-[10px] text-gray-400">channel: #alerts-noc</span>
            </div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Slack Feed body */}
        <div className="flex-1 overflow-y-auto bg-[#1A1D2C] border border-[#2D3142] rounded-lg p-3 space-y-3 font-sans text-xs scrollbar-thin scrollbar-thumb-[#2D3142]">
          {slackHistory.length === 0 ? (
            <div className="text-gray-500 text-center py-32 flex flex-col items-center justify-center">
              <BellOff className="h-6 w-6 text-gray-600 mb-2 animate-pulse" />
              <span>NOC alerts feed is silent.</span>
              <span className="text-[10px] text-gray-600 mt-1 max-w-[160px]">
                Trigger deployment failures or click "Test Fire" to see live dispatches stream here.
              </span>
            </div>
          ) : (
            slackHistory.map((msg) => (
              <div key={msg.id} className="flex gap-2 items-start border-b border-[#24293A]/50 pb-2.5 last:border-0 leading-5">
                <div className="w-8 h-8 rounded bg-[#2D3142] flex items-center justify-center text-indigo-400 font-bold shrink-0 shadow font-mono text-[10px]">
                  BOT
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1 select-none">
                    <span className="font-bold text-gray-200">DevOps Alert Dispatcher</span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-gray-300 mb-2">{msg.text}</div>

                  {msg.attachments && msg.attachments.map((attach, idx) => (
                    <div
                      key={idx}
                      className="border-l-4 pl-3 py-1 bg-black/20 rounded-r border-[#2D3142] text-[11px] leading-relaxed"
                      style={{ borderLeftColor: attach.color }}
                    >
                      <strong className="text-gray-200 block font-bold mb-0.5">{attach.title}</strong>
                      <div className="text-gray-400 whitespace-pre-wrap">{attach.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
