/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { PerformanceMetric } from '../../types/dashboard';

interface MetricsChartsProps {
  analyticsData: PerformanceMetric[];
}

export default function MetricsCharts({ analyticsData }: MetricsChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Daily Deploys and Failures */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-md space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Daily Production Deployment Frequency</h3>
          <p className="text-xs text-slate-500">Total successful deploys mapped against failing pipeline incidents</p>
        </div>
        
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                itemStyle={{ fontSize: '11px', color: '#1e293b' }}
              />
              <Legend wrapperStyle={{ fontSize: '10px' }} />
              <Bar dataKey="deploys" name="Successful Deploys" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="failures" name="Pipeline Failures" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lead Time trend */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-md space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Lead Time to Change (Commit to Production)</h3>
          <p className="text-xs text-slate-500">The historical duration from code push to active CDN deployments</p>
        </div>
        
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                itemStyle={{ fontSize: '11px', color: '#1e293b' }}
              />
              <Line type="monotone" dataKey="leadTimeMin" name="Lead Time (Minutes)" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
