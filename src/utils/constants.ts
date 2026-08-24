/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PipelineAlert, PerformanceMetric } from '../types/dashboard';

// Fill these in via the Settings tab in the running app — left blank so
// nobody's real webhook/email accidentally ships in the repo.
export const DEFAULT_SLACK_WEBHOOK = '';
export const DEFAULT_EMAIL = '';

// No seeded fake repos/alerts/metrics. Everything the dashboard shows now
// comes from the logged-in user's real GitHub account (OAuth) or the
// FastAPI backend's Postgres-backed webhook/analytics data.
export const INITIAL_ALERTS: PipelineAlert[] = [];
export const INITIAL_ANALYTICS: PerformanceMetric[] = [];