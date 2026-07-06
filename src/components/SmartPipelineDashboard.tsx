/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Github,
  Play,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertTriangle,
  Slack,
  Mail,
  BarChart3,
  BookOpen,
  ArrowRight,
  Sparkles,
  Info,
  Layers,
  Settings,
  Flame,
  Terminal,
  Activity,
  User,
  Clock,
  Code2
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// Repository Interface
interface GitHubRepo {
  id: string;
  name: string;
  owner: string;
  language: 'Python' | 'JavaScript' | 'TypeScript';
  framework: 'FastAPI' | 'Express' | 'Vite/React';
  activeBranch: string;
  pipelineType: 'GitHub Actions' | 'Jenkins';
  lastBuild: {
    id: string;
    version: string;
    status: 'success' | 'failed' | 'running' | 'queued';
    startedAt: string;
    completedAt?: string;
    durationMs?: number;
    triggeredBy: string;
    commitHash: string;
    commitMessage: string;
    steps: { name: string; status: 'pending' | 'running' | 'success' | 'failed'; durationMs: number }[];
    logs: string[];
  };
}

// Analytics interfaces
interface PerformanceMetric {
  day: string;
  deploys: number;
  leadTimeMin: number;
  successRate: number;
  failures: number;
}

export default function SmartPipelineDashboard() {
  // Tabs: monitoring, alerts, analytics, tutorial
  const [dashboardSubTab, setDashboardSubTab] = useState<'monitor' | 'alerts' | 'analytics' | 'tutorial'>('monitor');
  const [activeTutorialSection, setActiveTutorialSection] = useState<'backend' | 'github-api' | 'cicd' | 'docker' | 'grafana'>('backend');
  
  // Registration State
  const [showAddRepo, setShowAddRepo] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [newRepoOwner, setNewRepoOwner] = useState('ankuryadav1079');
  const [newRepoLanguage, setNewRepoLanguage] = useState<'Python' | 'JavaScript' | 'TypeScript'>('Python');
  const [newRepoFramework, setNewRepoFramework] = useState<'FastAPI' | 'Express' | 'Vite/React'>('FastAPI');
  const [newRepoBranch, setNewRepoBranch] = useState('main');
  const [newRepoPipeline, setNewRepoPipeline] = useState<'GitHub Actions' | 'Jenkins'>('GitHub Actions');
  
  // Selected Repo for inspection
  const [selectedRepoId, setSelectedRepoId] = useState<string>('repo-1');
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  
  // Config state
  const [slackWebhookUrl] = useState("Configured on Backend");
  const [notificationEmail, setNotificationEmail] = useState<string>('ankuryadav1079@gmail.com');
  const [isSavedConfig, setIsSavedConfig] = useState<boolean>(true);

  // Simulated Repos State
  const [repos, setRepos] = useState<GitHubRepo[]>([
    {
      id: 'repo-1',
      name: 'auth-service',
      owner: 'ankuryadav1079',
      language: 'Python',
      framework: 'FastAPI',
      activeBranch: 'main',
      pipelineType: 'GitHub Actions',
      lastBuild: {
        id: 'b-101',
        version: 'v1.4.2',
        status: 'success',
        startedAt: new Date(Date.now() - 7200000).toISOString(),
        completedAt: new Date(Date.now() - 7145000).toISOString(),
        durationMs: 55000,
        triggeredBy: 'ankuryadav1079',
        commitHash: '8e4f1a2',
        commitMessage: 'feat: add secure multi-factor OAuth login and token rotators',
        steps: [
          { name: 'Git Checkout', status: 'success', durationMs: 2000 },
          { name: 'Install Dependencies (pipenv)', status: 'success', durationMs: 12000 },
          { name: 'Run Pytest & Coverage', status: 'success', durationMs: 15000 },
          { name: 'Docker Build Image', status: 'success', durationMs: 18000 },
          { name: 'Push to AWS ECR', status: 'success', durationMs: 8000 }
        ],
        logs: [
          '[INFO] GitHub Actions triggered on push to main.',
          '[INFO] Initializing runner ubuntu-latest...',
          '[INFO] Checkout repository ankuryadav1079/auth-service@8e4f1a2...',
          '[INFO] Setting up Python 3.11 environment...',
          '[INFO] pip install -r requirements.txt completed.',
          '[INFO] Executing Pytest core suite...',
          '[SUCCESS] 42 tests passed. 100% functional coverage reached.',
          '[INFO] Building Docker container: auth-service:latest...',
          '[INFO] Docker layer caching utilized for python alpine base.',
          '[SUCCESS] Container tagged auth-service:latest successfully.',
          '[INFO] Logging into AWS Elastic Container Registry...',
          '[INFO] Pushing auth-service:latest image to registry (AWS ECR)...',
          '[SUCCESS] Image pushed: sha256:8a1f2b3c4d5e6f...',
          '[INFO] CI/CD Workflow finished successfully.'
        ]
      }
    },
    {
      id: 'repo-2',
      name: 'payment-gateway',
      owner: 'ankuryadav1079',
      language: 'TypeScript',
      framework: 'Express',
      activeBranch: 'main',
      pipelineType: 'Jenkins',
      lastBuild: {
        id: 'b-102',
        version: 'v2.1.0',
        status: 'failed',
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        completedAt: new Date(Date.now() - 3568000).toISOString(),
        durationMs: 32000,
        triggeredBy: 'github-webhook',
        commitHash: '4c9a3b8',
        commitMessage: 'fix: resolve Stripe API webhook signature parsing bottleneck',
        steps: [
          { name: 'Clone Workspace', status: 'success', durationMs: 3000 },
          { name: 'NPM Install', status: 'success', durationMs: 14000 },
          { name: 'Jest Unit & Integration Tests', status: 'failed', durationMs: 15000 },
          { name: 'Dockerize Build', status: 'pending', durationMs: 0 },
          { name: 'Deploy to Kubernetes', status: 'pending', durationMs: 0 }
        ],
        logs: [
          '[INFO] Jenkins agent worker-node-3 assigned to workspace.',
          '[INFO] git clone https://github.com/ankuryadav1079/payment-gateway.git -b main',
          '[INFO] npm ci --quiet completed.',
          '[INFO] npm test -- --coverage',
          '[INFO] RUNNING: Jest test suites...',
          '[ERROR] stripe-webhook.test.ts > signature verification should pass: RECEIVED 400 BAD REQUEST',
          '[ERROR] Expected signature timestamp check to yield true. Assertion failed at line 48.',
          '[FATAL] Test suite failed! 17 tests passed, 1 test failed.',
          '[WARNING] Build step "Jest Unit & Integration Tests" marked as FAILED.',
          '[FATAL] Jenkins workflow aborted. Sending Failed Pipeline Notifications.'
        ]
      }
    },
    {
      id: 'repo-3',
      name: 'analytics-engine',
      owner: 'ankuryadav1079',
      language: 'Python',
      framework: 'FastAPI',
      activeBranch: 'feature/celery-tasks',
      pipelineType: 'GitHub Actions',
      lastBuild: {
        id: 'b-103',
        version: 'v0.9.8-rc1',
        status: 'success',
        startedAt: new Date(Date.now() - 10800000).toISOString(),
        completedAt: new Date(Date.now() - 10725000).toISOString(),
        durationMs: 75000,
        triggeredBy: 'ankuryadav1079',
        commitHash: '2e8d9c1',
        commitMessage: 'refactor: split asynchronous aggregation queues into priority worker channels',
        steps: [
          { name: 'Git Checkout', status: 'success', durationMs: 2000 },
          { name: 'Install Poetry Packages', status: 'success', durationMs: 25000 },
          { name: 'Pytest Suite', status: 'success', durationMs: 18000 },
          { name: 'Build Docker Container', status: 'success', durationMs: 22000 },
          { name: 'Push to DockerHub Registry', status: 'success', durationMs: 8000 }
        ],
        logs: [
          '[INFO] GitHub Actions triggered on push to feature/celery-tasks.',
          '[INFO] Initializing runner ubuntu-latest...',
          '[INFO] Checkout repository...',
          '[INFO] Installing Poetry packet manager...',
          '[INFO] Poetry install environment resolved.',
          '[INFO] Executing Pytest suites...',
          '[SUCCESS] 12 unit tests passed. Task queue verification nominal.',
          '[INFO] Building Docker container: analytics-engine:v0.9.8-rc1...',
          '[SUCCESS] Docker container compiled successfully.',
          '[INFO] Docker login to docker.io completed.',
          '[INFO] Pushing image docker.io/ankuryadav1079/analytics-engine:v0.9.8-rc1...',
          '[SUCCESS] Image uploaded successfully. Dispatching build hook trigger.'
        ]
      }
    },
    {
      id: 'repo-4',
      name: 'frontend-dashboard',
      owner: 'ankuryadav1079',
      language: 'TypeScript',
      framework: 'Vite/React',
      activeBranch: 'main',
      pipelineType: 'GitHub Actions',
      lastBuild: {
        id: 'b-104',
        version: 'v1.12.3',
        status: 'success',
        startedAt: new Date(Date.now() - 86400000).toISOString(),
        completedAt: new Date(Date.now() - 86348000).toISOString(),
        durationMs: 52000,
        triggeredBy: 'ankuryadav1079',
        commitHash: '9b3a4f6',
        commitMessage: 'docs: update environment README and dashboard analytics definitions',
        steps: [
          { name: 'Git Checkout', status: 'success', durationMs: 1000 },
          { name: 'NPM Install', status: 'success', durationMs: 18000 },
          { name: 'ESLint Validation', status: 'success', durationMs: 5000 },
          { name: 'Vite Production Compile', status: 'success', durationMs: 22000 },
          { name: 'Deploy to Cloud Run CDN', status: 'success', durationMs: 6000 }
        ],
        logs: [
          '[INFO] Triggered on push to main.',
          '[INFO] Running npm ci...',
          '[INFO] Codebase static linting (npm run lint)...',
          '[SUCCESS] Zero ESLint warnings or errors.',
          '[INFO] Building production bundle...',
          '[SUCCESS] Built static folder /dist (1.8MB).',
          '[INFO] Uploading package to primary global edge CDN nodes...',
          '[SUCCESS] Static file routing updated. Release v1.12.3 is live!'
        ]
      }
    }
  ]);

  // Alerts History
  const [alerts, setAlerts] = useState([
    {
      id: 'alert-1',
      repoName: 'payment-gateway',
      version: 'v2.1.0',
      commitHash: '4c9a3b8',
      author: 'github-webhook',
      errorSummary: 'Jest Unit & Integration Tests failed',
      timestamp: new Date(Date.now() - 3568000).toISOString(),
      channelsSent: ['Slack', 'Email'],
      status: 'active'
    },
    {
      id: 'alert-2',
      repoName: 'auth-service',
      version: 'v1.4.1-rc2',
      commitHash: 'a1b2c3d',
      author: 'ankuryadav1079',
      errorSummary: 'AWS ECR pushing authorization expired',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      channelsSent: ['Slack'],
      status: 'resolved'
    }
  ]);

  // Analytics State
  const [analyticsData] = useState<PerformanceMetric[]>([
    { day: 'Mon', deploys: 4, leadTimeMin: 45, successRate: 100, failures: 0 },
    { day: 'Tue', deploys: 5, leadTimeMin: 38, successRate: 80, failures: 1 },
    { day: 'Wed', deploys: 3, leadTimeMin: 42, successRate: 100, failures: 0 },
    { day: 'Thu', deploys: 6, leadTimeMin: 32, successRate: 83, failures: 1 },
    { day: 'Fri', deploys: 7, leadTimeMin: 29, successRate: 100, failures: 0 },
    { day: 'Sat', deploys: 1, leadTimeMin: 50, successRate: 100, failures: 0 },
    { day: 'Sun', deploys: 2, leadTimeMin: 40, successRate: 50, failures: 1 }
  ]);

  // Simulation controls
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);
  const [simulationStatus, setSimulationStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [simBuildType, setSimBuildType] = useState<'stable' | 'failing'>('stable');

  // Find currently inspected repo
  const currentRepo = repos.find(r => r.id === selectedRepoId) || repos[0];

  // Run a live pipeline build simulation
  const handleTriggerBuildSimulation = (repoId: string, buildType: 'stable' | 'failing') => {
    const targetRepo = repos.find(r => r.id === repoId);
    if (!targetRepo) return;

    setActiveSimulation(repoId);
    setSimulationStatus('running');
    setSimBuildType(buildType);

    // Initial log sequence
    const commitVer = `v${Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 20)}`;
    const randomHash = Math.random().toString(16).substring(2, 9);
    const mockCommitMsg = buildType === 'stable'
      ? `feat: optimized core execution loops and enhanced logging handlers`
      : `fix: upgraded database model constraints to catch parsing bottlenecks`;

    const initialSteps = targetRepo.lastBuild.steps.map(s => ({
      ...s,
      status: 'pending' as const,
      durationMs: 0
    }));

    // Update repo state to RUNNING
    setRepos(prev => prev.map(r => {
      if (r.id !== repoId) return r;
      return {
        ...r,
        lastBuild: {
          ...r.lastBuild,
          id: `b-${Date.now().toString().slice(-4)}`,
          version: commitVer,
          status: 'running',
          startedAt: new Date().toISOString(),
          completedAt: undefined,
          durationMs: undefined,
          triggeredBy: 'ankuryadav1079',
          commitHash: randomHash,
          commitMessage: mockCommitMsg,
          steps: initialSteps.map((step, idx) => idx === 0 ? { ...step, status: 'running' as const } : step),
          logs: [`[INFO] CI/CD Pipeline Build requested manually by user ankuryadav1079 on branch [${targetRepo.activeBranch}]`, `[INFO] Initializing sandbox Docker runtime runner...`]
        }
      };
    }));

    // Multi-step compilation simulation
    const stepsCount = initialSteps.length;
    let currentStepIdx = 0;

    const intervalId = setInterval(() => {
      if (currentStepIdx >= stepsCount) {
        clearInterval(intervalId);
        return;
      }

      setRepos(prev => prev.map(r => {
        if (r.id !== repoId) return r;
        const currentBuild = r.lastBuild;
        const stepName = currentBuild.steps[currentStepIdx].name;

        // Determine outcome of this step
        let stepOutcome: 'success' | 'failed' = 'success';
        if (buildType === 'failing' && currentStepIdx === 2) {
          stepOutcome = 'failed';
        }

        const updatedSteps = currentBuild.steps.map((step, idx) => {
          if (idx === currentStepIdx) {
            return { ...step, status: stepOutcome, durationMs: 2000 + Math.floor(Math.random() * 3000) };
          } else if (idx === currentStepIdx + 1 && stepOutcome === 'success') {
            return { ...step, status: 'running' as const };
          }
          return step;
        });

        // Add corresponding logs
        const newLogs = [...currentBuild.logs];
        if (stepOutcome === 'success') {
          newLogs.push(`[INFO] Step [${stepName}] completed successfully in 3.4s.`);
          if (currentStepIdx + 1 < stepsCount) {
            newLogs.push(`[INFO] Running step [${currentBuild.steps[currentStepIdx + 1].name}]...`);
          }
        } else {
          newLogs.push(`[ERROR] Step [${stepName}] failed! Exception code: 1.`);
          if (stepName.includes('Test')) {
            newLogs.push(`[ERROR] Pytest reported 3 failing assertions in user_validation_test.py`);
            newLogs.push(`[FATAL] Pipeline failed to pass critical code validation gates.`);
          } else if (stepName.includes('Push') || stepName.includes('Deploy')) {
            newLogs.push(`[ERROR] Authentication failure connecting to Docker Hub / ECR.`);
            newLogs.push(`[FATAL] Pipeline authentication token has expired or is invalid.`);
          }
        }

        // Finalize pipeline build if last step or failed
        const isFinal = stepOutcome === 'failed' || currentStepIdx === stepsCount - 1;
        const finalStatus = stepOutcome === 'failed' ? 'failed' : 'success';

        if (isFinal) {
          clearInterval(intervalId);
          setActiveSimulation(null);
          setSimulationStatus(finalStatus);

          // If failed, trigger automated alert
          if (finalStatus === 'failed') {
            const alertId = `alert-${Date.now()}`;
            const newAlert = {
              id: alertId,
              repoName: r.name,
              version: commitVer,
              commitHash: randomHash,
              author: 'ankuryadav1079',
              errorSummary: `Pipeline step [${stepName}] failed.`,
              timestamp: new Date().toISOString(),
              channelsSent: ['Slack', 'Email'],
              status: 'active'
            };
            setAlerts(prevAlerts => [newAlert, ...prevAlerts]);
          }

          newLogs.push(`[INFO] Pipeline build run finalized with status: ${finalStatus.toUpperCase()}`);
        }

        return {
          ...r,
          lastBuild: {
            ...currentBuild,
            status: isFinal ? finalStatus : 'running',
            completedAt: isFinal ? new Date().toISOString() : undefined,
            durationMs: isFinal ? (currentStepIdx + 1) * 3500 : undefined,
            steps: updatedSteps,
            logs: newLogs
          }
        };
      }));

      currentStepIdx++;
    }, 2000);
  };

  const handleSaveNotificationConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavedConfig(true);
    alert('Smart CI/CD notification settings saved successfully! Alerts will route to both the Slack channel and your email address.');
  };

  const handleAddRepo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepoName.trim()) return;

    const formattedName = newRepoName.toLowerCase().trim().replace(/[^a-z0-9-_]/g, '-');
    const newId = `repo-${Date.now()}`;
    const newRepoItem: GitHubRepo = {
      id: newId,
      name: formattedName,
      owner: newRepoOwner.trim() || 'ankuryadav1079',
      language: newRepoLanguage,
      framework: newRepoFramework,
      activeBranch: newRepoBranch.trim() || 'main',
      pipelineType: newRepoPipeline,
      lastBuild: {
        id: `b-${Math.floor(100 + Math.random() * 900)}`,
        version: 'v1.0.0',
        status: 'queued',
        startedAt: new Date().toISOString(),
        triggeredBy: newRepoOwner.trim() || 'ankuryadav1079',
        commitHash: Math.random().toString(16).substring(2, 9),
        commitMessage: 'Initial repository added to Smart CI/CD Dashboard',
        steps: [
          { name: 'Git Checkout', status: 'pending', durationMs: 0 },
          { name: 'Install Dependencies', status: 'pending', durationMs: 0 },
          { name: 'Code Quality Analysis', status: 'pending', durationMs: 0 },
          { name: 'Build Image / Compilation', status: 'pending', durationMs: 0 },
          { name: 'Push to Registry / Deploy', status: 'pending', durationMs: 0 }
        ],
        logs: [
          '[INFO] Repository registered successfully on the Smart CI/CD Dashboard.',
          '[INFO] Awaiting stable or failing build simulation trigger...'
        ]
      }
    };

    setRepos(prev => [newRepoItem, ...prev]);
    setSelectedRepoId(newId);
    setShowAddRepo(false);
    setNewRepoName('');
  };

  return (
    <div id="smart-cicd-dashboard-container" className="space-y-6">
      
      {/* Header Info Panel */}
      <div id="smart-cicd-hero-banner" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-900/60 rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Github className="h-40 w-40 text-indigo-400" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Hands-On Student Project
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-widest">
                FastAPI + Postgres + Docker + Grafana
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Github className="h-6 w-6 text-indigo-400" />
              Smart CI/CD Pipeline Dashboard
            </h2>
            <p className="text-xs text-gray-300 max-w-2xl leading-relaxed">
              This interactive dashboard replicates the full developer project. It monitors repository commit feeds, executes simulated multi-stage test pipelines (with rollbacks), sends notifications, compiles metrics, and provides the step-by-step developer guidelines below.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 md:pt-0">
            <button
              onClick={() => setDashboardSubTab('monitor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                dashboardSubTab === 'monitor'
                  ? 'bg-indigo-600 border border-indigo-500 text-white shadow-md shadow-indigo-950/20'
                  : 'bg-slate-900 border border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Repo Pipelines
            </button>
            <button
              onClick={() => setDashboardSubTab('alerts')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                dashboardSubTab === 'alerts'
                  ? 'bg-indigo-600 border border-indigo-500 text-white shadow-md shadow-indigo-950/20'
                  : 'bg-slate-900 border border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              <Slack className="h-3.5 w-3.5" />
              Failure Alerts
            </button>
            <button
              onClick={() => setDashboardSubTab('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                dashboardSubTab === 'analytics'
                  ? 'bg-indigo-600 border border-indigo-500 text-white shadow-md shadow-indigo-950/20'
                  : 'bg-slate-900 border border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Performance metrics
            </button>
            <button
              onClick={() => setDashboardSubTab('tutorial')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                dashboardSubTab === 'tutorial'
                  ? 'bg-indigo-600 border border-indigo-500 text-white shadow-md shadow-indigo-950/20'
                  : 'bg-slate-900 border border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Build steps
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace based on active subtab */}
      <AnimatePresence mode="wait">
        {dashboardSubTab === 'monitor' && (
          <motion.div
            key="monitor"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Repositories List (Left Sidebar/Grid) */}
            <div className="space-y-4 lg:col-span-1">
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Tracked GitHub Repos</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-indigo-900/40 text-indigo-400 font-mono px-2 py-0.5 rounded hidden sm:inline">
                      {repos.length} Active
                    </span>
                    <button
                      onClick={() => setShowAddRepo(!showAddRepo)}
                      className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1"
                    >
                      {showAddRepo ? 'Close Form' : '+ Add Repo'}
                    </button>
                  </div>
                </div>

                {showAddRepo && (
                  <form onSubmit={handleAddRepo} className="mb-4 p-3 bg-slate-900/80 border border-indigo-900/50 rounded-lg space-y-3">
                    <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <Github className="h-3.5 w-3.5" /> Register Repository
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[9px] text-gray-400 font-mono uppercase block">Repository Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. auth-service"
                        value={newRepoName}
                        onChange={(e) => setNewRepoName(e.target.value)}
                        className="w-full bg-[#0E1424] border border-gray-850 rounded px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-gray-400 font-mono uppercase block">Owner / Team Name</label>
                      <input
                        type="text"
                        placeholder="ankuryadav1079"
                        value={newRepoOwner}
                        onChange={(e) => setNewRepoOwner(e.target.value)}
                        className="w-full bg-[#0E1424] border border-gray-850 rounded px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 font-mono uppercase block">Language</label>
                        <select
                          value={newRepoLanguage}
                          onChange={(e) => {
                            const val = e.target.value as any;
                            setNewRepoLanguage(val);
                            if (val === 'Python') setNewRepoFramework('FastAPI');
                            else if (val === 'TypeScript') setNewRepoFramework('Vite/React');
                            else setNewRepoFramework('Express');
                          }}
                          className="w-full bg-[#0E1424] border border-gray-850 rounded px-1.5 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        >
                          <option value="Python">Python</option>
                          <option value="TypeScript">TypeScript</option>
                          <option value="JavaScript">JavaScript</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 font-mono uppercase block">Framework</label>
                        <select
                          value={newRepoFramework}
                          onChange={(e) => setNewRepoFramework(e.target.value as any)}
                          className="w-full bg-[#0E1424] border border-gray-850 rounded px-1.5 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        >
                          {newRepoLanguage === 'Python' && <option value="FastAPI">FastAPI</option>}
                          {newRepoLanguage === 'TypeScript' && (
                            <>
                              <option value="Vite/React">Vite/React</option>
                              <option value="Express">Express</option>
                            </>
                          )}
                          {newRepoLanguage === 'JavaScript' && (
                            <>
                              <option value="Express">Express</option>
                              <option value="Vite/React">Vite/React</option>
                            </>
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 font-mono uppercase block">Active Branch</label>
                        <input
                          type="text"
                          placeholder="main"
                          value={newRepoBranch}
                          onChange={(e) => setNewRepoBranch(e.target.value)}
                          className="w-full bg-[#0E1424] border border-gray-850 rounded px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 font-mono uppercase block">Pipeline</label>
                        <select
                          value={newRepoPipeline}
                          onChange={(e) => setNewRepoPipeline(e.target.value as any)}
                          className="w-full bg-[#0E1424] border border-gray-850 rounded px-1.5 py-1 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        >
                          <option value="GitHub Actions">GitHub Actions</option>
                          <option value="Jenkins">Jenkins</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold transition-all cursor-pointer shadow-lg"
                    >
                      Save Repository
                    </button>
                  </form>
                )}
                
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {repos.map(repo => {
                    const isSelected = repo.id === selectedRepoId;
                    const status = repo.lastBuild.status;
                    
                    return (
                      <div
                        key={repo.id}
                        id={`repo-card-${repo.id}`}
                        onClick={() => setSelectedRepoId(repo.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-950/20 border-indigo-500/80'
                            : 'bg-[#0F1424]/60 border-gray-800/80 hover:bg-slate-900/40 hover:border-gray-700/60'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-[10px] text-gray-500 font-mono font-bold tracking-wide">
                              {repo.owner}/
                            </span>
                            <h4 className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                              {repo.name}
                            </h4>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wider ${
                            status === 'success'
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/60'
                              : status === 'failed'
                              ? 'bg-rose-950/40 text-rose-400 border border-rose-900/60'
                              : 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/60 animate-pulse'
                          }`}>
                            {status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center mt-3 text-[10px] text-gray-400 font-mono">
                          <span className="bg-gray-900/60 px-1.5 py-0.5 rounded text-[9px]">
                            {repo.language} ({repo.framework})
                          </span>
                          <span className="flex items-center gap-1 text-[9px]">
                            <GitBranch className="h-3 w-3 text-indigo-400" />
                            {repo.activeBranch}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Simulation Box */}
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl space-y-4">
                <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Pipeline trigger sandbox</h3>
                <div className="space-y-2">
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Test how the Python FastAPI backend processes webhooks and formats Grafana logs:
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleTriggerBuildSimulation(currentRepo.id, 'stable')}
                      disabled={activeSimulation !== null}
                      className="py-2 px-2 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-bold border border-emerald-500/30 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Stable Build
                    </button>
                    <button
                      onClick={() => handleTriggerBuildSimulation(currentRepo.id, 'failing')}
                      disabled={activeSimulation !== null}
                      className="py-2 px-2 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-bold border border-rose-500/30 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <Flame className="h-3 w-3" />
                      Failing Build
                    </button>
                  </div>
                  
                  {activeSimulation === currentRepo.id && (
                    <div className="text-[10px] text-indigo-400 font-mono flex items-center gap-1.5 justify-center animate-pulse pt-1">
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      Build execution simulation active...
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Inspect selected repository's latest pipeline details */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Pipeline Workflow Visualization */}
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-gray-800 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono font-bold tracking-wider uppercase">Active Inspect Mode</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <Github className="h-5 w-5 text-gray-400" />
                      {currentRepo.owner}/{currentRepo.name}
                    </h3>
                  </div>

                  <div className="flex gap-4 text-xs font-mono">
                    <div className="text-gray-400">
                      Pipeline Engine: <strong className="text-indigo-400">{currentRepo.pipelineType}</strong>
                    </div>
                    <div className="text-gray-400">
                      Commit ID: <strong className="text-cyan-400 font-bold">{currentRepo.lastBuild.commitHash}</strong>
                    </div>
                  </div>
                </div>

                {/* Commit Summary */}
                <div className="bg-[#0F1424] border border-gray-800/60 p-3.5 rounded-lg flex gap-3">
                  <div className="p-2 bg-indigo-900/20 text-indigo-400 rounded-lg shrink-0">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between items-center text-gray-400 font-mono text-[10px]">
                      <span>Triggered by: <strong>{currentRepo.lastBuild.triggeredBy}</strong></span>
                      <span>{new Date(currentRepo.lastBuild.startedAt).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-200 font-medium">"{currentRepo.lastBuild.commitMessage}"</p>
                  </div>
                </div>

                {/* Stepper progress */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {currentRepo.lastBuild.steps.map((step, idx) => {
                    const isSuccess = step.status === 'success';
                    const isFailed = step.status === 'failed';
                    const isRunning = step.status === 'running';

                    return (
                      <div
                        key={step.name}
                        className={`p-3 border rounded-lg flex flex-col justify-between transition-all ${
                          isRunning
                            ? 'border-indigo-500 bg-indigo-950/20'
                            : isSuccess
                            ? 'border-emerald-800/40 bg-emerald-950/5'
                            : isFailed
                            ? 'border-rose-900/40 bg-rose-950/5'
                            : 'border-gray-800 bg-gray-900/10 opacity-40'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-gray-500 font-mono font-bold">0{idx + 1}</span>
                          {isSuccess && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                          {isFailed && <XCircle className="h-4 w-4 text-rose-400" />}
                          {isRunning && <RefreshCw className="h-4 w-4 text-indigo-400 animate-spin" />}
                        </div>

                        <div className="mt-4">
                          <h5 className="text-[11px] font-bold text-gray-200 truncate">{step.name}</h5>
                          <p className="text-[9px] text-gray-400 font-mono mt-0.5">
                            {isRunning ? 'Building...' : step.status === 'pending' ? 'Queued' : `${(step.durationMs / 1000).toFixed(1)}s`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Real-time console logger */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-widest flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-indigo-400" /> Pipeline Console Logs
                    </span>
                    <span className="text-[9px] text-gray-500 font-mono uppercase">
                      FastAPI Webhook Parser Active
                    </span>
                  </div>

                  <div className="bg-black/90 border border-gray-900 rounded-lg p-4 font-mono text-[10px] leading-5 text-gray-300 h-52 overflow-y-auto scrollbar-thin">
                    {currentRepo.lastBuild.logs.map((log, idx) => (
                      <div
                        key={idx}
                        className={
                          log.includes('ERROR') || log.includes('FATAL')
                            ? 'text-rose-400 bg-rose-950/10 px-1 rounded'
                            : log.includes('SUCCESS') || log.includes('success')
                            ? 'text-emerald-400'
                            : 'text-gray-300'
                        }
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Failed Pipeline Alerts and Config Panel */}
        {dashboardSubTab === 'alerts' && (
          <motion.div
            key="alerts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Alert Channel Configurations */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl space-y-4">
                <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Settings className="h-4 w-4 text-indigo-400" />
                  Alert Notification Settings
                </h3>

                <form onSubmit={handleSaveNotificationConfig} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wide flex items-center gap-1">
                      <Slack className="h-3 w-3 text-emerald-400" /> Slack Channel Webhook URL
                    </label>
                    <input
                      type="text"
                      required
                      value="Configured on Backend"
                      readOnly
                      className="w-full bg-[#0E1424] border border-gray-800 rounded px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wide flex items-center gap-1">
                      <Mail className="h-3 w-3 text-blue-400" /> SMTP Error Alert Recipient
                    </label>
                    <input
                      type="email"
                      required
                      value={notificationEmail}
                      onChange={(e) => {
                        setNotificationEmail(e.target.value);
                        setIsSavedConfig(false);
                      }}
                      className="w-full bg-[#0E1424] border border-gray-800 rounded px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-2 rounded text-xs font-bold transition-all cursor-pointer ${
                      isSavedConfig
                        ? 'bg-indigo-900/20 border border-indigo-500/30 text-indigo-400'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/20'
                    }`}
                  >
                    {isSavedConfig ? 'Saved Config Nominal' : 'Save Alerts Setup'}
                  </button>
                </form>

                <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-850 text-[11px] text-gray-400 leading-relaxed">
                  <Info className="h-4 w-4 text-indigo-400 inline-block mr-1.5 -mt-0.5" />
                  Your FastAPI server exposes a POST route <code>/api/webhooks/github</code> which parses failed pipeline JSON payloads. It automatically formats the failure, extracts logs, and fires synchronous alerts to the endpoints configured here.
                </div>
              </div>
            </div>

            {/* Fired Failure Alerts Timeline */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Pipeline Error Logs & Alerts History</h3>
                  <span className="text-[10px] bg-rose-950/40 text-rose-400 border border-rose-900/60 font-mono px-2 py-0.5 rounded">
                    {alerts.filter(a => a.status === 'active').length} Active Alerts
                  </span>
                </div>

                <div className="space-y-3">
                  {alerts.map(alertItem => (
                    <div
                      key={alertItem.id}
                      className={`p-4 rounded-lg border flex flex-col sm:flex-row justify-between gap-4 ${
                        alertItem.status === 'active'
                          ? 'bg-rose-950/10 border-rose-900/60'
                          : 'bg-gray-900/40 border-gray-800/80 opacity-60'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${alertItem.status === 'active' ? 'bg-rose-500 animate-pulse' : 'bg-gray-500'}`} />
                          <h4 className="text-xs font-extrabold text-gray-100 font-mono">
                            {alertItem.repoName} [{alertItem.version}]
                          </h4>
                          <span className="text-[9px] text-gray-500 font-mono font-bold tracking-wider">
                            ID: {alertItem.commitHash}
                          </span>
                        </div>

                        <p className="text-xs text-rose-300 font-medium">
                          Failed on: {alertItem.errorSummary}
                        </p>

                        <div className="flex flex-wrap gap-3 items-center text-[10px] text-gray-400 font-mono pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(alertItem.timestamp).toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {alertItem.author}
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col justify-end items-end gap-2 text-right">
                        <div className="flex gap-1.5">
                          {alertItem.channelsSent.map(channel => (
                            <span
                              key={channel}
                              className="px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase bg-slate-900 border border-gray-800 text-gray-300 flex items-center gap-1"
                            >
                              {channel === 'Slack' ? <Slack className="h-2.5 w-2.5 text-emerald-400" /> : <Mail className="h-2.5 w-2.5 text-blue-400" />}
                              {channel} Dispatch
                            </span>
                          ))}
                        </div>

                        {alertItem.status === 'active' && (
                          <button
                            onClick={() => {
                              setAlerts(prev => prev.map(a => a.id === alertItem.id ? { ...a, status: 'resolved' as const } : a));
                            }}
                            className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-mono cursor-pointer mt-1"
                          >
                            Mark Resolved & Clear Alerts
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Team Performance Analytics Tab */}
        {dashboardSubTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl">
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wide">Deployment Frequency</span>
                <h3 className="text-xl font-extrabold text-white mt-1">4.3 / day</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono mt-1">
                  <span>▲ 14% increase</span> vs last week
                </p>
              </div>

              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl">
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wide">Lead Time to Change</span>
                <h3 className="text-xl font-extrabold text-white mt-1">37.8 min</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono mt-1">
                  <span>▼ 4.2 mins saved</span> vs last week
                </p>
              </div>

              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl">
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wide">Change Failure Rate</span>
                <h3 className="text-xl font-extrabold text-white mt-1">11.4%</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono mt-1">
                  <span>▼ 2.8% reduction</span> vs last week
                </p>
              </div>

              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl">
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wide">Mean Time to Recovery (MTTR)</span>
                <h3 className="text-xl font-extrabold text-white mt-1">14.2 min</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono mt-1">
                  <span>▼ 1.5 mins quicker</span> vs last week
                </p>
              </div>
            </div>

            {/* Multi-charts visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Daily Deploys and Failures */}
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-100">Daily Production Deployment Frequency</h3>
                  <p className="text-xs text-gray-400">Total successful deploys mapped against failing pipeline incidents</p>
                </div>
                
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <XAxis dataKey="day" stroke="#4B5563" fontSize={10} tickLine={false} />
                      <YAxis stroke="#4B5563" fontSize={10} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px' }}
                        itemStyle={{ fontSize: '11px', color: '#E5E7EB' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="deploys" name="Successful Deploys" fill="#818CF8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="failures" name="Pipeline Failures" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Lead Time trend */}
              <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-5 shadow-xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-100">Lead Time to Change (Commit to Production)</h3>
                  <p className="text-xs text-gray-400">The historical duration from code push to active CDN deployments</p>
                </div>
                
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <XAxis dataKey="day" stroke="#4B5563" fontSize={10} tickLine={false} />
                      <YAxis stroke="#4B5563" fontSize={10} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px' }}
                        itemStyle={{ fontSize: '11px', color: '#E5E7EB' }}
                      />
                      <Line type="monotone" dataKey="leadTimeMin" name="Lead Time (Minutes)" stroke="#34D399" strokeWidth={2.5} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step-by-Step Build Guide Tutorial */}
        {dashboardSubTab === 'tutorial' && (
          <motion.div
            key="tutorial"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6"
          >
            {/* Sidebar navigation for tutorial sections */}
            <div className="bg-[#151D30]/60 border border-gray-800 rounded-xl p-4 shadow-xl h-fit space-y-2">
              <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest px-1 mb-3">Project Architecture</h4>
              
              <button
                onClick={() => setActiveTutorialSection('backend')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTutorialSection === 'backend'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-850/20'
                }`}
              >
                <Code2 className="h-4 w-4" />
                1. Python FastAPI Backend
              </button>

              <button
                onClick={() => setActiveTutorialSection('github-api')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTutorialSection === 'github-api'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-850/20'
                }`}
              >
                <Github className="h-4 w-4" />
                2. GitHub Webhooks Setup
              </button>

              <button
                onClick={() => setActiveTutorialSection('cicd')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTutorialSection === 'cicd'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-850/20'
                }`}
              >
                <GitBranch className="h-4 w-4" />
                3. CI/CD Pipeline integration
              </button>

              <button
                onClick={() => setActiveTutorialSection('docker')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTutorialSection === 'docker'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-850/20'
                }`}
              >
                <Layers className="h-4 w-4" />
                4. Docker & PostgreSQL Setup
              </button>

              <button
                onClick={() => setActiveTutorialSection('grafana')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTutorialSection === 'grafana'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-850/20'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                5. Grafana & Slack Alerts
              </button>
            </div>

            {/* Tutorial detail screen */}
            <div className="lg:col-span-3 bg-[#151D30]/60 border border-gray-800 rounded-xl p-6 shadow-xl space-y-6">
              
              {activeTutorialSection === 'backend' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-widest">Step 1</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <Code2 className="h-5 w-5 text-indigo-400" />
                      Python (FastAPI) Backend Service
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    The core API serves as the hub that handles webhooks coming from GitHub or Jenkins. It listens to workflow status updates, commits information, parses log feeds, and logs data inside a persistent PostgreSQL database instance.
                  </p>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wide">
                      <span>Python FastAPI Server (main.py)</span>
                      <span>Production Snippet</span>
                    </div>
                    
                    <pre className="bg-black/90 p-4 border border-gray-900 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto leading-relaxed select-all">
{`from fastapi import FastAPI, HTTPException, Request, Header
from pydantic import BaseModel
import httpx
import os

app = FastAPI(title="Smart CI/CD Monitor API")

SLACK_WEBHOOK = os.getenv("SLACK_WEBHOOK_URL")

class PipelineUpdate(BaseModel):
    repo_name: str
    branch: str
    status: str # "success" | "failed" | "running"
    commit_sha: str
    commit_msg: str
    author: str
    failed_step: str | None = None
    log_summary: str | None = None

@app.post("/api/webhooks/pipeline")
async def receive_pipeline_update(payload: PipelineUpdate):
    # 1. Store pipeline update in PostgreSQL database
    # query = "INSERT INTO builds (repo, branch, status, sha, author) VALUES (...)"
    
    # 2. If status is "failed", execute automated alert dispatch
    if payload.status == "failed":
        await dispatch_slack_alert(payload)
        await dispatch_email_alert(payload)
        
    return {"status": "ok", "message": "Pipeline event logged successfully"}

async def dispatch_slack_alert(payload: PipelineUpdate):
    slack_data = {
        "text": f"🚨 *CI/CD Pipeline Failure: {payload.repo_name}*",
        "attachments": [{
            "title": f"Commit {payload.commit_sha[:7]} by {payload.author}",
            "text": f"Failed Step: *{payload.failed_step}*\nError Log: {payload.log_summary}",
            "color": "#EF4444"
        }]
    }
    async with httpx.AsyncClient() as client:
        await client.post(SLACK_WEBHOOK, json=slack_data)`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTutorialSection === 'github-api' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-widest">Step 2</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <Github className="h-5 w-5 text-indigo-400" />
                      GitHub API & webhook integration
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    Configure webhooks inside your GitHub Repository's settings page to trigger on <strong>Workflow Runs</strong>. GitHub will dispatch a real-time JSON payload containing workflow completion states directly to your FastAPI backend whenever a push occurs.
                  </p>

                  <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-800 space-y-3">
                    <h5 className="text-xs font-bold text-gray-200">How to configure inside GitHub:</h5>
                    <ol className="text-xs text-gray-300 list-decimal pl-5 space-y-2 leading-relaxed">
                      <li>Go to your GitHub Repository &gt; <strong>Settings</strong> &gt; <strong>Webhooks</strong> &gt; <strong>Add webhook</strong>.</li>
                      <li>Set Payload URL to your public FastAPI server route: <code>https://api.yourdomain.com/api/webhooks/github</code>.</li>
                      <li>Set Content Type to <code>application/json</code>.</li>
                      <li>Select <strong>Let me select individual events</strong> and enable: <strong>Workflow runs</strong> and <strong>Pushes</strong>.</li>
                      <li>Click Add webhook. GitHub will secure future dispatches with your provided secret token.</li>
                    </ol>
                  </div>
                </div>
              )}

              {activeTutorialSection === 'cicd' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-widest">Step 3</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <GitBranch className="h-5 w-5 text-indigo-400" />
                      CI/CD workflow Integration (GitHub Actions)
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    Write standard pipeline files to automatically run tests, build Docker assets, push images, and ping your centralized FastAPI dashboard server upon failure or success.
                  </p>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wide">
                      <span>Workflow Blueprint (.github/workflows/main.yml)</span>
                      <span>YAML Spec</span>
                    </div>

                    <pre className="bg-black/90 p-4 border border-gray-900 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto leading-relaxed select-all">
{`name: Smart Build & Deploy

on:
  push:
    branches: [ main ]

jobs:
  validate_and_build:
    runs-on: ubuntu-latest
    steps:
      - name: Git Checkout
        uses: actions/checkout@v3

      - name: Set up Python Environment
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: pip install -r requirements.txt

      - name: Run Test Suites
        run: pytest --cov=app

      - name: Login to DockerHub
        uses: docker/login-action@v2
        with:
          username: \${{ secrets.DOCKERHUB_USERNAME }}
          password: \${{ secrets.DOCKERHUB_TOKEN }}

      - name: Build & Push Docker image
        run: |
          docker build -t ankuryadav1079/auth-service:\${{ github.sha }} .
          docker push ankuryadav1079/auth-service:\${{ github.sha }}

      - name: Notify FastAPI Dashboard Success
        if: success()
        run: |
          curl -X POST "https://api.yourdomain.com/api/webhooks/pipeline" \\
            -H "Content-Type: application/json" \\
            -d '{"repo_name":"auth-service","branch":"main","status":"success","commit_sha":"'\${{ github.sha }}'","commit_msg":"'\${{ github.event.head_commit.message }}'","author":"'\${{ github.actor }}'"}'

      - name: Notify FastAPI Dashboard Failure
        if: failure()
        run: |
          curl -X POST "https://api.yourdomain.com/api/webhooks/pipeline" \\
            -H "Content-Type: application/json" \\
            -d '{"repo_name":"auth-service","branch":"main","status":"failed","commit_sha":"'\${{ github.sha }}'","commit_msg":"'\${{ github.event.head_commit.message }}'","author":"'\${{ github.actor }}'","failed_step":"Validation/Build","log_summary":"Build step failed on runner. Check actions logs."}'`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTutorialSection === 'docker' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-widest">Step 4</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <Layers className="h-5 w-5 text-indigo-400" />
                      Docker Containerization & Postgres database
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    Containerize the monitoring application so it runs portably anywhere, and provision a PostgreSQL database structure to safely record historical deployments, pipeline steps, and DORA lead-time metrics.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wide">PostgreSQL Table Schema (schema.sql)</div>
                      <pre className="bg-black/90 p-4 border border-gray-900 rounded-lg text-[9px] font-mono text-emerald-400 overflow-x-auto leading-relaxed select-all">
{`CREATE TABLE repositories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE,
    owner VARCHAR(100),
    language VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pipeline_runs (
    id SERIAL PRIMARY KEY,
    repo_name VARCHAR(100),
    status VARCHAR(50), -- success, failed, running
    commit_sha VARCHAR(100),
    commit_message TEXT,
    author VARCHAR(100),
    duration_seconds INT,
    failed_step VARCHAR(100),
    log_content TEXT,
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);`}
                      </pre>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wide">Multi-Service Compose (docker-compose.yml)</div>
                      <pre className="bg-black/90 p-4 border border-gray-900 rounded-lg text-[9px] font-mono text-emerald-400 overflow-x-auto leading-relaxed select-all">
{`version: '3.8'

services:
  fastapi-app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres_db:5432/cicd
      - SLACK_WEBHOOK_URL=your_slack_webhook_url
    depends_on:
      - postgres_db

  postgres_db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=cicd
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  pgdata:`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {activeTutorialSection === 'grafana' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold tracking-widest">Step 5</span>
                    <h3 className="text-base font-bold text-gray-100 flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-indigo-400" />
                      Grafana Dashboards & Failed alerts
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    Set up Grafana reading the PostgreSQL database instance. Query the DORA metric statistics, and represent Lead Time, Failure Rate, and Deployment Frequency visually to your team in real time.
                  </p>

                  <div className="bg-[#0F1424] border border-gray-800 p-4 rounded-lg space-y-3 text-xs leading-relaxed">
                    <h5 className="font-bold text-indigo-400">Grafana SQL Query Examples:</h5>
                    
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-gray-400 uppercase">1. Query Success Rate Indicator</span>
                      <pre className="bg-black/80 p-2.5 rounded font-mono text-[9px] text-gray-300">
{`SELECT 
    (COUNT(CASE WHEN status = 'success' THEN 1 END) * 100.0) / COUNT(*) as success_percentage
FROM pipeline_runs 
WHERE started_at >= NOW() - INTERVAL '7 days';`}
                      </pre>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-gray-400 uppercase">2. Query Mean Time To Recovery (MTTR)</span>
                      <pre className="bg-black/80 p-2.5 rounded font-mono text-[9px] text-gray-300">
{`SELECT 
    AVG(EXTRACT(EPOCH FROM (rec.started_at - fail.started_at))/60) as mttr_minutes
FROM pipeline_runs fail
JOIN pipeline_runs rec ON fail.repo_name = rec.repo_name 
  AND rec.started_at > fail.started_at 
  AND rec.status = 'success'
WHERE fail.status = 'failed';`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
