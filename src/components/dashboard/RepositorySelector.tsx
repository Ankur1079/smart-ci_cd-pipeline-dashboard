/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GitBranch, RefreshCw, Search, PlusCircle, AlertCircle, Trash2 } from 'lucide-react';
import { GitHubRepo } from '../../types/dashboard';

interface RepositorySelectorProps {
  repos: GitHubRepo[];
  selectedRepoId: string;
  setSelectedRepoId: (id: string) => void;
  onAddRepo: (repo: GitHubRepo) => void;
  onBulkAddRepos: (repos: GitHubRepo[]) => void;
  onDeleteRepo: (id: string) => void;
  onTriggerBuildSimulation: (repoId: string, buildType?: 'stable' | 'failing') => void;
  activeSimulation: string | null;
  fetchRealRepo: (owner: string, repoName: string) => Promise<GitHubRepo | null>;
  fetchUserRepos: () => Promise<GitHubRepo[]>;
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  defaultOwner?: string;
}

export default function RepositorySelector({
  repos,
  selectedRepoId,
  setSelectedRepoId,
  onAddRepo,
  onBulkAddRepos,
  onDeleteRepo,
  onTriggerBuildSimulation,
  activeSimulation,
  fetchRealRepo,
  fetchUserRepos,
  loading,
  error,
  setError,
  defaultOwner = '',
}: RepositorySelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddRepo, setShowAddRepo] = useState(false);
  const [importMode, setImportMode] = useState<'single' | 'bulk'>('bulk');

  // Form Fields — all real GitHub data now, no manual/simulated entries.
  const [owner, setOwner] = useState(defaultOwner);
  const [repoName, setRepoName] = useState('');

  const selectedRepo = repos.find(r => r.id === selectedRepoId) || repos[0];

  const handleSaveRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (importMode === 'bulk') {
      // Loads every repo the logged-in GitHub account has access to.
      const bulkRepos = await fetchUserRepos();
      if (bulkRepos && bulkRepos.length > 0) {
        onBulkAddRepos(bulkRepos);
        setSelectedRepoId(bulkRepos[0].id);
        setShowAddRepo(false);
      } else {
        setError('No repositories found on your GitHub account, or you need to log in first.');
      }
    } else {
      if (!owner.trim() || !repoName.trim()) return;
      const realRepo = await fetchRealRepo(owner.trim(), repoName.trim());
      if (realRepo) {
        onAddRepo(realRepo);
        setSelectedRepoId(realRepo.id);
        setShowAddRepo(false);
        setRepoName('');
      }
    }
  };

  const filteredRepos = repos.filter(repo =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    repo.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
    repo.language.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search and Navigation Column */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Tracked GitHub Repos</h3>
          <button
            onClick={() => setShowAddRepo(!showAddRepo)}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-sm ${
              showAddRepo
                ? 'bg-slate-100 hover:bg-slate-250 text-slate-700 border border-slate-200'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/10'
            }`}
          >
            {showAddRepo ? 'Cancel' : '+ Add Repo'}
          </button>
        </div>

        {/* Add Repository Slide Form — always fetches real data via the GitHub API */}
        {showAddRepo && (
          <form onSubmit={handleSaveRepo} className="mb-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-250 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                <PlusCircle className="h-3.5 w-3.5" /> Import from GitHub
              </span>
            </div>

            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-250 justify-center">
              <button
                type="button"
                onClick={() => setImportMode('bulk')}
                className={`flex-1 text-[9px] font-bold py-1 rounded-md transition-all ${importMode === 'bulk' ? 'bg-indigo-600/10 text-indigo-700 border border-indigo-200' : 'text-slate-500 hover:text-slate-800'}`}
              >
                All My Repos
              </button>
              <button
                type="button"
                onClick={() => setImportMode('single')}
                className={`flex-1 text-[9px] font-bold py-1 rounded-md transition-all ${importMode === 'single' ? 'bg-indigo-600/10 text-indigo-700 border border-indigo-200' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Single Repository
              </button>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-lg text-[10px] text-rose-700 flex items-start gap-1.5 leading-relaxed">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {importMode === 'single' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500 font-mono uppercase block font-semibold tracking-wider">Owner</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. facebook"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-mono focus:ring-1 focus:ring-indigo-500/30"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500 font-mono uppercase block font-semibold tracking-wider">Repo Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. react"
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-mono focus:ring-1 focus:ring-indigo-500/30"
                  />
                </div>
              </div>
            )}

            {importMode === 'bulk' && (
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Pulls every repository your logged-in GitHub account can see (including private repos, if you granted that scope).
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Fetching from GitHub...
                </>
              ) : (
                importMode === 'bulk' ? 'Import All My Repos' : 'Add Repository'
              )}
            </button>
          </form>
        )}

        <div className="relative mb-4">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search repositories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 font-sans"
          />
        </div>

        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
          {filteredRepos.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-medium">
              {repos.length === 0
                ? 'No repos yet — log in with GitHub and click "+ Add Repo".'
                : 'No matching repositories.'}
            </div>
          ) : (
            filteredRepos.map(repo => {
              const isSelected = repo.id === selectedRepoId;
              const status = repo.lastBuild.status;

              return (
                <div
                  key={repo.id}
                  id={`repo-card-${repo.id}`}
                  onClick={() => setSelectedRepoId(repo.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-500 shadow-md'
                      : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="truncate">
                      <span className="text-[9px] text-slate-500 font-mono block truncate font-medium">
                        {repo.owner}/
                      </span>
                      <h4 className={`text-xs font-black truncate tracking-tight ${isSelected ? 'text-indigo-950 font-black' : 'text-slate-800'}`}>
                        {repo.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase tracking-wider border ${
                        status === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : status === 'failed'
                          ? 'bg-rose-50 text-rose-700 border-rose-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100 animate-pulse'
                      }`}>
                        {status}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTriggerBuildSimulation(repo.id, 'stable');
                        }}
                        disabled={activeSimulation !== null}
                        className="px-2 py-1 rounded-md bg-indigo-600 text-[8px] font-bold text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Run pipeline"
                      >
                        {activeSimulation === repo.id ? 'Running...' : 'Run'}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRepo(repo.id);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer"
                        title="Remove repository from this view"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-3.5 text-[9px] text-slate-500 font-mono">
                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200/70">
                      {repo.language} ({repo.framework})
                    </span>
                    <span className="flex items-center gap-1">
                      <GitBranch className="h-2.5 w-2.5 text-indigo-500" />
                      {repo.activeBranch}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}