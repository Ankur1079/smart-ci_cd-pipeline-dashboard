/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Database, Github, Terminal, Server, Activity } from 'lucide-react';

interface TutorialPanelProps {
  activeTutorialSection: 'backend' | 'github-api' | 'cicd' | 'docker' | 'grafana';
  setActiveTutorialSection: (section: 'backend' | 'github-api' | 'cicd' | 'docker' | 'grafana') => void;
}

export default function TutorialPanel({
  activeTutorialSection,
  setActiveTutorialSection,
}: TutorialPanelProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-md grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Left sidebar nav for steps */}
      <div className="md:col-span-4 space-y-1.5">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 mb-2.5">Project Architecture Steps</h3>
        
        <button
          onClick={() => setActiveTutorialSection('backend')}
          className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
            activeTutorialSection === 'backend'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Database className="h-4 w-4 shrink-0" />
          1. FastAPI Backend Setup
        </button>

        <button
          onClick={() => setActiveTutorialSection('github-api')}
          className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
            activeTutorialSection === 'github-api'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Github className="h-4 w-4 shrink-0" />
          2. GitHub API Integration
        </button>

        <button
          onClick={() => setActiveTutorialSection('cicd')}
          className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
            activeTutorialSection === 'cicd'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Terminal className="h-4 w-4 shrink-0" />
          3. CI/CD Pipeline Flow
        </button>

        <button
          onClick={() => setActiveTutorialSection('docker')}
          className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
            activeTutorialSection === 'docker'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Server className="h-4 w-4 shrink-0" />
          4. Docker Integration
        </button>

        <button
          onClick={() => setActiveTutorialSection('grafana')}
          className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
            activeTutorialSection === 'grafana'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Activity className="h-4 w-4 shrink-0" />
          5. Grafana & Metrics Dashboard
        </button>
      </div>

      {/* Right content panel for steps */}
      <div className="md:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-5 text-xs leading-relaxed space-y-4 shadow-inner">
        {activeTutorialSection === 'backend' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Database className="h-4 w-4 text-indigo-600" />
              1. REST API Backend Design (FastAPI + PostgreSQL)
            </h4>
            <p className="text-slate-600">
              Our production app's backplane utilizes <strong>FastAPI</strong>, a modern, high-performance web framework for Python. It aggregates webhook events from GitHub, validates payloads, parses failure logs via Gemini, and exposes system statuses to Prometheus.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-[10px] text-indigo-200 border border-slate-950 space-y-1">
              <div># Start development backend server</div>
              <div className="text-slate-100">pip install fastapi uvicorn sqlalchemy psycopg2</div>
              <div className="text-slate-100">uvicorn main:app --reload --port 8000</div>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-slate-500 font-bold">
              <li>Generates automated, interactive OpenAPI documentation.</li>
              <li>Implements secure CORS middlewares allowing instant client-side hookups.</li>
              <li>Integrates SQLAlchemy ORM to log and update pipeline commits and step timelines.</li>
            </ul>
          </div>
        )}

        {activeTutorialSection === 'github-api' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Github className="h-4 w-4 text-indigo-600" />
              2. Official GitHub API & Webhooks
            </h4>
            <p className="text-slate-600">
              To keep track of real-world commits, we hook into GitHub's official REST endpoints and event buses. The client registers incoming push notifications, triggers runs, and queries step histories.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-[10px] text-indigo-200 border border-slate-950 space-y-1">
              <div># Webhook registration payload template</div>
              <div className="text-slate-100">{"{"}</div>
              <div className="text-slate-100">{"  \"name\": \"web\","}</div>
              <div className="text-slate-100">{"  \"active\": true,"}</div>
              <div className="text-slate-100">{"  \"events\": [\"push\", \"pull_request\"],"}</div>
              <div className="text-slate-100">{"  \"config\": { \"url\": \"https://api.yourdomain.com/webhook\" }"}</div>
              <div className="text-slate-100">{"}"}</div>
            </div>
            <p className="text-slate-500 font-bold">
              This provides live synchronization. Whenever developers push code or launch pull requests, GitHub actions immediately run and notify our centralized database dashboard of stage changes.
            </p>
          </div>
        )}

        {activeTutorialSection === 'cicd' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Terminal className="h-4 w-4 text-indigo-600" />
              3. Multi-Stage Pipeline Workflows
            </h4>
            <p className="text-slate-600">
              A robust DevOps workspace splits building into small, testable blocks. Our workflow progresses linearly, validating formatting, compiling packages, running tests, and managing registry uploads.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-center font-mono">
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-700 font-bold">
                <strong>1. Quality Gates</strong><br /><span className="text-slate-500">Lints & Unit tests</span>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-700 font-bold">
                <strong>2. Compilation</strong><br /><span className="text-slate-500">Builds container layers</span>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-700 font-bold">
                <strong>3. Production</strong><br /><span className="text-slate-500">CDN push & health checks</span>
              </div>
            </div>
            <p className="text-slate-550 font-medium">
              If formatting fails or test assertions fail, the system pauses immediately, logs the errors, aborts downstream image building, and notifies core developer channels to safeguard live clusters.
            </p>
          </div>
        )}

        {activeTutorialSection === 'docker' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Server className="h-4 w-4 text-indigo-600" />
              4. Dockerization & Container Architectures
            </h4>
            <p className="text-slate-600">
              We containerize our systems to ensure identical execution profiles in local development, test runners, and production servers. Our multi-stage Docker configurations minimize image payloads while maximizing speed.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-[10px] text-indigo-200 border border-slate-950 space-y-1">
              <div># Multi-Stage Dockerfile template</div>
              <div className="text-slate-100">FROM python:3.11-alpine AS builder</div>
              <div className="text-slate-100">WORKDIR /app && COPY requirements.txt . && pip install --user -r requirements.txt</div>
              <div className="text-slate-100">FROM python:3.11-alpine AS runner</div>
              <div className="text-slate-100">COPY --from=builder /root/.local /root/.local</div>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-slate-500 font-bold">
              <li>Separates build-time dependencies from slim execution runtimes.</li>
              <li>Bypasses standard compilation bloat, shaving image sizes down from 1GB to 80MB.</li>
              <li>Ensures consistent file mounts, environment profiles, and networking.</li>
            </ul>
          </div>
        )}

        {activeTutorialSection === 'grafana' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              5. Prometheus & Grafana Metric Dashboarding
            </h4>
            <p className="text-slate-600">
              In professional cloud engineering, we rely on observability engines like Prometheus and Grafana. The application exposes live telemetry counters (CPU, RAM, API response latency, and deployment status) that Grafana scrapes and visualizes.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-[10px] text-indigo-200 border border-slate-950 space-y-1">
              <div># Scraping setup inside prometheus.yml</div>
              <div className="text-slate-100">scrape_configs:</div>
              <div className="text-slate-100">  - job_name: 'smart-pipeline-backend'</div>
              <div className="text-slate-100">    scrape_interval: 5s</div>
              <div className="text-slate-100">    static_configs:</div>
              <div className="text-slate-100">      - targets: ['localhost:8000']</div>
            </div>
            <p className="text-slate-500 font-bold">
              By keeping an eye on these live charts, team leads can immediately detect traffic anomalies, deployment frequency, failure rates, and memory degradation trends before they trigger outages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
