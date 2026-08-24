/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import logo from "../../assets/BuildPulse.svg";
import React from 'react';
import {
  Activity,
  GitBranch,
  Terminal,
  BarChart3,
  Slack,
  Settings,
  BookOpen,
  ChevronRight,
  Shield,
  Layers,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  dashboardSubTab: 'overview' | 'repos' | 'pipeline' | 'metrics' | 'incidents' | 'settings' | 'tutorial';
  setDashboardSubTab: (tab: 'overview' | 'repos' | 'pipeline' | 'metrics' | 'incidents' | 'settings' | 'tutorial') => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  activeAlertCount: number;
}

export default function Sidebar({
  dashboardSubTab,
  setDashboardSubTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  activeAlertCount
}: SidebarProps) {
  
  // Navigation tabs with icons and dynamic labels styled perfectly like the Polysure reference
  const navItems = [
    {
      id: 'overview' as const,
      label: 'Dashboard',
      icon: Activity,
    },
    {
      id: 'repos' as const,
      label: 'Repositories',
      icon: GitBranch,
    },
    {
      id: 'pipeline' as const,
      label: 'Pipelines',
      icon: Terminal,
    },
    {
      id: 'metrics' as const,
      label: 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'incidents' as const,
      label: 'Dispatches',
      icon: Slack,
      badge: activeAlertCount > 0 ? activeAlertCount : undefined,
    }
  ];

  const footerItems = [
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: Settings,
    },
    {
      id: 'tutorial' as const,
      label: 'Documentation',
      icon: BookOpen,
    }
  ];

  return (
    <div className="lg:col-span-3 lg:h-full relative flex flex-col">
      
      {/* Mobile Navigation Toggle Bar */}
      <div className="lg:hidden flex items-center justify-between bg-white border border-slate-200 rounded-[22px] p-4.5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm">
            <Layers className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <span className="text-[8px] text-slate-400 font-mono uppercase tracking-[0.15em] font-extrabold block">
              CONSOLE SYSTEM
            </span>
            <span className="text-xs font-black text-slate-850 uppercase tracking-tight">
              {navItems.find(item => item.id === dashboardSubTab)?.label || dashboardSubTab}
            </span>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-950 rounded-xl text-[10px] font-mono font-bold transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer shadow-inner"
        >
          <span>{mobileMenuOpen ? 'CLOSE' : 'NAVIGATE'}</span>
          <svg
            className={`w-3 h-3 transition-transform duration-200 ${mobileMenuOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Main Sidebar Panel styled like Polysure but in clean white/light theme */}
      <div className={`${
        mobileMenuOpen ? 'block' : 'hidden lg:block'
      } lg:h-full flex-1 bg-white border border-slate-200/80 rounded-[36px] p-7 shadow-[0_8px_30px_rgb(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden min-h-[760px]`}>
        
        {/* Subtle Decorative top line matching reference card top layout */}
        <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 opacity-60" />

        {/* Top brand identity and navigation items */}
        
            <div className="flex items-center gap-3 px-2 py-2">

               <img
                 src={logo}
                 alt="BuildPulse"
                 className="w-11 h-11 object-contain"
               />

            <div>

               <h1 className="text-2xl font-black tracking-tight text-slate-900">

                 Build<span className="text-cyan-600">Pulse</span>

               </h1>

               <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">

                 Smart CI/CD

               </p>

             </div>

          </div>
          

          {/* Navigation Links List */}
          <div className="space-y-3">
            {navItems.map((item) => {
              const isActive = dashboardSubTab === item.id;
              const IconComponent = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setDashboardSubTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2.5 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer flex items-center justify-between group relative ${
                    isActive
                      ? 'text-amber-600 font-extrabold translate-x-1.5'
                      : 'text-slate-450 hover:text-slate-800 hover:translate-x-1'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Icon container */}
                    <div className={`p-1 transition-all duration-300 ${
                      isActive 
                        ? 'text-amber-500' 
                        : 'text-slate-400 group-hover:text-slate-700'
                    }`}>
                      <IconComponent className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    
                    {/* Label matching clean single-line Polysure style */}
                    <span className="font-sans text-[13px] tracking-tight transition-colors duration-300">
                      {item.label}
                    </span>
                  </div>

                  {/* Right side elements (Gold bar for active status & Notification Badges) */}
                  <div className="flex items-center gap-2">
                    {item.badge !== undefined && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-black font-mono border ${
                        isActive 
                          ? 'bg-amber-100 text-amber-700 border-amber-200' 
                          : 'bg-rose-50 text-rose-600 border-rose-150'
                      }`}>
                        {item.badge}
                      </span>
                    )}

                    {/* Active vertical line at the right border of row as in reference image */}
                    {isActive && (
                      <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-1 h-5.5 bg-amber-500 rounded-l-full" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Premium Purple Promo Card matching reference layout exactly */}
          <div className="bg-[#ebdfff]/90 border border-[#dfceff]/60 rounded-[28px] p-5 space-y-4 text-center relative overflow-hidden shadow-sm">
            {/* Soft decorative background circles */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#b895ff]/10 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#9c66ff]/5 rounded-full blur-xl pointer-events-none" />

            <div className="space-y-1">
              <h5 className="text-[11.5px] font-black text-[#58219c] leading-snug tracking-tight">
                Want to optimize your build runner pools?
              </h5>
            </div>

            {/* Custom SRE Vector Art Mimicking Card Graphic */}
            <div className="flex justify-center my-1 select-none pointer-events-none">
              <div className="relative bg-white/90 border border-[#ebdfff] rounded-2xl p-2.5 shadow-sm flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-mono font-bold text-[10px]">
                  +
                </div>
                <div className="text-left leading-none space-y-0.5">
                  <span className="block text-[8.5px] font-extrabold text-slate-800">Runner-Pool-1a</span>
                  <span className="block text-[7px] font-mono text-emerald-500 font-black uppercase">100% healthy</span>
                </div>
              </div>
            </div>

            <p className="text-[9.5px] text-[#5c3c8c] font-semibold leading-relaxed">
              Support your cluster's processing needs by attaching auto-scaling nodes.
            </p>

            <button
              onClick={() => {
                setDashboardSubTab('settings');
                setMobileMenuOpen(false);
              }}
              className="w-full bg-[#1e1b4b] hover:bg-slate-900 text-white rounded-2xl py-2.5 text-center font-bold text-[10px] tracking-wide transition-all active:scale-[0.98] cursor-pointer shadow-sm"
            >
              Scale Now
            </button>
          </div>

        </div>

        {/* Bottom items container (Settings, Guides, profile) */}
        <div className="space-y-4 pt-4 mt-auto border-t border-slate-100">
          
          {/* Settings & Guide Options */}
          <div className="space-y-1.5">
            {footerItems.map((item) => {
              const isActive = dashboardSubTab === item.id;
              const IconComponent = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setDashboardSubTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer flex items-center justify-between group relative ${
                    isActive
                      ? 'text-amber-600 font-extrabold'
                      : 'text-slate-450 hover:text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-1 transition-all duration-300 ${
                      isActive ? 'text-amber-500' : 'text-slate-400 group-hover:text-slate-700'
                    }`}>
                      <IconComponent className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <span className="font-sans text-[13px] tracking-tight">
                      {item.label}
                    </span>
                  </div>

                  {isActive && (
                    <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-1 h-5.5 bg-amber-500 rounded-l-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* DevOps Operator Credential / Profile Badge placed at the absolute bottom */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-2.5 relative overflow-hidden group select-none">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center gap-3">
              {/* Operator Avatar with gradient border ring */}
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 p-0.5 shadow-sm">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-black font-mono">
                    AY
                  </div>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                  <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                </div>
              </div>
              
              <div className="text-left space-y-0.5">
                <h4 className="text-[11px] font-black text-slate-800 leading-none flex items-center gap-1">
                  Ankur Yadav
                  <Shield className="h-2.5 w-2.5 text-indigo-500" />
                </h4>
                <span className="text-[7.5px] text-slate-400 font-extrabold font-mono tracking-wider uppercase block">
                  Lead SRE Eng
                </span>
              </div>
            </div>

            {/* Premium session indicator / logout trigger */}
            <div className="bg-slate-900 border border-slate-950 px-2 py-1 rounded-md text-[8px] font-mono font-black text-slate-300 shadow-sm shrink-0 uppercase">
              OPS-01
            </div>
          </div>

        </div>
      </div>
  );
}

