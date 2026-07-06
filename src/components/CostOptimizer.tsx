/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CostItem } from '../types';
import { DollarSign, Sparkles, TrendingDown, ArrowDownRight, RefreshCw, Layers, Check, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface CostOptimizerProps {
  costReport: {
    summary: string;
    totalCurrentSpend: number;
    totalPotentialSavings: number;
    recommendations: CostItem[];
  } | null;
  onRunOptimization: () => Promise<void>;
  optLoading: boolean;
}

export default function CostOptimizer({
  costReport,
  onRunOptimization,
  optLoading,
}: CostOptimizerProps) {
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  const handleApplyOptimization = (id: string) => {
    setAppliedIds((prev) => [...prev, id]);
  };

  const currentSpend = costReport?.totalCurrentSpend || 1105.00;
  const potentialSavings = costReport?.totalPotentialSavings || 386.50;
  const actualAppliedSavings = costReport?.recommendations
    .filter(rec => appliedIds.includes(rec.id))
    .reduce((acc, rec) => acc + (rec.potentialSavings || 0), 0) || 0;

  const currentActiveSpend = currentSpend - actualAppliedSavings;

  return (
    <div className="space-y-6">
      {/* FinOps Header Card */}
      <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-indigo-400" />
              AI-Powered FinOps Cost Optimization
            </h3>
            <p className="text-xs text-gray-400">
              Analyze compute, storage, and database utilization maps to trim monthly cloud expenditure safely.
            </p>
          </div>
          <button
            onClick={onRunOptimization}
            disabled={optLoading}
            className="w-full lg:w-auto py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-indigo-950/20"
          >
            {optLoading ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Analyzing utilization...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Analyze AWS Resources with Gemini AI
              </>
            )}
          </button>
        </div>

        {/* Big Savings Dashboard Widget */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-[#0E1424] border border-gray-800/80 p-5 rounded-lg">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold">CURRENT MONTLHY EXPENDITURE</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-extrabold text-white">${currentSpend.toFixed(2)}</span>
              <span className="text-xs text-gray-400 font-mono">/ month</span>
            </div>
          </div>

          <div className="bg-[#0E1424] border border-gray-800/80 p-5 rounded-lg relative overflow-hidden">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold">POTENTIAL GEMINI SAVINGS</span>
            <div className="flex items-baseline gap-1 mt-2 text-rose-400">
              <span className="text-2xl font-extrabold">${potentialSavings.toFixed(2)}</span>
              <span className="text-xs font-mono">/ month</span>
            </div>
            <span className="absolute top-4 right-4 bg-rose-950/40 text-rose-400 text-[10px] font-mono px-1.5 py-0.5 rounded border border-rose-900/40 flex items-center gap-0.5">
              <TrendingDown className="h-3 w-3" />
              -{( (potentialSavings / currentSpend) * 100 ).toFixed(1)}%
            </span>
          </div>

          <div className="bg-[#0e1724] border border-emerald-950/50 p-5 rounded-lg relative overflow-hidden">
            <span className="text-[10px] text-emerald-400 uppercase font-mono font-bold">REALIZED SAVINGS (APPLIED)</span>
            <div className="flex items-baseline gap-1 mt-2 text-emerald-400">
              <span className="text-2xl font-extrabold">${actualAppliedSavings.toFixed(2)}</span>
              <span className="text-xs font-mono">/ month</span>
            </div>
            {actualAppliedSavings > 0 && (
              <span className="absolute top-4 right-4 bg-emerald-950/40 text-emerald-400 text-[10px] font-mono px-1.5 py-0.5 rounded border border-emerald-900/40 flex items-center gap-0.5">
                <ArrowDownRight className="h-3 w-3" />
                Active
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Gemini Executive Summary */}
      {costReport?.summary && (
        <div className="bg-[#151D30]/60 border border-indigo-900/30 rounded-xl p-5 shadow-xl space-y-2">
          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
            Gemini FinOps Executive Analysis
          </h4>
          <p className="text-xs text-gray-200 leading-relaxed">
            {costReport.summary}
          </p>
        </div>
      )}

      {/* Recommendations List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">
          Actionable Sizing recommendations
        </h4>

        {optLoading ? (
          <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-16 text-center text-gray-500 flex flex-col items-center justify-center shadow-xl">
            <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin mb-3" />
            <span className="text-xs font-mono">Evaluating performance metrics vs resource pricing profiles...</span>
            <span className="text-[10px] text-gray-600 mt-1">Sizing suggestions compiled via Gemini-3.5-flash</span>
          </div>
        ) : !costReport ? (
          <div className="bg-[#151D30]/60 border border-gray-800 border-dashed rounded-xl p-12 text-center text-gray-500 flex flex-col items-center justify-center shadow-xl">
            <Layers className="h-10 w-10 text-gray-600 mb-3" />
            <span className="text-sm font-bold text-gray-300">No active cost analysis reports.</span>
            <span className="text-xs text-gray-500 mt-1 max-w-sm">
              Click the analyzer button above to run Gemini AI FinOps audits on EC2 instances and DB architectures.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {costReport.recommendations.map((rec) => {
              const isApplied = appliedIds.includes(rec.id);
              return (
                <div
                  key={rec.id}
                  className={`border rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all ${
                    isApplied
                      ? 'border-emerald-800 bg-emerald-950/5'
                      : 'border-gray-800 bg-[#151D30]/60 hover:border-gray-700'
                  }`}
                >
                  <div className="space-y-3 flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#0E1424] border border-gray-800 text-gray-400">
                        {rec.serviceType}
                      </span>
                      <h5 className="text-xs font-bold text-gray-100">{rec.resourceName}</h5>
                    </div>

                    {/* Metrics utilization */}
                    <div className="flex items-center gap-4 text-[10px] font-mono text-gray-400">
                      <span>AVG CPU: <strong className="text-gray-200">{rec.cpuUtilization}%</strong></span>
                      <span>AVG RAM: <strong className="text-gray-200">{rec.ramUtilization}%</strong></span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                        rec.status === 'idle' ? 'bg-red-950/40 text-red-400 border border-red-900/40' : 'bg-amber-950/40 text-amber-400 border border-amber-900/40'
                      }`}>
                        {rec.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Recommendation body */}
                    <div className="flex items-start gap-2 bg-gray-900/40 border border-gray-800/80 p-3 rounded-lg text-xs leading-relaxed text-gray-300">
                      <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{rec.recommendation}</span>
                    </div>
                  </div>

                  {/* Actions & pricing delta */}
                  <div className="lg:w-60 border-t lg:border-t-0 lg:border-l border-gray-800/80 pt-4 lg:pt-0 lg:pl-6 flex lg:flex-col justify-between lg:justify-center items-center lg:items-end gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] text-gray-500 font-mono uppercase block">Estimated Savings</span>
                      <span className="text-lg font-bold text-emerald-400 block mt-0.5">
                        ${rec.potentialSavings?.toFixed(2) || '0.00'} / mo
                      </span>
                    </div>

                    <button
                      onClick={() => handleApplyOptimization(rec.id)}
                      disabled={isApplied}
                      className={`py-1.5 px-4 rounded text-xs font-semibold cursor-pointer transition-all ${
                        isApplied
                          ? 'bg-emerald-950 border border-emerald-800 text-emerald-400 cursor-default'
                          : 'bg-[#0E1424] border border-gray-700 text-gray-300 hover:bg-gray-850 hover:border-gray-500'
                      }`}
                    >
                      {isApplied ? (
                        <span className="flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Applied
                        </span>
                      ) : (
                        'Apply Sizing'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
