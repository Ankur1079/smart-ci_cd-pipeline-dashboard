/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="relative">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
        <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-xl animate-pulse" />
      </div>
      <div className="space-y-1.5 text-center">
        <h3 className="text-sm font-bold text-slate-800">Synchronizing Git Trees</h3>
        <p className="text-[11px] text-slate-500 font-mono font-bold">Querying GitHub API actions and workflows...</p>
      </div>
    </div>
  );
}
