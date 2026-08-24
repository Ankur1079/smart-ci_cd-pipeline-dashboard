/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { Cpu } from "lucide-react";
import { GitHubRepo } from "../../types/dashboard";

interface Props {
  repos: GitHubRepo[];
}

export default function MetricsChart({ repos }: Props) {
  const chartData = repos.map((repo) => ({
    name: repo.name,
    duration:
      repo.lastBuild.durationMs != null
        ? Math.round(repo.lastBuild.durationMs / 1000)
        : 0,
    status:
      repo.lastBuild.status === "success"
        ? 100
        : repo.lastBuild.status === "failed"
        ? 40
        : repo.lastBuild.status === "running"
        ? 70
        : 20,
  }));

  if (repos.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm h-full flex items-center justify-center">
        <div className="text-center">
          <Cpu className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-4 font-semibold text-slate-500">
            No build metrics available
          </p>
          <p className="text-sm text-slate-400">
            Push a workflow to GitHub Actions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm h-full">
      <div className="mb-5">
        <h3 className="text-xs uppercase tracking-widest font-bold text-slate-500 flex items-center gap-2">
          <Cpu className="h-4 w-4 text-indigo-600" />
          Build Duration Metrics
        </h3>

        <p className="text-[11px] text-slate-400 mt-1">
          Latest GitHub Actions build duration by repository
        </p>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="buildGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#6366f1"
                  stopOpacity={0.25}
                />

                <stop
                  offset="95%"
                  stopColor="#6366f1"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              unit="s"
            />

            <Tooltip
              formatter={(value) => [
                 `${Number(value ?? 0)}s`,
                 "Build Time",
          ]}
              contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  background: "#fff",
                 }}
              />

            <Area
              type="monotone"
              dataKey="duration"
              stroke="#6366f1"
              strokeWidth={3}
              fill="url(#buildGradient)"
              isAnimationActive
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}