/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ServerNode } from '../types';
import { Server, Database, Cloud, Shield, Activity, Users, Send } from 'lucide-react';
import { motion } from 'motion/react';

interface InfrastructureTopologyProps {
  nodes: ServerNode[];
  selectedNodeId: string | null;
  onSelectNode: (node: ServerNode) => void;
}

export default function InfrastructureTopology({
  nodes,
  selectedNodeId,
  onSelectNode,
}: InfrastructureTopologyProps) {
  // Let's position the elements visually in an SVG space or elegant flex layouts.
  // Using an elegant interactive network representation:
  // Level 1: Traffic Ingress / Users
  // Level 2: Gateway / VPC Security Groups
  // Level 3: Microservices (K8s pods / EC2 APIs)
  // Level 4: Databases / Cache (PostgreSQL, Redis)

  const usersNode = { x: 400, y: 40, label: 'Global Users (DNS / Cloudflare)', icon: Users };
  const ingressNode = { x: 400, y: 130, label: 'AWS VPC Application Load Balancer', icon: Shield };

  const getNodeCoords = (node: ServerNode, index: number, total: number) => {
    // Distribute nodes horizontally based on type
    if (node.type === 'ec2' || node.type === 'k8s-pod') {
      // Compute layers
      const width = 800;
      const step = width / (total + 1);
      return { x: step * (index + 1), y: 260 };
    } else if (node.type === 'rds') {
      return { x: 300, y: 400 };
    } else if (node.type === 'redis') {
      return { x: 500, y: 400 };
    }
    return { x: 400, y: 300 };
  };

  const computeNodesCoords = () => {
    const microservices = nodes.filter(n => n.type === 'ec2' || n.type === 'k8s-pod');
    const dbs = nodes.filter(n => n.type === 'rds' || n.type === 'redis');

    const mapped: { [key: string]: { x: number; y: number; node: ServerNode } } = {};

    microservices.forEach((node, i) => {
      mapped[node.id] = {
        ...getNodeCoords(node, i, microservices.length),
        node,
      };
    });

    dbs.forEach((node) => {
      mapped[node.id] = {
        ...getNodeCoords(node, 0, 0),
        node,
      };
    });

    return mapped;
  };

  const coords = computeNodesCoords();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#10B981'; // Green-500
      case 'warning': return '#F59E0B'; // Amber-500
      case 'unhealthy': return '#EF4444'; // Red-500
      case 'stopped': return '#6B7280'; // Gray-500
      default: return '#10B981';
    }
  };

  return (
    <div className="bg-[#111827]/80 rounded-xl border border-gray-800 p-6 shadow-xl relative overflow-hidden h-[480px]">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
            Active Infrastructure Topology
          </h3>
          <p className="text-xs text-gray-400">Interactive live cloud mapping showing VPC and routing links</p>
        </div>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-gray-300">Healthy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-gray-300">Warn</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="text-gray-300">Load Spike / Error</span>
          </div>
        </div>
      </div>

      <div className="w-full h-[400px] border border-gray-800/50 rounded-lg bg-[#0d131f]/60 relative overflow-hidden">
        {/* Connection paths inside the SVG background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id="flow-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.3" />
            </linearGradient>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 2 L 10 5 L 0 8 z" fill="#4B5563" />
            </marker>
          </defs>

          {/* Users -> Ingress */}
          <line
            x1={usersNode.x}
            y1={usersNode.y + 20}
            x2={ingressNode.x}
            y2={ingressNode.y - 20}
            stroke="#4B5563"
            strokeWidth="2"
            strokeDasharray="4"
          />

          {/* Ingress -> Microservices */}
          {Object.values(coords).map(({ x, y, node }) => {
            if (node.type === 'rds' || node.type === 'redis') return null;
            const isUnhealthy = node.status === 'unhealthy';
            return (
              <g key={`link-ingress-${node.id}`}>
                <line
                  x1={ingressNode.x}
                  y1={ingressNode.y + 20}
                  x2={x}
                  y2={y - 25}
                  stroke={isUnhealthy ? '#EF4444' : '#3B82F6'}
                  strokeWidth={isUnhealthy ? '2.5' : '1.5'}
                  opacity={isUnhealthy ? '1' : '0.4'}
                  className={isUnhealthy ? 'animate-pulse' : ''}
                />
                {/* Visual packets sliding down */}
                <circle r="3" fill={isUnhealthy ? '#EF4444' : '#10B981'}>
                  <animateMotion
                    dur={`${2 + Math.random() * 2}s`}
                    repeatCount="indefinite"
                    path={`M ${ingressNode.x} ${ingressNode.y + 20} L ${x} ${y - 25}`}
                  />
                </circle>
              </g>
            );
          })}

          {/* Microservices -> DB / Cache */}
          {Object.values(coords).map(({ x, y, node }) => {
            if (node.type === 'rds' || node.type === 'redis') return null;
            const rdsCoord = coords['node-rds-1'] || { x: 300, y: 400 };
            const redisCoord = coords['node-redis-1'] || { x: 500, y: 400 };

            return (
              <g key={`link-db-${node.id}`}>
                {/* Link to DB */}
                <line
                  x1={x}
                  y1={y + 25}
                  x2={rdsCoord.x}
                  y2={rdsCoord.y - 25}
                  stroke="#4B5563"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
                {/* Link to Redis Cache */}
                <line
                  x1={x}
                  y1={y + 25}
                  x2={redisCoord.x}
                  y2={redisCoord.y - 25}
                  stroke="#4B5563"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
              </g>
            );
          })}
        </svg>

        {/* Level 1: Users */}
        <div
          style={{ left: `${usersNode.x}px`, top: `${usersNode.y}px`, transform: 'translate(-50%, -50%)' }}
          className="absolute z-10 flex flex-col items-center justify-center p-2 rounded-lg bg-[#1E293B] border border-gray-700 text-center w-[200px]"
        >
          <div className="bg-blue-900/40 p-1.5 rounded-full mb-1">
            <usersNode.icon className="h-4 w-4 text-blue-400" />
          </div>
          <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">Traffic Entry</span>
          <span className="text-[11px] font-medium text-gray-200">{usersNode.label}</span>
        </div>

        {/* Level 2: Load Balancer */}
        <div
          style={{ left: `${ingressNode.x}px`, top: `${ingressNode.y}px`, transform: 'translate(-50%, -50%)' }}
          className="absolute z-10 flex flex-col items-center justify-center p-2 rounded-lg bg-[#1E293B] border border-emerald-800 text-center w-[240px] shadow-md shadow-emerald-950/20"
        >
          <div className="bg-emerald-900/30 p-1.5 rounded-full mb-1">
            <ingressNode.icon className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">VPC Ingress Controller</span>
          <span className="text-[11px] font-medium text-gray-200">{ingressNode.label}</span>
        </div>

        {/* Level 3: Microservices & Level 4: DBs */}
        {Object.entries(coords).map(([id, { x, y, node }]) => {
          const isSelected = selectedNodeId === id;
          const statusColor = getStatusColor(node.status);
          const Icon = node.type === 'rds' || node.type === 'redis' ? Database : Server;

          return (
            <motion.div
              key={id}
              whileHover={{ scale: 1.05 }}
              onClick={() => onSelectNode(node)}
              style={{ left: `${x}px`, top: `${y}px`, transform: 'translate(-50%, -50%)' }}
              className={`absolute z-20 flex items-center gap-3 p-3 rounded-xl cursor-pointer border shadow-lg transition-colors w-[220px] ${
                isSelected
                  ? 'bg-slate-800 border-indigo-500 ring-2 ring-indigo-500/30'
                  : 'bg-[#1E293B] border-gray-700 hover:border-gray-500'
              }`}
            >
              {/* Left Indicator */}
              <div
                className="w-3.5 h-3.5 rounded-full flex items-center justify-center relative"
                style={{ backgroundColor: `${statusColor}20` }}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                {node.status === 'unhealthy' && (
                  <span className="absolute inset-0 rounded-full animate-ping bg-red-500 opacity-75" />
                )}
              </div>

              {/* Icon */}
              <div className="p-2 rounded-lg bg-gray-800 text-gray-300">
                <Icon className="h-4 w-4" style={{ color: node.status === 'unhealthy' ? '#EF4444' : '#94A3B8' }} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-gray-400 font-mono flex justify-between uppercase">
                  <span>{node.type}</span>
                  <span className="font-bold text-gray-300">{node.cpu}% CPU</span>
                </div>
                <div className="text-xs font-semibold text-gray-200 truncate">{node.name}</div>
                <div className="text-[10px] text-gray-500 font-mono truncate">{node.ip}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
