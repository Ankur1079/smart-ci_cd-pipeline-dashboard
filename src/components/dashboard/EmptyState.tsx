/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  subMessage?: string;
}

export default function EmptyState({
  message = 'No repositories tracked',
  subMessage = 'Add a repository using the button in the sidebar or check your search criteria.',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-300 rounded-xl bg-white space-y-3.5">
      <div className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div className="space-y-1 max-w-sm">
        <h4 className="text-sm font-bold text-slate-800">{message}</h4>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">{subMessage}</p>
      </div>
    </div>
  );
}
