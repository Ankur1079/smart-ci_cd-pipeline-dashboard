/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import profile from "../../assets/profile.jpg";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Check,
  Github,
  Server,
  Zap,
  Lock,
  Settings,
  Cpu,
  HelpCircle,
  AlertCircle,
  Search,
  Bell,
  X,
} from 'lucide-react';

type Tab = 'overview' | 'repos' | 'pipeline' | 'metrics' | 'incidents' | 'settings' | 'tutorial';

interface DashboardHeaderProps {
  currentTab?: Tab;
  setTab?: (tab: Tab) => void;
  isAuthenticated: boolean;
  githubUser?: { login: string; name: string | null; avatar_url: string | null } | null;
  onLogin: () => void;
  onLogout: () => void;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  repos?: any[];
  setSelectedRepoId?: (id: string) => void;
  notificationCount?: number;
}

const SECTIONS: { id: Tab; name: string; desc: string; icon: React.ElementType }[] = [
  { id: 'overview', name: 'Dashboard Overview', desc: 'Main SRE observability metrics', icon: Zap },
  { id: 'repos', name: 'Policy Cards & Repos', desc: 'Manage & inspect cluster git repositories', icon: Github },
  { id: 'pipeline', name: 'Earnings & Pipelines', desc: 'Realtime console streams & live compilation logs', icon: Server },
  { id: 'metrics', name: 'Payments & Telemetry', desc: 'Historical Prometheus charts & scrape rate stats', icon: Cpu },
  { id: 'incidents', name: 'Statistics & Incidents', desc: 'Dispatched alert feeds and resolution channels', icon: AlertCircle },
  { id: 'settings', name: 'Notification Settings', desc: 'Slack & email integration nodes', icon: Lock },
  { id: 'tutorial', name: 'Operator Guide', desc: 'Step-by-step handbook & provisioning guides', icon: HelpCircle },
];

export default function DashboardHeader({
  currentTab,
  setTab,
  isAuthenticated,
  githubUser,
  onLogin,
  onLogout,
  searchQuery,
  setSearchQuery,
  repos,
  setSelectedRepoId,
  notificationCount = 0,
}: DashboardHeaderProps) {
  const [showTokenPanel, setShowTokenPanel] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery ?? '');
  const [activeResultIndex, setActiveResultIndex] = useState(0);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const tokenWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ---- Debounce search query propagation so parent-level filtering doesn't
  // fire on every keystroke in larger repo lists ----
  useEffect(() => {
    const handle = setTimeout(() => {
      setSearchQuery?.(localSearch);
    }, 150);
    return () => clearTimeout(handle);
  }, [localSearch, setSearchQuery]);

  // ---- Close dropdowns on outside click ----
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
      if (tokenWrapRef.current && !tokenWrapRef.current.contains(e.target as Node)) {
        setShowTokenPanel(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ---- Keyboard shortcut: "/" focuses search, Esc closes it ----
  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      const isTypingElsewhere = ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName);
      if (e.key === '/' && !isTypingElsewhere) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchResults(true);
      }
      if (e.key === 'Escape') {
        setShowSearchResults(false);
        setShowTokenPanel(false);
        searchInputRef.current?.blur();
      }
    }
    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, []);

  const filteredSections = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
    );
  }, [localSearch]);

  const filteredRepos = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    if (!repos) return [];
    if (!q) return repos.slice(0, 5);
    return repos.filter(
      (r) => r.name?.toLowerCase().includes(q) || r.owner?.toLowerCase().includes(q)
    );
  }, [repos, localSearch]);

  const flatResults = useMemo(
    () => [
      ...filteredSections.map((s) => ({ kind: 'section' as const, data: s })),
      ...filteredRepos.map((r) => ({ kind: 'repo' as const, data: r })),
    ],
    [filteredSections, filteredRepos]
  );

  useEffect(() => {
    setActiveResultIndex(0);
  }, [localSearch]);

  const goToSection = (id: Tab) => {
    setTab?.(id);
    setShowSearchResults(false);
  };

  const goToRepo = (repo: any) => {
    setSelectedRepoId?.(repo.id);
    setTab?.('repos');
    setShowSearchResults(false);
  };

  const handleResultKeydown = (e: React.KeyboardEvent) => {
    if (!flatResults.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResultIndex((i) => Math.min(i + 1, flatResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResultIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const result = flatResults[activeResultIndex];
      if (!result) return;
      result.kind === 'section' ? goToSection(result.data.id) : goToRepo(result.data);
    }
  };

  let resultCursor = -1;

  return (
    <div className="relative z-30">
      <div className="bg-white border border-slate-200/85 rounded-[28px] py-6 px-7 shadow-[0_8px_30px_rgb(0,0,0,0.03)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-36 h-full bg-gradient-to-r from-amber-400/5 to-transparent pointer-events-none" />

        {/* Row 1: Greeting */}
        <div className="relative z-10 select-none mb-5">
          <h2 className="text-slate-900 text-lg md:text-xl font-normal leading-tight font-sans tracking-tight flex items-center gap-2">
            Hello, <span className="font-extrabold text-slate-900">Ankur</span>
            <span aria-hidden="true">👋</span>
          </h2>
          <p className="text-[11px] md:text-xs text-slate-400 font-medium font-sans mt-0.5">
            Manage your CI/CD infrastructure.
          </p>
        </div>

        {/* Row 2: Search bar (full width, functional) */}
        <div ref={searchWrapRef} className="relative z-20 mb-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              role="combobox"
              aria-expanded={showSearchResults}
              aria-controls="dashboard-search-results"
              placeholder="Search repositories, pipelines..."
              value={localSearch}
              onFocus={() => setShowSearchResults(true)}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={handleResultKeydown}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-11 pr-16 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400 font-sans shadow-inner transition-all"
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {localSearch ? (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:flex items-center gap-0.5 text-[9px] font-mono font-bold text-slate-400 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Search results dropdown */}
          {showSearchResults && (
            <div
              id="dashboard-search-results"
              className="absolute top-full left-0 right-0 mt-2.5 bg-white border border-slate-200/85 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="max-h-[360px] overflow-y-auto p-2">
                {filteredSections.length > 0 && (
                  <div className="mb-1.5">
                    <span className="block px-3 py-1.5 text-[9px] text-slate-400 font-mono uppercase tracking-[0.15em] font-black">
                      Views & Sections
                    </span>
                    {filteredSections.map((s) => {
                      resultCursor += 1;
                      const active = resultCursor === activeResultIndex;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => goToSection(s.id)}
                          onMouseEnter={() => setActiveResultIndex(resultCursor)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer flex items-center gap-3 group ${
                            active ? 'bg-amber-50/70 border border-amber-200' : 'border border-transparent hover:bg-slate-50'
                          }`}
                        >
                          <div className={`p-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-all ${active ? 'text-amber-600 border-amber-200' : 'text-slate-400'}`}>
                            <s.icon className="h-4 w-4" />
                          </div>
                          <div className="leading-tight text-left">
                            <span className="block text-xs font-black text-slate-700">{s.name}</span>
                            <span className="block text-[9.5px] text-slate-400 font-medium">{s.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {repos && repos.length > 0 && (
                  <div>
                    <span className="block px-3 py-1.5 text-[9px] text-slate-400 font-mono uppercase tracking-[0.15em] font-black">
                      Repositories
                    </span>
                    {filteredRepos.length > 0 ? (
                      filteredRepos.map((r) => {
                        resultCursor += 1;
                        const active = resultCursor === activeResultIndex;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => goToRepo(r)}
                            onMouseEnter={() => setActiveResultIndex(resultCursor)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer flex items-center justify-between group ${
                              active ? 'bg-amber-50/70 border border-amber-200' : 'border border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-all ${active ? 'text-amber-600 border-amber-200' : 'text-slate-400'}`}>
                                <Github className="h-4 w-4" />
                              </div>
                              <div className="leading-tight text-left">
                                <span className="block text-xs font-black text-slate-700">
                                  {r.owner}/{r.name}
                                </span>
                                <span className="block text-[9px] text-slate-400 font-mono">
                                  STATUS: {r.lastBuild?.status || 'UNKNOWN'}
                                </span>
                              </div>
                            </div>
                            <span className="text-[8px] font-mono font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200">
                              OPEN
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="text-center py-4 text-[10px] text-slate-400 font-medium">
                        No matching repositories.
                      </div>
                    )}
                  </div>
                )}

                {filteredSections.length === 0 && filteredRepos.length === 0 && (
                  <div className="text-center py-8 text-[11px] text-slate-400 font-medium">
                    No results for "{localSearch}"
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 px-4 py-2.5 flex justify-between items-center text-[9px] font-mono text-slate-400 bg-slate-50/60">
                <span>↑↓ to navigate · ↵ to select</span>
                <span>ESC to close</span>
              </div>
            </div>
          )}
        </div>

        {/* Row 3: Status + actions */}
        <div className="flex items-center justify-between relative z-10">
          <button
            onClick={() => setShowTokenPanel(!showTokenPanel)}
            className={`flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full border transition-all duration-300 cursor-pointer hover:scale-[1.03] active:scale-95 ${
              isAuthenticated
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            }`}
            title={isAuthenticated ? `Signed in as ${githubUser?.login}` : 'Sign in with GitHub'}
          >
            <span className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            <Github className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold">
              {isAuthenticated ? githubUser?.login : 'GitHub'}
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setTab?.('incidents')}
              className="w-11 h-11 rounded-full bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all duration-300 flex items-center justify-center relative shadow-sm cursor-pointer hover:scale-105 active:scale-95"
              title="System Alert Streams"
            >
              <Bell className="h-4.5 w-4.5" />
              {notificationCount > 0 && (
                <span className="absolute top-2.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 ring-2 ring-white text-white text-[8px] font-black flex items-center justify-center">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setTab?.('settings')}
              className={`w-11 h-11 rounded-full border transition-all duration-300 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 ${
                currentTab === 'settings'
                  ? 'bg-amber-50 border-amber-300 text-amber-600'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
              title="Settings"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>

            <div
              onClick={() => setShowTokenPanel(!showTokenPanel)}
              className="cursor-pointer hover:scale-105 transition-all"
              title="Account"
            >
              <img
                src={githubUser?.avatar_url || profile}
                alt={githubUser?.login || "Ankur"}
                className="w-11 h-11 rounded-full object-cover border-[3px] border-amber-400 shadow-md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* GitHub Account Popdown Panel */}
      {showTokenPanel && (
        <div
          ref={tokenWrapRef}
          className="absolute top-full left-0 right-0 mt-3.5 bg-white border border-slate-200/85 rounded-[28px] p-6.5 shadow-2xl z-40 relative overflow-hidden transition-all duration-300"
        >
          <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 opacity-80" />

          {isAuthenticated ? (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={githubUser?.avatar_url || profile}
                  alt={githubUser?.login || ""}
                  className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400"
                />
                <div>
                  <p className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Signed in as {githubUser?.login}
                  </p>
                  <p className="text-[10px] text-slate-500 font-sans">
                    {githubUser?.name || "Authenticated via GitHub OAuth"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setShowTokenPanel(false);
                }}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-[0.98]"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-150 shadow-sm">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800">Connect your GitHub account</h4>
                  <p className="text-[10px] text-slate-500 font-sans">
                    Sign in with OAuth to load your real repos and workflow runs.
                  </p>
                </div>
              </div>
              <button
                onClick={onLogin}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold tracking-wide transition-all duration-200 cursor-pointer flex items-center gap-1.5 shadow-lg shadow-indigo-600/15 active:scale-[0.98] whitespace-nowrap"
              >
                <Github className="h-3.5 w-3.5" /> Login with GitHub
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
