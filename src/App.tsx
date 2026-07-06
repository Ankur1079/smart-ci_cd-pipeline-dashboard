/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SmartPipelineDashboard from './components/SmartPipelineDashboard';

export default function App() {
  return (
    <div className="min-h-screen bg-[#070A13] text-gray-100 py-6 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <SmartPipelineDashboard />
      </div>
    </div>
  );
}
