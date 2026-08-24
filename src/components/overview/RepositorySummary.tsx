/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Github,
  Star,
  GitFork,
  Code2,
  GitBranch,
  ExternalLink,
} from "lucide-react";

import { GitHubRepo } from "../../types/dashboard";

interface Props {
  repos: GitHubRepo[];
}

export default function RepositorySummary({ repos }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm">

      <div className="flex justify-between items-center mb-6">

        <div>

          <h3 className="text-xs uppercase font-bold tracking-widest text-slate-500 flex items-center gap-2">

            <Github className="w-4 h-4 text-indigo-600" />

            Connected Repositories

          </h3>

          <p className="text-[11px] text-slate-400 mt-1">

            Live GitHub repositories connected with Smart Pipeline Dashboard

          </p>

        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {repos.map((repo) => (

          <div
            key={repo.id}
            className="border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all"
          >

            <div className="flex justify-between">

              <div>

                <h3 className="font-bold text-slate-800">

                  {repo.name}

                </h3>

                <p className="text-xs text-slate-500 mt-1">

                  {repo.owner}

                </p>

              </div>

              <Github className="text-slate-500" />

            </div>

            <div className="mt-5 space-y-3 text-sm">

              <div className="flex justify-between">

                <span className="flex items-center gap-2 text-slate-500">

                  <Code2 size={16} />

                  Language

                </span>

                <span className="font-semibold">

                  {repo.language}

                </span>

              </div>

              <div className="flex justify-between">

                <span className="flex items-center gap-2 text-slate-500">

                  <GitBranch size={16} />

                  Branch

                </span>

                <span className="font-semibold">

                  {repo.activeBranch}

                </span>

              </div>

              <div className="flex justify-between">

                <span className="flex items-center gap-2 text-slate-500">

                  <Star size={16} />

                  Framework

                </span>

                <span className="font-semibold">

                  {repo.framework}

                </span>

              </div>

              {"stars" in repo && (

                <div className="flex justify-between">

                  <span className="flex items-center gap-2 text-slate-500">

                    <Star size={16} />

                    Stars

                  </span>

                  <span className="font-semibold">

                    {(repo as any).stars}

                  </span>

                </div>

              )}

              {"forks" in repo && (

                <div className="flex justify-between">

                  <span className="flex items-center gap-2 text-slate-500">

                    <GitFork size={16} />

                    Forks

                  </span>

                  <span className="font-semibold">

                    {(repo as any).forks}

                  </span>

                </div>

              )}

            </div>

            {"url" in repo && (

              <a
                href={(repo as any).url}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl text-sm font-semibold transition-all"
              >

                Open Repository

                <ExternalLink size={16} />

              </a>

            )}

          </div>

        ))}

      </div>

      {repos.length === 0 && (

        <div className="py-10 text-center text-slate-400">

          No repositories found.

        </div>

      )}

    </div>
  );
}