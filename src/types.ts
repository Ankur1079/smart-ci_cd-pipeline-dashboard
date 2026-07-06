/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ServerNode {
  id: string;
  name: string;
  type: 'ec2' | 'k8s-pod' | 'rds' | 'redis' | 'docker-container';
  status: 'healthy' | 'warning' | 'unhealthy' | 'stopped';
  cpu: number; // percentage
  ram: number; // percentage
  network: number; // MB/s
  disk: number; // percentage
  ip: string;
  region: string;
}

export interface LogLine {
  id: string;
  timestamp: string;
  service: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  message: string;
  nodeId?: string;
}

export interface Deployment {
  id: string;
  version: string;
  environment: 'staging' | 'production';
  status: 'building' | 'deploying' | 'failed' | 'rolling_back' | 'rolled_back' | 'success';
  startedAt: string;
  completedAt?: string;
  triggeredBy: string;
  logs: string[];
  steps: {
    name: string;
    status: 'pending' | 'running' | 'success' | 'failed';
    durationMs: number;
  }[];
}

export interface SecurityIssue {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'IAM' | 'Vulnerability' | 'Network' | 'Configuration';
  resource: string;
  description: string;
  remediation: string;
  status: 'open' | 'resolved';
}

export interface CostItem {
  id: string;
  resourceName: string;
  serviceType: string; // "AWS EC2", "AWS RDS", "K8s Node", etc.
  monthlyCost: number;
  cpuUtilization: number; // avg cpu %
  ramUtilization: number; // avg ram %
  recommendation?: string;
  potentialSavings?: number;
  status: 'optimized' | 'underutilized' | 'idle';
}

export interface AlertRule {
  id: string;
  name: string;
  metric: 'cpu' | 'ram' | 'http_5xx' | 'disk';
  threshold: number;
  operator: 'gt' | 'lt';
  durationMinutes: number;
  enabled: boolean;
  channels: ('slack' | 'email')[];
}

export interface SlackMessage {
  id: string;
  timestamp: string;
  channel: string;
  text: string;
  color: string; // hex color code for attachment bar
  attachments?: {
    title: string;
    text: string;
    color?: string;
  }[];
}
