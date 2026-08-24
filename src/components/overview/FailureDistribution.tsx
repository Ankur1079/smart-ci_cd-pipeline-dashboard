/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import { Activity } from "lucide-react";
import { GitHubRepo } from "../../types/dashboard";

interface Props {
  repos: GitHubRepo[];
}

export default function FailureDistribution({ repos }: Props) {

  const success = repos.filter(
    repo => repo.lastBuild.status === "success"
  ).length;

  const failed = repos.filter(
    repo => repo.lastBuild.status === "failed"
  ).length;

  const running = repos.filter(
    repo => repo.lastBuild.status === "running"
  ).length;

  const queued = repos.filter(
    repo => repo.lastBuild.status === "queued"
  ).length;

  const chartData = [
    {
      name: "Success",
      value: success,
      color: "#10b981",
    },
    {
      name: "Failed",
      value: failed,
      color: "#ef4444",
    },
    {
      name: "Running",
      value: running,
      color: "#3b82f6",
    },
    {
      name: "Queued",
      value: queued,
      color: "#f59e0b",
    },
  ].filter(item => item.value > 0);

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm h-full">

      <div className="mb-5">

        <h3 className="text-xs uppercase font-bold tracking-widest text-slate-500 flex items-center gap-2">

          <Activity className="w-4 h-4 text-rose-600" />

          Workflow Status

        </h3>

        <p className="text-[11px] text-slate-400 mt-1">

          Distribution of latest GitHub Actions runs

        </p>

      </div>

      <div className="relative h-64">

        <ResponsiveContainer>

          <PieChart>

            <Pie
              data={chartData}
              innerRadius={70}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
            >

              {chartData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                />
              ))}

            </Pie>

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

          <span className="text-3xl font-black text-slate-800">

            {total}

          </span>

          <span className="text-xs text-slate-400 uppercase tracking-widest">

            Pipelines

          </span>

        </div>

      </div>

      <div className="mt-6 space-y-3">

        {chartData.map((item) => (

          <div
            key={item.name}
            className="flex justify-between items-center text-sm"
          >

            <div className="flex items-center gap-2">

              <span
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-slate-600">

                {item.name}

              </span>

            </div>

            <span className="font-bold text-slate-800">

              {item.value}

            </span>

          </div>

        ))}

      </div>

    </div>
  );
}