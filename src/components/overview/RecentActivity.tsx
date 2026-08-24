/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CheckCircle2,
  XCircle,
  Loader2,
  Github,
  GitBranch,
} from "lucide-react";

import { GitHubRepo } from "../../types/dashboard";

interface Props {
  repos: GitHubRepo[];
}

export default function RecentActivity({ repos }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm">

      <div className="flex justify-between items-center mb-6">

        <div>

          <h3 className="text-xs uppercase font-bold tracking-widest text-slate-500 flex items-center gap-2">

            <Github className="w-4 h-4 text-indigo-600" />

            Recent GitHub Activity

          </h3>

          <p className="text-[11px] text-slate-400 mt-1">

            Latest workflow execution from connected repositories

          </p>

        </div>

      </div>

      <div className="space-y-4">

        {repos.map((repo) => {

          const build = repo.lastBuild;

          return (

            <div
              key={repo.id}
              className="flex justify-between items-center border border-slate-200 rounded-2xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
            >

              <div className="flex items-center gap-4">

                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">

                  <Github className="w-6 h-6 text-slate-600" />

                </div>

                <div>

                  <h3 className="font-bold text-slate-800">

                    {repo.owner}/{repo.name}

                  </h3>

                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">

                    <GitBranch className="w-3 h-3" />

                    {repo.activeBranch}

                    <span>•</span>

                    {build.commitHash}

                  </div>

                  <p className="text-xs text-slate-400 mt-1">

                    {build.commitMessage}

                  </p>

                </div>

              </div>

              <div className="text-right">

                {build.status === "success" && (

                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">

                    <CheckCircle2 size={14} />

                    Success

                  </span>

                )}

                {build.status === "failed" && (

                  <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 px-3 py-1 rounded-full text-xs font-bold">

                    <XCircle size={14} />

                    Failed

                  </span>

                )}

                {build.status === "running" && (

                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">

                    <Loader2 size={14} className="animate-spin" />

                    Running

                  </span>

                )}

                {build.status === "queued" && (

                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">

                    Queued

                  </span>

                )}

                <div className="text-[11px] text-slate-400 mt-2">

                  {build.durationMs
                    ? `${Math.round(build.durationMs / 1000)} sec`
                    : "Pending"}

                </div>

              </div>

            </div>

          );

        })}

        {repos.length === 0 && (

          <div className="text-center py-12 text-slate-400">

            No repositories connected.

          </div>

        )}

      </div>

    </div>
  );
}