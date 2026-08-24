/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Server } from "lucide-react";

export default function DockerSection() {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-gray-800 pb-2">
        <Server className="h-4 w-4 text-indigo-400" />
        4. Docker Integration
      </h4>

      <p className="text-gray-300">
        The backend, frontend and monitoring stack run inside Docker containers
        to ensure consistent development and production environments.
      </p>

      <div className="bg-black/80 rounded p-3 font-mono text-[10px] text-indigo-300 border border-gray-900">
        docker compose up --build
      </div>

      <ul className="list-disc list-inside space-y-1.5 text-gray-400">
        <li>FastAPI Container</li>
        <li>PostgreSQL Container</li>
        <li>Grafana Container</li>
        <li>Prometheus Container</li>
      </ul>
    </div>
  );
}