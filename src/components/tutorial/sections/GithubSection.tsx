/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Github } from "lucide-react";

export default function GithubSection() {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-gray-800 pb-2">
        <Github className="h-4 w-4 text-indigo-400" />
        2. GitHub API Integration
      </h4>

      <p className="text-gray-300">
        Smart CI/CD Dashboard integrates with GitHub REST API and GitHub Actions
        to monitor repositories, commits, branches, workflow runs and deployment
        history in real time.
      </p>

      <div className="bg-black/80 rounded p-3 font-mono text-[10px] text-indigo-300 border border-gray-900 space-y-1">
        <div>GET /user/repos</div>
        <div>GET /repos/:owner/:repo/actions/runs</div>
        <div>POST GitHub Webhooks</div>
      </div>

      <ul className="list-disc list-inside space-y-1.5 text-gray-400">
        <li>Repository Metadata</li>
        <li>Workflow Runs</li>
        <li>Commit History</li>
        <li>Branch Monitoring</li>
        <li>Webhook Events</li>
      </ul>
    </div>
  );
}