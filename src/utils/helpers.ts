/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Formats duration in milliseconds to a readable seconds string
 */
export function formatDuration(durationMs?: number): string {
  if (durationMs === undefined) return '0.0s';
  return `${(durationMs / 1000).toFixed(1)}s`;
}

/**
 * Formats an ISO date string to localized date & time
 */
export function formatDate(isoString?: string): string {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString();
}

/**
 * Generates a short random hex hash for simulated commits
 */
export function generateCommitHash(): string {
  return Math.random().toString(16).substring(2, 9);
}

/**
 * Generates a random version string
 */
export function generateVersion(): string {
  return `v${Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 20)}`;
}
