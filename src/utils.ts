/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LogLine, AlertRule, SlackMessage } from './types';

export const INITIAL_ALERTS: AlertRule[] = [
  { id: 'alert-1', name: 'High CPU Load (>85%)', metric: 'cpu', threshold: 85, operator: 'gt', durationMinutes: 5, enabled: true, channels: ['slack'] },
  { id: 'alert-2', name: 'Out Of Memory Risk (>90%)', metric: 'ram', threshold: 90, operator: 'gt', durationMinutes: 2, enabled: true, channels: ['slack', 'email'] },
  { id: 'alert-3', name: 'Disk Space Exhaustion (>95%)', metric: 'disk', threshold: 95, operator: 'gt', durationMinutes: 10, enabled: false, channels: ['email'] },
];

export const INITIAL_LOGS: LogLine[] = [
  { id: 'log-1', timestamp: new Date(Date.now() - 600000).toISOString(), service: 'AWS-EC2-prod-api-1', level: 'INFO', message: 'API Gateway started on port 3000' },
  { id: 'log-2', timestamp: new Date(Date.now() - 550000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'INFO', message: 'Authentication microservice initializing database connection pool' },
  { id: 'log-3', timestamp: new Date(Date.now() - 500000).toISOString(), service: 'AWS-RDS-postgres-primary', level: 'INFO', message: 'Database pg_hba.conf loaded. Accepting SSL connections.' },
  { id: 'log-4', timestamp: new Date(Date.now() - 450000).toISOString(), service: 'k8s-pod-payment-service-abc', level: 'INFO', message: 'Stripe webhook listener listening on route /webhooks/stripe' },
  { id: 'log-5', timestamp: new Date(Date.now() - 400000).toISOString(), service: 'AWS-ElastiCache-redis-cache', level: 'INFO', message: 'Redis Cache node accepting client connections' },
  { id: 'log-6', timestamp: new Date(Date.now() - 300000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'WARN', message: 'Slow response from authentication endpoint: /api/v1/auth/token - 480ms' },
  { id: 'log-7', timestamp: new Date(Date.now() - 250000).toISOString(), service: 'AWS-EC2-prod-worker', level: 'INFO', message: 'Queue Consumer spawned 10 task handlers' },
  { id: 'log-8', timestamp: new Date(Date.now() - 200000).toISOString(), service: 'AWS-EC2-prod-api-2', level: 'INFO', message: 'Ingress traffic routed through target-group tg-api-prod' },
];

const LOG_TEMPLATES: { level: 'INFO' | 'WARN' | 'ERROR' | 'FATAL'; service: string; msg: string }[] = [
  { level: 'INFO', service: 'AWS-EC2-prod-api-1', msg: 'Incoming GET request /api/v1/health - status 200 OK' },
  { level: 'INFO', service: 'AWS-EC2-prod-api-2', msg: 'Incoming GET request /api/v1/users/me - status 200 OK' },
  { level: 'INFO', service: 'k8s-pod-auth-service-xyz', msg: 'Successfully validated JWT for user_id: 994821' },
  { level: 'INFO', service: 'AWS-EC2-prod-worker', msg: 'Task processed successfully: ProcessDailyInvoices (duration: 1.2s)' },
  { level: 'WARN', service: 'AWS-ElastiCache-redis-cache', msg: 'Connection idle timeout triggered. Closing inactive client.' },
  { level: 'INFO', service: 'k8s-pod-payment-service-abc', msg: 'Successfully dispatched invoice email receipt to billing@google.com' },
];

export const generateNewLogLine = (): LogLine => {
  const index = Math.floor(Math.random() * LOG_TEMPLATES.length);
  const template = LOG_TEMPLATES[index];
  return {
    id: `log-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    service: template.service,
    level: template.level,
    message: template.msg,
  };
};

// Generates error log sequences for simulated failures
export const generateErrorLogSequence = (type: 'db_refused' | 'oom' | 'k8s_failed'): LogLine[] => {
  const now = new Date();
  if (type === 'db_refused') {
    return [
      { id: `err-1`, timestamp: new Date(now.getTime() - 20000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'WARN', message: 'Connection pool timeout waiting for database connection' },
      { id: `err-2`, timestamp: new Date(now.getTime() - 15000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'ERROR', message: 'Database connection failed: Dial tcp 10.0.2.10:5432: i/o timeout' },
      { id: `err-3`, timestamp: new Date(now.getTime() - 10000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'ERROR', message: 'Reconnection attempt 1 of 5 failed' },
      { id: `err-4`, timestamp: new Date(now.getTime() - 5000).toISOString(), service: 'k8s-pod-auth-service-xyz', level: 'FATAL', message: 'CRITICAL: Unable to bootstrap connection pools. Fatal connection refused. Server terminating.' },
    ];
  } else if (type === 'oom') {
    return [
      { id: `err-5`, timestamp: new Date(now.getTime() - 20000).toISOString(), service: 'AWS-EC2-prod-worker', level: 'WARN', message: 'Heap allocation near target threshold of 92%' },
      { id: `err-6`, timestamp: new Date(now.getTime() - 15000).toISOString(), service: 'AWS-EC2-prod-worker', level: 'WARN', message: 'Garbage Collection took 1420ms - event loop latency spike' },
      { id: `err-7`, timestamp: new Date(now.getTime() - 10000).toISOString(), service: 'AWS-EC2-prod-worker', level: 'ERROR', message: 'FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory' },
      { id: `err-8`, timestamp: new Date(now.getTime() - 5000).toISOString(), service: 'AWS-EC2-prod-worker', level: 'FATAL', message: 'Process exited with exit code 137 (OOM Killed by Linux Kernel)' },
    ];
  } else {
    return [
      { id: `err-9`, timestamp: new Date(now.getTime() - 25000).toISOString(), service: 'k8s-pod-payment-service-abc', level: 'INFO', message: 'Booting container v2.1.1 on node ip-10-0-1-100' },
      { id: `err-10`, timestamp: new Date(now.getTime() - 20000).toISOString(), service: 'k8s-pod-payment-service-abc', level: 'WARN', message: 'Kubernetes readiness probe failed: Get "http://10.0.1.100:3000/healthz": connection refused' },
      { id: `err-11`, timestamp: new Date(now.getTime() - 15000).toISOString(), service: 'k8s-pod-payment-service-abc', level: 'WARN', message: 'Readiness probe failed 3 consecutive times. Pod removed from routing target-group.' },
      { id: `err-12`, timestamp: new Date(now.getTime() - 10000).toISOString(), service: 'k8s-pod-payment-service-abc', level: 'ERROR', message: 'CrashLoopBackOff: back-off 40s restarting container' },
    ];
  }
};
