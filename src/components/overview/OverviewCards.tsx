/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Activity,
  Clock,
  ShieldCheck,
  GitBranch
} from "lucide-react";
import { GitHubRepo } from "../../types/dashboard";

interface Props {
  repos: GitHubRepo[];
  buildSuccessRate: number;
}

export default function OverviewCards({
  repos,
  buildSuccessRate,
}: Props) {

  const totalRepos = repos.length;

  const successfulBuilds = repos.filter(
    repo => repo.lastBuild.status === "success"
  ).length;

  const failedBuilds = repos.filter(
    repo => repo.lastBuild.status === "failed"
  ).length;

  const runningBuilds = repos.filter(
    repo =>
      repo.lastBuild.status === "running" ||
      repo.lastBuild.status === "queued"
  ).length;

  const cards = [
    {
      title: "Repository Health",
      value: `${buildSuccessRate}%`,
      subtitle: `${successfulBuilds} Successful Builds`,
      icon: Activity,
      color: "indigo",
    },
    {
      title: "Repositories",
      value: totalRepos,
      subtitle: `${runningBuilds} Active Pipelines`,
      icon: GitBranch,
      color: "cyan",
    },
    {
      title: "Pipeline Failures",
      value: failedBuilds,
      subtitle: "Latest Workflow Runs",
      icon: ShieldCheck,
      color: "rose",
    },
    {
      title: "Running Builds",
      value: runningBuilds,
      subtitle: "GitHub Actions",
      icon: Clock,
      color: "emerald",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

      {cards.map((card) => {

        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-center">

              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center
                ${
                  card.color === "indigo"
                    ? "bg-indigo-50 text-indigo-600"
                    : card.color === "cyan"
                    ? "bg-cyan-50 text-cyan-600"
                    : card.color === "rose"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                <Icon size={22} />
              </div>

              <span className="text-[10px] font-mono uppercase text-slate-400">
                LIVE
              </span>

            </div>

            <div className="mt-6">

              <h2 className="text-3xl font-black text-slate-800">
                {card.value}
              </h2>

              <p className="text-sm font-semibold text-slate-600 mt-2">
                {card.title}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                {card.subtitle}
              </p>

            </div>

          </div>
        );

      })}

    </div>
  );
}