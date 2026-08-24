/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { useDashboard } from './hooks/useDashboard';
import { useGithub } from './hooks/useGithub';
import { useWorkflow } from './hooks/useWorkflow';
import TutorialPanel from './components/tutorial/TutorialPanel';
import {
  DashboardHeader,
  PipelineOverview,
  RepositorySelector,
  WorkflowHistory,
  MetricsCharts,
  AlertsPanel,
  NotificationSettings,
  EmptyState,
  Sidebar,
  OverviewTab
} from './components/dashboard';

export default function SmartPipelineDashboard() {
  const {
    dashboardSubTab,
    setDashboardSubTab,
    activeTutorialSection,
    setActiveTutorialSection,
    selectedRepoId,
    setSelectedRepoId,
    repos,
    setRepos,
    alerts,
    setAlerts,
    analyticsData,
    slackWebhookUrl,
    setSlackWebhookUrl,
    notificationEmail,
    setNotificationEmail,
    isSavedConfig,
    setIsSavedConfig,
  } = useDashboard();

  const {
    user,
    isAuthenticated,
    authChecked,
    login,
    logout,
    loading,
    error,
    fetchRealRepo,
    fetchUserRepos,
    setError,
  } = useGithub();

  const {
    activeSimulation,
    handleTriggerBuildSimulation,
  } = useWorkflow({ repos, setRepos, setAlerts });

  // Load the logged-in user's real repos as soon as we know they're
  // authenticated. Log out (or session expiry) clears the list again —
  // nothing here is ever seeded with fake/demo data.
  useEffect(() => {
    if (!authChecked) return;

    if (isAuthenticated) {
      fetchUserRepos().then((realRepos) => {
        if (realRepos.length > 0) {
          setRepos(realRepos);
          setSelectedRepoId(realRepos[0].id);
        }
      });
    } else {
      setRepos([]);
      setSelectedRepoId('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authChecked]);

  // Search filter query
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedRepo = repos.find(r => r.id === selectedRepoId) || repos[0];

  // Helper callbacks for repository modifications
  const handleAddRepo = (newRepo: any) => {
    setRepos(prev => {
      const exists = prev.find(
        r => r.owner.toLowerCase() === newRepo.owner.toLowerCase() &&
             r.name.toLowerCase() === newRepo.name.toLowerCase()
      );
      if (exists) {
        return prev.map(r => r.id === exists.id ? { ...newRepo, id: r.id } : r);
      }
      return [newRepo, ...prev];
    });
  };

  const handleBulkAddRepos = (newRepos: any[]) => {
    setRepos(prev => {
      let updated = [...prev];
      newRepos.forEach(newRepo => {
        const exists = updated.find(
          r => r.owner.toLowerCase() === newRepo.owner.toLowerCase() &&
               r.name.toLowerCase() === newRepo.name.toLowerCase()
        );
        if (exists) {
          updated = updated.map(r => r.id === exists.id ? { ...newRepo, id: r.id } : r);
        } else {
          updated.push(newRepo);
        }
      });
      return updated;
    });
  };

  const handleDeleteRepo = (idToRemove: string) => {
    setRepos(prev => {
      const filtered = prev.filter(r => r.id !== idToRemove);
      if (selectedRepoId === idToRemove && filtered.length > 0) {
        setSelectedRepoId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'resolved' as const } : a));
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  // Filter repositories based on the global search input
  const filteredRepos = repos.filter(r => 
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Core metrics calculation for the dashboard
  const activeAlertCount = alerts.filter(a => a.status === 'active').length;
  const buildSuccessRate = (() => {
    const successes = repos.filter(r => r.lastBuild.status === 'success').length;
    const fails = repos.filter(r => r.lastBuild.status === 'failed').length;
    const total = successes + fails;
    return total > 0 ? Math.round((successes / total) * 100) : 92;
  })();

  return (
    <div className="space-y-6">
      {/* 1. Sleek Top Ribbon Header */}
      <DashboardHeader
        currentTab={dashboardSubTab}
        setTab={setDashboardSubTab}
        isAuthenticated={isAuthenticated}
        githubUser={user}
        onLogin={login}
        onLogout={logout}
        repos={repos}
        setSelectedRepoId={setSelectedRepoId}
      />

      {/* 2. Main Dashboard Layout Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* === LEFT SIDEBAR MENU === */}
        <Sidebar
          dashboardSubTab={dashboardSubTab}
          setDashboardSubTab={setDashboardSubTab}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          activeAlertCount={activeAlertCount}
        />

        {/* === RIGHT WORKSPACE CONTENT === */}
        <div className="lg:col-span-9 space-y-7">
          
          {/* Saturated Pages / Content Switching Container */}
          <AnimatePresence mode="wait">
            <motion.div
              key={dashboardSubTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-7"
            >
              
              {/* ========================================================= */}
              {/* OVERVIEW SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'overview' && (
                <OverviewTab
                  buildSuccessRate={buildSuccessRate}
                  repos={repos}
                />
              )}

              {/* ========================================================= */}
              {/* REPOSITORIES SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'repos' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Tracked Repositories</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Search, Add, and Manage Cloud Infrastructure repos</p>
                  </div>
                  <RepositorySelector
                    repos={filteredRepos}
                    selectedRepoId={selectedRepoId}
                    setSelectedRepoId={setSelectedRepoId}
                    onAddRepo={handleAddRepo}
                    onBulkAddRepos={handleBulkAddRepos}
                    onDeleteRepo={handleDeleteRepo}
                    fetchRealRepo={fetchRealRepo}
                    fetchUserRepos={fetchUserRepos}
                    loading={loading}
                    error={error}
                    setError={setError}
                    defaultOwner={user?.login || ''}
                  />
                </div>
              )}

              {/* ========================================================= */}
              {/* PIPELINE LIVE DETAILS SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'pipeline' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Active Live Pipelines</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Inspect workflow compilation states and console terminal streams</p>
                  </div>
                  {selectedRepo ? (
                    <div className="space-y-6">
                      <PipelineOverview
                        repo={selectedRepo}
                      />
                      <WorkflowHistory repo={selectedRepo} />
                    </div>
                  ) : !isAuthenticated ? (
                    <EmptyState
                      message="Log in with GitHub first"
                      subMessage="Click the GitHub pill in the header to sign in, then your real repos and workflow runs will show up here."
                    />
                  ) : (
                    <EmptyState />
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TELEMETRY CHARTS SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'metrics' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Telemetry Metrics</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Historical duration indexes and Prometheus scrape velocity</p>
                  </div>
                  <MetricsCharts analyticsData={analyticsData} />
                </div>
              )}

              {/* ========================================================= */}
              {/* INCIDENTS SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'incidents' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Dispatched Incidents</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Active alerts feed and manual resolution triggers</p>
                  </div>
                  <AlertsPanel
                    alerts={alerts}
                    onResolveAlert={handleResolveAlert}
                    onClearAlerts={handleClearAlerts}
                  />
                </div>
              )}

              {/* ========================================================= */}
              {/* SETTINGS SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'settings' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Notification Channels</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Secure Slack Webhooks and personal email dispatch nodes</p>
                  </div>
                  <NotificationSettings
                    slackWebhookUrl={slackWebhookUrl}
                    setSlackWebhookUrl={setSlackWebhookUrl}
                    notificationEmail={notificationEmail}
                    setNotificationEmail={setNotificationEmail}
                    isSavedConfig={isSavedConfig}
                    setIsSavedConfig={setIsSavedConfig}
                  />
                </div>
              )}

              {/* ========================================================= */}
              {/* TUTORIAL/GUIDE SUBTAB */}
              {/* ========================================================= */}
              {dashboardSubTab === 'tutorial' && (
                <div className="space-y-6">
                  <div className="px-1">
                    <h2 className="text-xl font-black text-slate-850 tracking-tight">Architecture Guide</h2>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider font-bold">Step-by-step instructions on compiling and provisioning the stack</p>
                  </div>
                  <TutorialPanel
                    activeTutorialSection={activeTutorialSection}
                    setActiveTutorialSection={setActiveTutorialSection}
                  />
                </div>
              )}

            </motion.div>
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}