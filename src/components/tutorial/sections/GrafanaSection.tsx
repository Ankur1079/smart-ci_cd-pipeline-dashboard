/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Activity } from "lucide-react";

export default function GrafanaSection() {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-gray-800 pb-2">
        <Activity className="h-4 w-4 text-indigo-400" />
        5. Grafana & Monitoring
      </h4>

      <p className="text-gray-300">
        Prometheus collects metrics from the backend while Grafana visualizes
        pipeline success rate, deployment frequency, response time and system
        health.
      </p>

      <div className="bg-black/80 rounded p-3 font-mono text-[10px] text-indigo-300 border border-gray-900">
        scrape_interval: 5s
      </div>

      <ul className="list-disc list-inside space-y-1.5 text-gray-400">
        <li>Pipeline Success Rate</li>
        <li>Deployment Frequency</li>
        <li>Response Time</li>
        <li>CPU & Memory Usage</li>
      </ul>
    </div>
  );
}