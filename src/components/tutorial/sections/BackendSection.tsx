/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Database } from "lucide-react";

export default function BackendSection() {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-gray-800 pb-2">
        <Database className="h-4 w-4 text-indigo-400" />
        1. REST API Backend Design (FastAPI + PostgreSQL)
      </h4>

      <p className="text-gray-300">
        Our production app's backplane utilizes <strong>FastAPI</strong>, a
        modern, high-performance web framework for Python. It aggregates webhook
        events from GitHub, validates payloads, parses failure logs, and exposes
        system statuses to monitoring services.
      </p>

      <div className="bg-black/80 rounded p-3 font-mono text-[10px] text-indigo-300 border border-gray-900 space-y-1">
        <div># Start development backend server</div>
        <div className="text-white">
          pip install fastapi uvicorn sqlalchemy psycopg2
        </div>
        <div className="text-white">
          uvicorn main:app --reload --port 8000
        </div>
      </div>

      <ul className="list-disc list-inside space-y-1.5 text-gray-400">
        <li>FastAPI REST APIs</li>
        <li>GitHub Webhook Processing</li>
        <li>SQLAlchemy ORM Integration</li>
        <li>PostgreSQL Database</li>
        <li>CORS Middleware</li>
      </ul>
    </div>
  );
}