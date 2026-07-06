/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ServerNode } from '../types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  Server,
  Zap,
  RefreshCw,
  TrendingUp,
  Cpu,
  Database,
  Globe,
  Loader,
} from 'lucide-react';
import { motion } from 'motion/react';
import InfrastructureTopology from './InfrastructureTopology';

interface MetricsDashboardProps {
  nodes: ServerNode[];
  onTriggerSpike: (nodeId: string) => void;
  onRecoverNode: (nodeId: string) => void;
  onSelectNodeForLogs: (nodeName: string) => void;
}

interface HistoricalDataPoint {
  time: string;
  cpu: number;
  ram: number;
  network: number;
}

export default function MetricsDashboard({
  nodes,
  onTriggerSpike,
  onRecoverNode,
  onSelectNodeForLogs,
}: MetricsDashboardProps) {
  const [selectedNode, setSelectedNode] = useState<ServerNode | null>(null);
  const [history, setHistory] = useState<HistoricalDataPoint[]>([]);

  // Maintain selected node reference even if parent node list updates metrics
  const activeNode = selectedNode ? nodes.find((n) => n.id === selectedNode.id) || selectedNode : null;

  // Generate some dummy historical graph data on load
  useEffect(() => {
    const data: HistoricalDataPoint[] = [];
    const now = new Date();
    for (let i = 15; i >= 0; i--) {
      const timeStr = new Date(now.getTime() - i * 15000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      data.push({
        time: timeStr,
        cpu: 30 + Math.random() * 30,
        ram: 40 + Math.random() * 20,
        network: 5 + Math.random() * 15,
      });
    }
    setHistory(data);
  }, []);

  // Poll metrics and append historical data points periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      // Calculate aggregate averages
      const avgCpu = nodes.length > 0 ? (nodes.reduce((acc, n) => acc + n.cpu, 0) / nodes.length) : 0;
      const avgRam = nodes.length > 0 ? (nodes.reduce((acc, n) => acc + n.ram, 0) / nodes.length) : 0;
      const totalNet = nodes.reduce((acc, n) => acc + n.network, 0);

      setHistory((prev) => {
        const next = [...prev, { time: timeStr, cpu: avgCpu, ram: avgRam, network: totalNet }];
        if (next.length > 20) {
          next.shift();
        }
        return next;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [nodes]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-emerald-500';
      case 'warning': return 'bg-amber-500';
      case 'unhealthy': return 'bg-red-500';
      case 'stopped': return 'bg-gray-500';
      default: return 'bg-emerald-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-900/40 text-emerald-400 border border-emerald-800">Operational</span>;
      case 'warning':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-900/40 text-amber-400 border border-amber-800">Degraded</span>;
      case 'unhealthy':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-950/50 text-red-400 border border-red-900 animate-pulse">Load Spill</span>;
      case 'stopped':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-400 border border-gray-700">Offline</span>;
      default:
        return null;
    }
  };

  // Compute overall status health index
  const healthyCount = nodes.filter(n => n.status === 'healthy').length;
  const warningCount = nodes.filter(n => n.status === 'warning').length;
  const criticalCount = nodes.filter(n => n.status === 'unhealthy').length;
  const clusterHealthScore = nodes.length > 0
    ? Math.round((healthyCount + warningCount * 0.5) / nodes.length * 100)
    : 100;

  return (
    <div className="space-y-6">
      {/* Overview Aggregated Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Health Meter */}
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-mono uppercase tracking-wide">Infrastructure Health</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">{clusterHealthScore}%</h2>
            <div className="flex items-center gap-1.5 mt-2 text-xs">
              <span className={`w-2 h-2 rounded-full ${clusterHealthScore > 80 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span className="text-gray-300">
                {clusterHealthScore === 100 ? 'All nodes optimal' : `${criticalCount} alert conditions`}
              </span>
            </div>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="#1F2937" strokeWidth="6" fill="transparent" />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke={clusterHealthScore > 80 ? '#10B981' : '#EF4444'}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="175"
                strokeDashoffset={175 - (175 * clusterHealthScore) / 100}
              />
            </svg>
            <span className="absolute text-xs font-mono font-bold text-gray-200">{clusterHealthScore}%</span>
          </div>
        </div>

        {/* Aggregate CPU */}
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-mono uppercase tracking-wide">Aggregate Compute Load</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">
                {(nodes.length > 0 ? (nodes.reduce((acc, n) => acc + n.cpu, 0) / nodes.length) : 0).toFixed(1)}%
              </h2>
            </div>
            <div className="bg-indigo-900/30 p-2.5 rounded-lg text-indigo-400">
              <Cpu className="h-5 w-5" />
            </div>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${nodes.length > 0 ? (nodes.reduce((acc, n) => acc + n.cpu, 0) / nodes.length) : 0}%` }}
            />
          </div>
        </div>

        {/* Database Capacity */}
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-mono uppercase tracking-wide">RDS Connections</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">
                {nodes.find(n => n.type === 'rds')?.network.toFixed(0) || '0'} / 150
              </h2>
            </div>
            <div className="bg-emerald-900/30 p-2.5 rounded-lg text-emerald-400">
              <Database className="h-5 w-5" />
            </div>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${((nodes.find(n => n.type === 'rds')?.network || 0) / 150) * 100}%` }}
            />
          </div>
        </div>

        {/* Ingress Network */}
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-mono uppercase tracking-wide">VPC Bandwidth</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">
                {nodes.reduce((acc, n) => acc + n.network, 0).toFixed(1)} MB/s
              </h2>
            </div>
            <div className="bg-cyan-900/30 p-2.5 rounded-lg text-cyan-400">
              <Globe className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-4 font-mono">
            <TrendingUp className="h-4 w-4" />
            <span>Telemetry streams running nominal</span>
          </div>
        </div>
      </div>

      {/* Network Topology Graph Component */}
      <InfrastructureTopology
        nodes={nodes}
        selectedNodeId={activeNode?.id || null}
        onSelectNode={(node) => setSelectedNode(node)}
      />

      {/* Graph Telemetry & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-Time Telemetry Plot */}
        <div className="lg:col-span-2 bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-gray-100">Live Aggregate Telemetry (NOC)</h3>
              <p className="text-xs text-gray-400">Aggregated metric averages compiled from all AWS and K8s resources</p>
            </div>
            <div className="flex gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-indigo-400 inline-block" />
                <span className="text-gray-300">CPU AVG</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-teal-400 inline-block" />
                <span className="text-gray-300">RAM AVG</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="100%">
                    <stop offset="5%" stopColor="#818CF8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="100%">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#4B5563" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#4B5563" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#F3F4F6', fontSize: '12px', fontWeight: 'bold' }}
                  itemStyle={{ fontSize: '11px', color: '#9CA3AF' }}
                />
                <Area type="monotone" dataKey="cpu" stroke="#818CF8" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                <Area type="monotone" dataKey="ram" stroke="#2DD4BF" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Selected Node Inspector / Load Injector */}
        <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-100 mb-1">Telemetry Inspector</h3>
            <p className="text-xs text-gray-400 mb-4">Click any node on the topology map above to inspect or inject failure loads.</p>

            {activeNode ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Server className="h-5 w-5 text-indigo-400" />
                    <div>
                      <h4 className="text-sm font-bold text-gray-200">{activeNode.name}</h4>
                      <p className="text-[11px] text-gray-400 font-mono">{activeNode.ip} | {activeNode.region}</p>
                    </div>
                  </div>
                  {getStatusBadge(activeNode.status)}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/80">
                    <span className="text-[10px] text-gray-400 uppercase font-mono">CPU Core usage</span>
                    <p className="text-lg font-bold text-gray-100 font-mono mt-0.5">{activeNode.cpu}%</p>
                  </div>
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/80">
                    <span className="text-[10px] text-gray-400 uppercase font-mono">Memory load</span>
                    <p className="text-lg font-bold text-gray-100 font-mono mt-0.5">{activeNode.ram}%</p>
                  </div>
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/80">
                    <span className="text-[10px] text-gray-400 uppercase font-mono">I/O network</span>
                    <p className="text-lg font-bold text-gray-100 font-mono mt-0.5">{activeNode.network} MB/s</p>
                  </div>
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/80">
                    <span className="text-[10px] text-gray-400 uppercase font-mono">Disk volume</span>
                    <p className="text-lg font-bold text-gray-100 font-mono mt-0.5">{activeNode.disk}%</p>
                  </div>
                </div>

                {activeNode.status === 'unhealthy' && (
                  <div className="bg-red-950/25 border border-red-900/40 p-3 rounded-lg text-xs text-red-300">
                    <strong>Load warning:</strong> High connection bottleneck on this container. Logs indicate database handshakes are piling up.
                  </div>
                )}
              </div>
            ) : (
              <div className="h-44 border border-dashed border-gray-800 rounded-lg flex flex-col items-center justify-center text-center p-4">
                <Loader className="h-6 w-6 text-gray-500 animate-spin mb-2" />
                <span className="text-xs text-gray-500 font-mono">Select a topology node</span>
              </div>
            )}
          </div>

          {activeNode && (
            <div className="pt-4 border-t border-gray-800 flex gap-2">
              {activeNode.status === 'unhealthy' ? (
                <button
                  onClick={() => onRecoverNode(activeNode.id)}
                  className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-950/30 transition-all cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Trigger Recovery
                </button>
              ) : (
                <button
                  onClick={() => onTriggerSpike(activeNode.id)}
                  className="flex-1 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-rose-950/30 transition-all cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5 animate-bounce" />
                  Inject Load Spike
                </button>
              )}
              <button
                onClick={() => onSelectNodeForLogs(activeNode.name)}
                className="py-2 px-3 rounded-lg border border-gray-700 hover:bg-gray-800 text-gray-300 text-xs font-semibold cursor-pointer"
              >
                Inspect Logs
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
