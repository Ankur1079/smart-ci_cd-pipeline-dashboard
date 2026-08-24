/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Terminal } from "lucide-react";

export default function CICDSection() {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-gray-800 pb-2">
        <Terminal className="h-4 w-4 text-indigo-400" />
        3. CI/CD Pipeline Flow
      </h4>

      <p className="text-gray-300">
        Every commit automatically triggers a CI/CD pipeline consisting of
        quality checks, testing, build, deployment and monitoring.
      </p>

      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <div className="bg-slate-900 p-2 rounded border border-gray-800">
          Lint
        </div>
        <div className="bg-slate-900 p-2 rounded border border-gray-800">
          Test
        </div>
        <div className="bg-slate-900 p-2 rounded border border-gray-800">
          Deploy
        </div>
      </div>

      <ul className="list-disc list-inside space-y-1.5 text-gray-400">
        <li>GitHub Actions</li>
        <li>Automatic Build</li>
        <li>Unit Testing</li>
        <li>Deployment</li>
      </ul>
    </div>
  );
}