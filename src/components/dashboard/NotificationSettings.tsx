/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Slack, Mail, CheckCircle2, RefreshCw } from 'lucide-react';

interface NotificationSettingsProps {
  slackWebhookUrl: string;
  setSlackWebhookUrl: (url: string) => void;
  notificationEmail: string;
  setNotificationEmail: (email: string) => void;
  isSavedConfig: boolean;
  setIsSavedConfig: (saved: boolean) => void;
}

export default function NotificationSettings({
  slackWebhookUrl,
  setSlackWebhookUrl,
  notificationEmail,
  setNotificationEmail,
  isSavedConfig,
  setIsSavedConfig,
}: NotificationSettingsProps) {
  const handleSaveNotificationConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavedConfig(false);
    setTimeout(() => {
      setIsSavedConfig(true);
    }, 1200);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-md space-y-4">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Notification Channels</h3>
      </div>

      <form onSubmit={handleSaveNotificationConfig} className="space-y-4">
        <div className="space-y-3.5">
          {/* Slack Webhook Input */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 font-mono uppercase block flex items-center gap-1.5 font-bold tracking-wider">
              <Slack className="h-4 w-4 text-indigo-600" /> Slack Incoming Webhook
            </label>
            <input
              type="url"
              required
              value={slackWebhookUrl}
              onChange={(e) => {
                setSlackWebhookUrl(e.target.value);
                setIsSavedConfig(false);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 font-mono"
            />
          </div>

          {/* Email recipient Input */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 font-mono uppercase block flex items-center gap-1.5 font-bold tracking-wider">
              <Mail className="h-4 w-4 text-emerald-600" /> Email Alert Recipient
            </label>
            <input
              type="email"
              required
              value={notificationEmail}
              onChange={(e) => {
                setNotificationEmail(e.target.value);
                setIsSavedConfig(false);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSavedConfig}
          className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            isSavedConfig
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default shadow-sm'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10'
          }`}
        >
          {isSavedConfig ? (
            <>
              <CheckCircle2 className="h-4 w-4" /> Channels Synced & Live
            </>
          ) : (
            <>
              Save Configuration
            </>
          )}
        </button>
      </form>
    </div>
  );
}
