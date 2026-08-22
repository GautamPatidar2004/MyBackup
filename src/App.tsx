import { useState, useEffect } from 'react';
import {
  Shield,
  LayoutDashboard,
  FolderGit2,
  FileCheck,
  Settings as SettingsIcon,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  ExternalLink,
  Plus,
  Search,
  Database,
  Code,
  LogOut,
  User as UserIcon,
  GitPullRequest,
  RefreshCw,
  ArrowLeft,
  Eye
} from 'lucide-react';
import { supabase, isSupabaseConfigured, configuredUrl } from './supabase/client';
import type { Session } from '@supabase/supabase-js';
import type { Repository, Review, Settings as SettingsType } from './types';
import Auth from './components/Auth';
import AIChat from './components/AIChat';

interface GithubRepo {
  github_repo_id: number;
  name: string;
  owner: string;
  full_name: string;
  description: string;
  url: string;
}

interface GithubPR {
  github_pr_id: number;
  number: number;
  title: string;
  state: string;
  author: string;
  source_branch: string;
  target_branch: string;
  head_sha: string;
}

interface NormalizedDiffFile {
  filePath: string;
  status: string;
  additions: number;
  deletions: number;
  patch: string;
  changedLineInfo: {
    added: number[];
    deleted: number[];
  };
}

interface DiffMetadata {
  headSha: string;
  state: string;
  filesChanged: number;
  additions: number;
  deletions: number;
}

interface DBRepository extends Repository {
  dbId?: string;
}


export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'repositories' | 'reviews' | 'settings'>('dashboard');
  const [repositories, setRepositories] = useState<DBRepository[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [dbPrCount, setDbPrCount] = useState<number>(0);

  // GitHub States
  const [githubRepos, setGithubRepos] = useState<GithubRepo[]>([]);
  const [githubReposLoading, setGithubReposLoading] = useState(false);
  const [githubReposError, setGithubReposError] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  // Selected Active Repo for PR view
  const [selectedDbRepo, setSelectedDbRepo] = useState<DBRepository | null>(null);
  const [githubPrs, setGithubPrs] = useState<GithubPR[]>([]);
  const [githubPrsLoading, setGithubPrsLoading] = useState(false);
  const [githubPrsError, setGithubPrsError] = useState<string | null>(null);

  // Selected PR Diff view
  const [viewingPr, setViewingPr] = useState<GithubPR | null>(null);
  const [prDiffFiles, setPrDiffFiles] = useState<NormalizedDiffFile[]>([]);
  const [prDiffMetadata, setPrDiffMetadata] = useState<DiffMetadata | null>(null);
  const [prDiffLoading, setPrDiffLoading] = useState(false);
  const [prDiffError, setPrDiffError] = useState<string | null>(null);
  const [prActiveTab, setPrActiveTab] = useState<'diff' | 'chat'>('diff');

  // Settings State
  const [settings, setSettings] = useState<SettingsType>({
    githubToken: '',
    aiProvider: 'gemini',
    customPrompt: 'Focus heavily on security vulnerabilities, OWASP Top 10, and code structure best practices.',
    autoReview: true
  });


  // AI Router Test States
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);

  // GitHub publishing states
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishResult, setPublishResult] = useState<string | null>(null);

  const handlePublishReview = async (reviewId: string) => {
    setPublishLoading(true);
    setPublishResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('review-code', {
        method: 'POST',
        body: {
          action: 'publish',
          reviewId: reviewId
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to publish review');

      setPublishResult(`Successfully published ${data.publishedCount} comments to GitHub!`);
      alert(`Published successfully!`);
    } catch (err: any) {
      setPublishResult(`Publishing failed: ${err.message}`);
      alert(`Publishing failed: ${err.message}`);
    } finally {
      setPublishLoading(false);
    }
  };

  const handleTestAiRouter = async (mode: string) => {
    setTestLoading(true);
    setTestResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('ai-router', {
        method: 'POST',
        body: {
          prompt: 'Test AI fallback routing capabilities',
          schema: ['score', 'summary'],
          testMode: mode
        }
      });

      if (error) throw error;
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setTestLoading(false);
    }
  };

  // Handle Supabase Auth state listener
  useEffect(() => {
    const storeGitHubToken = async (providerToken: string) => {
      try {
        await supabase.functions.invoke('github-integration', {
          method: 'POST',
          body: {
            action: 'store-token',
            providerToken
          }
        });
      } catch (err) {
        console.error('Failed to store GitHub token server-side:', err);
      }
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
      if (session?.provider_token) {
        await storeGitHubToken(session.provider_token);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setAuthLoading(false);
      if (session?.provider_token) {
        await storeGitHubToken(session.provider_token);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch repositories from Supabase DB or fallback to mocks
  const fetchDatabaseRepos = async () => {
    if (!session) return;

    if (isSupabaseConfigured) {
      try {
        const { data: repos, error: reposErr } = await supabase
          .from('repositories')
          .select('*');

        if (reposErr) throw reposErr;

        if (repos) {
          setRepositories(
            repos.map((r: any) => ({
              id: r.id,
              dbId: r.id,
              name: r.name,
              owner: r.owner,
              description: r.full_name,
              status: 'active',
              lastReviewAt: r.updated_at.substring(0, 16).replace('T', ' '),
              url: `https://github.com/${r.owner}/${r.name}`
            }))
          );
        }
      } catch (err) {
        console.warn('Could not load data from Supabase DB:', err);
      }
    } else {
      if (repositories.length === 0) {
        setRepositories([
          {
            id: 'mock-1',
            name: 'sentryguard-agent',
            owner: 'sentryguard-ai',
            description: 'sentryguard-ai/sentryguard-agent',
            status: 'active',
            lastReviewAt: '2026-08-22 18:30',
            url: 'https://github.com/sentryguard-ai/sentryguard-agent'
          }
        ]);
      }
    }
  };

  // Fetch reviews from Supabase DB
  const fetchDatabaseReviews = async () => {
    if (!session) return;

    if (isSupabaseConfigured) {
      try {
        const { data: dbReviews, error: reviewsErr } = await supabase
          .from('reviews')
          .select(`
            id,
            status,
            risk_level,
            summary,
            created_at,
            pull_requests (
              id,
              number,
              title,
              repositories (
                id,
                name
              )
            ),
            review_comments (
              id,
              path,
              line,
              severity,
              category,
              message,
              suggested_fix
            )
          `)
          .order('created_at', { ascending: false });

        if (reviewsErr) throw reviewsErr;

        if (dbReviews) {
          const mappedReviews: Review[] = dbReviews.map((r: any) => {
            const pr = r.pull_requests;
            const repo = pr?.repositories;
            const comments = r.review_comments || [];
            
            let score = 100;
            if (r.risk_level === 'HIGH') score = 55;
            else if (r.risk_level === 'MEDIUM') score = 80;
            else if (r.risk_level === 'LOW') score = 95;

            return {
              id: r.id,
              repositoryId: repo?.id || 'unknown',
              repositoryName: repo?.name || 'unknown',
              branch: 'main',
              status: r.status as any,
              score: score,
              issuesCount: comments.length,
              createdAt: r.created_at.substring(0, 16).replace('T', ' '),
              issues: comments.map((c: any) => ({
                id: c.id,
                reviewId: r.id,
                filePath: c.path,
                line: c.line,
                severity: c.severity.toLowerCase() as any,
                category: c.category,
                message: c.message,
                suggestion: c.suggested_fix
              }))
            };
          });

          setReviews(mappedReviews);
        }
      } catch (err) {
        console.warn('Could not load reviews from Supabase DB:', err);
      }
    }
  };

  // Fetch PR count from Supabase DB
  const fetchDatabasePRCount = async () => {
    if (!session || !isSupabaseConfigured) return;
    try {
      const { count, error } = await supabase
        .from('pull_requests')
        .select('*', { count: 'exact', head: true });
      if (!error && count !== null) {
        setDbPrCount(count);
      }
    } catch (err) {
      console.warn('Could not load PR count from Supabase DB:', err);
    }
  };

  useEffect(() => {
    fetchDatabaseRepos();
    fetchDatabaseReviews();
    fetchDatabasePRCount();
  }, [session]);

  const handleConnectGitHub = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin,
          scopes: 'repo read:user'
        }
      });
      if (error) throw error;
    } catch (err: any) {
      alert(`OAuth connection failed: ${err.message}`);
    }
  };

  const fetchGitHubRepositories = async () => {
    setGithubReposLoading(true);
    setGithubReposError(null);
    try {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'list-repos' }
      });

      if (error) throw error;
      if (data.error) {
        if (data.code === 'GITHUB_NOT_CONNECTED') {
          setGithubReposError('GITHUB_NOT_CONNECTED');
        } else {
          throw new Error(data.error);
        }
      } else {
        setGithubRepos(data.data || []);
      }
    } catch (err: any) {
      setGithubReposError(err.message || 'Failed to retrieve GitHub repositories.');
    } finally {
      setGithubReposLoading(false);
    }
  };

  useEffect(() => {
    if (showImportModal && session) {
      fetchGitHubRepositories();
    }
  }, [showImportModal]);

  const fetchPullRequests = async (owner: string, name: string) => {
    setGithubPrsLoading(true);
    setGithubPrsError(null);
    try {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'list-prs', owner, repo: name }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setGithubPrs(data.data || []);
    } catch (err: any) {
      setGithubPrsError(err.message || 'Failed to retrieve pull requests.');
    } finally {
      setGithubPrsLoading(false);
    }
  };

  const handleImportRepo = async (repo: GithubRepo) => {
    if (isSupabaseConfigured && session) {
      try {
        const { error } = await supabase
          .from('repositories')
          .insert({
            user_id: session.user.id,
            github_repo_id: repo.github_repo_id,
            owner: repo.owner,
            name: repo.name,
            full_name: repo.full_name
          });

        if (error) {
          if (error.code === '23505') {
            alert('Repository is already imported!');
          } else {
            throw error;
          }
        } else {
          fetchDatabaseRepos();
          setShowImportModal(false);
        }
      } catch (err: any) {
        alert(`Failed to save repository: ${err.message}`);
      }
    } else {
      const mockDbRepo: DBRepository = {
        id: `mock-${repo.github_repo_id}`,
        name: repo.name,
        owner: repo.owner,
        description: repo.full_name,
        status: 'active',
        url: repo.url
      };
      setRepositories([mockDbRepo, ...repositories]);
      setShowImportModal(false);
    }
  };

  const handleSelectDbRepo = (repo: DBRepository) => {
    setSelectedDbRepo(repo);
    setViewingPr(null);
    fetchPullRequests(repo.owner, repo.name);
  };

  // Fetch Diff and show extraction details
  const handleSelectPR = async (pr: GithubPR) => {
    if (!selectedDbRepo) return;
    
    setViewingPr(pr);
    setPrActiveTab('diff');
    setPrDiffLoading(true);
    setPrDiffError(null);
    setPrDiffFiles([]);
    setPrDiffMetadata(null);

    try {
      const { data, error } = await supabase.functions.invoke('pull-request-diff', {
        method: 'POST',
        body: {
          owner: selectedDbRepo.owner,
          repo: selectedDbRepo.name,
          pullNumber: pr.number,
          repositoryId: selectedDbRepo.dbId
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setPrDiffFiles(data.data || []);
      setPrDiffMetadata(data.metadata || null);
    } catch (err: any) {
      setPrDiffError(err.message || 'Failed to extract PR diff.');
    } finally {
      setPrDiffLoading(false);
    }
  };

  // Confirm diff extraction and record to database review flow
  const [reviewLoading, setReviewLoading] = useState(false);

  // Trigger AI review via Edge Function and database persistence
  const handleConfirmReview = async () => {
    if (!selectedDbRepo || !viewingPr) return;

    const pr = viewingPr;
    setReviewLoading(true);

    if (isSupabaseConfigured && session && selectedDbRepo.dbId) {
      try {
        // 1. Sync / insert pull request in DB
        const { data: prData, error: prError } = await supabase
          .from('pull_requests')
          .upsert({
            repository_id: selectedDbRepo.dbId,
            github_pr_id: pr.github_pr_id,
            number: pr.number,
            title: pr.title,
            state: pr.state,
            head_sha: prDiffMetadata?.headSha || pr.head_sha
          }, { onConflict: 'repository_id,number' })
          .select()
          .single();

        if (prError || !prData) throw prError || new Error("Failed to sync pull request record.");

        // Map AI Provider to Test Mode mapping
        let testModeParam: string | undefined = undefined;
        if (settings.aiProvider === 'openai') {
          testModeParam = 'gemini-fail-groq';
        } else if (settings.aiProvider === 'anthropic') {
          testModeParam = 'gemini-groq-fail-ollama';
        }

        // 2. Invoke the review-code Edge Function
        const { data: reviewResult, error: reviewError } = await supabase.functions.invoke('review-code', {
          method: 'POST',
          body: {
            prDiff: prDiffFiles,
            pullRequestId: prData.id,
            testMode: testModeParam
          }
        });

        if (reviewError) throw reviewError;
        if (!reviewResult.success) throw new Error(reviewResult.error || 'AI review failed.');

        const reviewData = reviewResult.data;
        const score = reviewData.riskLevel === 'LOW' ? 95 : (reviewData.riskLevel === 'MEDIUM' ? 80 : 55);

        const newReview: Review = {
          id: reviewData.reviewId,
          repositoryId: selectedDbRepo.id,
          repositoryName: selectedDbRepo.name,
          branch: pr.source_branch,
          status: 'completed',
          score: score,
          issuesCount: reviewData.issuesCount,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          issues: (reviewData.issues || []).map((iss: any) => ({
            id: `iss-${Date.now()}-${Math.random()}`,
            reviewId: reviewData.reviewId,
            filePath: iss.path,
            line: iss.line,
            severity: iss.severity.toLowerCase(),
            category: iss.category,
            message: iss.message,
            suggestion: iss.suggested_fix
          }))
        };

        setReviews([newReview, ...reviews]);
        setSelectedReview(newReview);
        setActiveTab('reviews');
        setViewingPr(null);
        setSelectedDbRepo(null);
      } catch (err: any) {
        alert(`Review failed: ${err.message}`);
      } finally {
        setReviewLoading(false);
      }
    } else {
      // Mock review trigger for sandbox mode
      setTimeout(() => {
        const reviewId = `rev-${Date.now()}`;
        const newReview: Review = {
          id: reviewId,
          repositoryId: selectedDbRepo.id,
          repositoryName: selectedDbRepo.name,
          branch: pr.source_branch,
          status: 'completed',
          score: 85,
          issuesCount: 2,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          issues: [
            {
              id: 'iss-mock-1',
              reviewId: reviewId,
              filePath: prDiffFiles[0]?.filePath || 'src/controllers/authController.ts',
              line: prDiffFiles[0]?.changedLineInfo?.added[0] || 12,
              severity: 'error',
              category: 'SECURITY',
              message: 'Vulnerability simulation: Check User Input params.',
              suggestion: 'Apply query parameterization checks.'
            }
          ]
        };
        setReviews([newReview, ...reviews]);
        setSelectedReview(newReview);
        setActiveTab('reviews');
        setViewingPr(null);
        setSelectedDbRepo(null);
        setReviewLoading(false);
      }, 1500);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="bg-indigo-600 text-white p-3 rounded-2xl animate-bounce">
            <Shield className="h-8 w-8" />
          </div>
          <span className="text-sm font-semibold text-slate-500">Loading SentryGuard AI...</span>
        </div>
      </div>
    );
  }

  // Not Authenticated
  if (!session) {
    return <Auth />;
  }

  const githubUser = session?.user?.identities?.find((id: any) => id.provider === 'github');
  const isGithubConnected = !!githubUser;
  const githubUsername = session?.user?.user_metadata?.preferred_username || session?.user?.user_metadata?.user_name;


  const userDisplayName = session.user.user_metadata?.display_name || session.user.email || 'Developer';

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between">
        <div>
          {/* Brand Logo */}
          <div className="p-6 flex items-center gap-3 border-b border-slate-100">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-100">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">SentryGuard AI</h1>
              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Security Engine</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => { setActiveTab('dashboard'); setSelectedDbRepo(null); setViewingPr(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              Dashboard
            </button>
            <button
              onClick={() => { setActiveTab('repositories'); setSelectedDbRepo(null); setViewingPr(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'repositories'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FolderGit2 className="h-5 w-5" />
              Repositories
            </button>
            <button
              onClick={() => { setActiveTab('reviews'); setSelectedDbRepo(null); setViewingPr(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'reviews'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileCheck className="h-5 w-5" />
              Reviews
            </button>
            <button
              onClick={() => { setActiveTab('settings'); setSelectedDbRepo(null); setViewingPr(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'settings'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <SettingsIcon className="h-5 w-5" />
              Settings
            </button>
          </nav>
        </div>

        {/* User profile & Integration Status Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 truncate">
              <div className="bg-slate-200 text-slate-600 p-1.5 rounded-full shrink-0">
                <UserIcon className="h-4 w-4" />
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-800 truncate">{userDisplayName}</p>
                <p className="text-[10px] text-slate-500 truncate">{session.user.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
            <Database className={`h-4 w-4 ${isSupabaseConfigured ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div>
              <p className="text-[10px] font-semibold text-slate-700">Supabase DB</p>
              <p className="text-[9px] text-slate-500 truncate max-w-[150px]">
                {isSupabaseConfigured ? 'Connected' : 'Placeholder Config'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
            <FolderGit2 className={`h-4 w-4 ${isGithubConnected ? 'text-emerald-500' : 'text-slate-450'}`} />
            <div>
              <p className="text-[10px] font-semibold text-slate-700">GitHub</p>
              <p className="text-[9px] text-slate-500 truncate max-w-[150px]">
                {isGithubConnected ? `@${githubUsername || 'Connected'}` : 'Not Connected'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8">
          <h2 className="text-xl font-bold text-slate-900 capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Service Status: Active
            </span>
          </div>
        </header>

        {/* Content Screens */}
        <div className="p-8 max-w-7xl w-full mx-auto space-y-6">

          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div className="truncate pr-2">
                    <p className="text-sm font-medium text-slate-500 truncate">GitHub Account</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 truncate">
                      {isGithubConnected ? `@${githubUsername || 'Connected'}` : 'Not Connected'}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${isGithubConnected ? 'bg-emerald-50 text-emerald-650' : 'bg-slate-100 text-slate-500'}`}>
                    <FolderGit2 className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Connected Repos</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{repositories.length}</p>
                  </div>
                  <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Pull Requests</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{dbPrCount}</p>
                  </div>
                  <div className="bg-rose-50 text-rose-600 p-3 rounded-lg">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div className="truncate pr-2">
                    <p className="text-sm font-medium text-slate-500 truncate">Reviews / Issues</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 truncate">
                      {reviews.length} / {reviews.reduce((sum, r) => sum + (r.issuesCount || 0), 0)}
                    </p>
                  </div>
                  <div className="bg-purple-50 text-purple-600 p-3 rounded-lg">
                    <FileCheck className="h-6 w-6" />
                  </div>
                </div>
              </div>

              {/* Action and Recent Activity Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Repos Quick List */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-1 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Trigger Review</h3>
                  <p className="text-xs text-slate-500">Select an imported repository to scan open Pull Requests.</p>
                  <div className="space-y-2">
                    {repositories.map((repo) => (
                      <div
                        key={repo.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors"
                      >
                        <div className="truncate pr-2">
                          <p className="text-sm font-medium text-slate-800 truncate">{repo.name}</p>
                          <p className="text-[10px] text-slate-400">Owner: {repo.owner}</p>
                        </div>
                        <button
                          onClick={() => { setActiveTab('repositories'); handleSelectDbRepo(repo); }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded flex items-center gap-1 shadow-sm transition-colors"
                        >
                          View PRs
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Reviews */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Recent Security Reviews</h3>
                    <button
                      onClick={() => setActiveTab('reviews')}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs text-slate-400 font-bold uppercase">
                          <th className="pb-3">Repository</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3">Issues</th>
                          <th className="pb-3">Score</th>
                          <th className="pb-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {reviews.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                              No security reviews run yet.
                            </td>
                          </tr>
                        ) : (
                          reviews.slice(0, 5).map((rev) => (
                            <tr key={rev.id} className="hover:bg-slate-50/50">
                              <td className="py-3 font-medium text-slate-900">
                                <span className="block font-semibold">{rev.repositoryName}</span>
                                <span className="text-[10px] text-slate-500">{rev.branch}</span>
                              </td>
                              <td className="py-3">
                                {rev.status === 'completed' && (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                    Completed
                                  </span>
                                )}
                              </td>
                              <td className="py-3 font-medium">
                                {rev.issuesCount && rev.issuesCount > 0 ? (
                                  <span className="text-rose-600 font-semibold">{rev.issuesCount} found</span>
                                ) : (
                                  <span className="text-slate-500">None</span>
                                )}
                              </td>
                              <td className="py-3 font-bold text-emerald-600">{rev.score}/100</td>
                              <td className="py-3 text-xs text-slate-500">{rev.createdAt}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REPOSITORIES */}
          {activeTab === 'repositories' && (
            <div className="space-y-6">
              {/* If viewing a selected PR diff details */}
              {viewingPr && selectedDbRepo ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setViewingPr(null)}
                        className="p-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-slate-600"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          PR #{viewingPr.number}
                        </h3>
                        <p className="text-xs text-slate-500">{viewingPr.title}</p>
                      </div>
                    </div>

                    {prActiveTab === 'diff' && (
                      <button
                        onClick={handleConfirmReview}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-4 py-2.5 rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                        disabled={prDiffLoading || reviewLoading}
                      >
                        {reviewLoading ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Analyzing Diff...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Confirm and Start Review
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-slate-200">
                    <button
                      onClick={() => setPrActiveTab('diff')}
                      className={`px-4 py-3 font-semibold text-sm transition-colors ${
                        prActiveTab === 'diff' ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Diff Findings
                    </button>
                    <button
                      onClick={() => setPrActiveTab('chat')}
                      className={`px-4 py-3 font-semibold text-sm transition-colors ${
                        prActiveTab === 'chat' ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      AI Chat
                    </button>
                  </div>

                  {prActiveTab === 'chat' && (
                    <AIChat
                      prNumber={viewingPr.number}
                      prTitle={viewingPr.title}
                      diffContext={prDiffFiles.map(f => `${f.filePath} (+${f.additions}, -${f.deletions})`).join('\n')}
                      repoOwner={selectedDbRepo.owner}
                      repoName={selectedDbRepo.name}
                    />
                  )}

                  {prActiveTab === 'diff' && (
                    <>
                      {prDiffLoading ? (
                        <div className="bg-white p-12 border border-slate-200 rounded-xl text-center space-y-3">
                          <RefreshCw className="h-10 w-10 animate-spin mx-auto text-indigo-600" />
                          <p className="text-sm font-bold text-slate-700">Extracting PR Diff...</p>
                          <p className="text-xs text-slate-500">Querying patch files and parsing lines server-side.</p>
                        </div>
                      ) : prDiffError ? (
                        <div className="bg-white p-12 border border-slate-200 rounded-xl text-center">
                          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-3" />
                          <p className="text-base font-bold text-rose-700">Diff Extraction Failed</p>
                          <p className="text-xs text-slate-500 mt-1">{prDiffError}</p>
                          <button
                            onClick={() => handleSelectPR(viewingPr)}
                            className="mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg"
                          >
                            Retry Fetch
                          </button>
                        </div>
                      ) : (
                    <div className="space-y-6">
                      {/* Diff Metadata Bar */}
                      {prDiffMetadata && (
                        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Head Commit SHA</span>
                            <span className="text-xs font-mono text-slate-700 block truncate max-w-[150px] mx-auto mt-0.5">{prDiffMetadata.headSha}</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Files Changed</span>
                            <span className="text-sm font-bold text-slate-800 mt-0.5 block">{prDiffMetadata.filesChanged}</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Lines Added</span>
                            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded mt-1 inline-block">+{prDiffMetadata.additions}</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Lines Deleted</span>
                            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded mt-1 inline-block">-{prDiffMetadata.deletions}</span>
                          </div>
                        </div>
                      )}

                      {/* Changed Files List */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-700">File Hunks</h4>
                        {prDiffFiles.map((file, idx) => (
                          <div key={idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                            <div className="p-4 bg-slate-50/70 border-b border-slate-150 flex items-center justify-between">
                              <div className="truncate">
                                <span className="font-semibold text-sm text-slate-800 font-mono block truncate">{file.filePath}</span>
                                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase mt-1 inline-block">{file.status}</span>
                              </div>
                              <div className="text-xs text-slate-500 font-mono flex items-center gap-3">
                                <span className="text-emerald-600">+{file.additions}</span>
                                <span className="text-rose-600">-{file.deletions}</span>
                              </div>
                            </div>
                            
                            {/* Monospace patch output */}
                            {file.patch ? (
                              <pre className="p-4 bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed rounded-b-xl whitespace-pre-wrap select-all">
                                {file.patch}
                              </pre>
                            ) : (
                              <div className="p-6 text-center text-xs text-slate-400 italic">
                                No patch content (empty file or binary change).
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  </>
                  )}
                </div>
              ) : selectedDbRepo ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedDbRepo(null)}
                      className="p-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-slate-600"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {selectedDbRepo.owner} / {selectedDbRepo.name}
                      </h3>
                      <p className="text-xs text-slate-500">Inspect open Pull Requests to trigger security analysis.</p>
                    </div>
                  </div>

                  {/* Pull Request Listing */}
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <GitPullRequest className="h-4 w-4 text-indigo-600" />
                        Open Pull Requests
                      </span>
                      <button
                        onClick={() => fetchPullRequests(selectedDbRepo.owner, selectedDbRepo.name)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                        disabled={githubPrsLoading}
                      >
                        <RefreshCw className={`h-3 w-3 ${githubPrsLoading ? 'animate-spin' : ''}`} />
                        Refresh
                      </button>
                    </div>

                    {githubPrsLoading ? (
                      <div className="py-12 text-center text-slate-500 space-y-2">
                        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
                        <p className="text-xs font-semibold">Fetching pull requests from GitHub...</p>
                      </div>
                    ) : githubPrsError ? (
                      <div className="p-8 text-center text-slate-500">
                        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
                        <p className="text-sm font-bold text-rose-700">Failed to load Pull Requests</p>
                        <p className="text-xs text-slate-500 mt-1">{githubPrsError}</p>
                      </div>
                    ) : githubPrs.length === 0 ? (
                      <div className="py-16 text-center text-slate-500">
                        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                        <p className="font-semibold text-sm">No open Pull Requests found</p>
                        <p className="text-xs text-slate-400 mt-1">This repository is up to date.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {githubPrs.map((pr) => (
                          <div
                            key={pr.github_pr_id}
                            className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
                          >
                            <div className="space-y-1 pr-4">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-900 text-sm">
                                  #{pr.number} {pr.title}
                                </span>
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                                  {pr.state}
                                </span>
                              </div>
                              <div className="flex items-center gap-x-4 gap-y-1 flex-wrap text-xs text-slate-500">
                                <span>Author: <b>{pr.author}</b></span>
                                <span>Branch: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">{pr.source_branch}</code> → <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">{pr.target_branch}</code></span>
                              </div>
                              <p className="text-[10px] text-slate-400 font-mono">Commit SHA: {pr.head_sha}</p>
                            </div>
                            <button
                              onClick={() => { handleSelectPR(pr); }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
                            >
                              Inspect Diff
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Repo list header actions */}
                  <div className="flex items-center justify-between">
                    <div className="relative w-72">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search repositories..."
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <button
                      onClick={() => setShowImportModal(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Import GitHub Repo
                    </button>
                  </div>

                  {/* Monitored Repos List */}
                  {repositories.length === 0 ? (
                    <div className="bg-white p-12 border border-slate-200 rounded-xl text-center space-y-3 shadow-xs">
                      <FolderGit2 className="h-10 w-10 mx-auto text-slate-400" />
                      <p className="text-sm font-bold text-slate-700">No Monitored Repositories</p>
                      <p className="text-xs text-slate-500">Import a GitHub repository to trigger security scans and code reviews.</p>
                      <button
                        onClick={() => setShowImportModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors mt-2"
                      >
                        Import Repo Now
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {repositories.map((repo) => (
                        <div
                          key={repo.id}
                          onClick={() => handleSelectDbRepo(repo)}
                          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-48 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer group"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full text-indigo-700 bg-indigo-50">
                                Imported
                              </span>
                              {repo.url && (
                                <a
                                  href={repo.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-slate-400 hover:text-slate-600"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              )}
                            </div>
                            <h4 className="font-bold text-slate-900 text-base mb-1 truncate group-hover:text-indigo-600 transition-colors">
                              {repo.name}
                            </h4>
                            <p className="text-xs text-slate-500 line-clamp-2">{repo.owner}</p>
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4 text-[10px] text-slate-400">
                            <span>{repo.lastReviewAt ? `Scan: ${repo.lastReviewAt}` : 'Click to inspect PRs'}</span>
                            <span className="text-indigo-600 font-semibold group-hover:underline">View PRs →</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* GitHub Repo Import Modal */}
              {showImportModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full flex flex-col max-h-[600px]">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg">Import Repository</h4>
                        <p className="text-xs text-slate-500">Choose from your accessible GitHub accounts.</p>
                      </div>
                      <button
                        onClick={() => setShowImportModal(false)}
                        className="text-slate-400 hover:text-slate-600 font-bold text-sm"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="p-6 overflow-y-auto flex-1">
                      {githubReposLoading ? (
                        <div className="py-12 text-center text-slate-500 space-y-2">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
                          <p className="text-xs font-semibold">Fetching user repositories...</p>
                        </div>
                      ) : githubReposError === 'GITHUB_NOT_CONNECTED' ? (
                        <div className="py-8 text-center space-y-4">
                          <FolderGit2 className="h-12 w-12 mx-auto text-slate-400" />
                          <div>
                            <p className="text-sm font-bold text-slate-800">GitHub Identity Required</p>
                            <p className="text-xs text-slate-500 mt-1">Connect your account to access your repositories.</p>
                          </div>
                          <button
                            onClick={handleConnectGitHub}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 mx-auto transition-colors"
                          >
                            <FolderGit2 className="h-4 w-4" />
                            Connect GitHub
                          </button>
                        </div>
                      ) : githubReposError ? (
                        <div className="py-8 text-center text-slate-500">
                          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
                          <p className="text-xs font-semibold text-rose-700">Failed to load repositories</p>
                          <p className="text-[10px] text-slate-400 mt-1">{githubReposError}</p>
                        </div>
                      ) : githubRepos.length === 0 ? (
                        <p className="text-center text-slate-500 text-sm py-8">No repositories found.</p>
                      ) : (
                        <div className="space-y-2">
                          {githubRepos.map((repo) => (
                            <div
                              key={repo.github_repo_id}
                              className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100/70 border border-slate-100 rounded-lg transition-colors"
                            >
                              <div className="truncate pr-4">
                                <p className="text-sm font-bold text-slate-800 truncate">{repo.name}</p>
                                <p className="text-xs text-slate-500 truncate">{repo.full_name}</p>
                              </div>
                              <button
                                onClick={() => handleImportRepo(repo)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors shrink-0"
                              >
                                Import
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Review History List */}
              <div className="lg:col-span-1 space-y-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
                <h3 className="text-base font-bold text-slate-900">History</h3>
                <div className="space-y-3 divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      onClick={() => { if (rev.status === 'completed') { setSelectedReview(rev); setPublishResult(null); } }}
                      className={`pt-3 first:pt-0 cursor-pointer group`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-800 group-hover:text-indigo-600 transition-colors truncate max-w-[120px]">
                          {rev.repositoryName}
                        </span>
                        {rev.status === 'completed' && rev.score && (
                          <span
                            className={`text-xs font-bold ${
                              rev.score >= 90 ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                          >
                            {rev.score}/100
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                        <span>Branch: {rev.branch}</span>
                        <span>{rev.createdAt}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            rev.status === 'completed'
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-rose-700 bg-rose-50'
                          }`}
                        >
                          {rev.status}
                        </span>
                        {rev.status === 'completed' && (
                          <span className="text-[10px] text-rose-500 font-semibold">
                            {rev.issuesCount} issues
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Review Findings */}
              <div className="lg:col-span-2 space-y-6">
                {selectedReview ? (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Review Findings: {selectedReview.repositoryName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          ID: {selectedReview.id} | Scan date: {selectedReview.createdAt}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-slate-500">Security Score</p>
                        <p className="text-3xl font-extrabold text-emerald-600">{selectedReview.score}/100</p>
                      </div>
                    </div>

                    {/* GitHub publishing actions */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-700">Sync with GitHub PR</p>
                        <p className="text-[10px] text-slate-500">
                          Post inline security suggestions directly to the active pull request.
                        </p>
                      </div>
                      <button
                        onClick={() => handlePublishReview(selectedReview.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
                        disabled={publishLoading}
                      >
                        {publishLoading ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            Publishing...
                          </>
                        ) : (
                          <>
                            <FolderGit2 className="h-3.5 w-3.5" />
                            Publish Review
                          </>
                        )}
                      </button>
                    </div>

                    {publishResult && (
                      <div className={`p-3 rounded-lg border text-xs font-medium ${
                        publishResult.includes('failed') ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}>
                        {publishResult}
                      </div>
                    )}

                    {selectedReview.issues && selectedReview.issues.length > 0 ? (
                      <div className="space-y-4">
                        <h4 className="font-bold text-sm text-slate-700">Vulnerabilities & Suggestions</h4>
                        {selectedReview.issues.map((issue) => (
                          <div
                            key={issue.id}
                            className={`p-4 rounded-lg border ${
                              issue.severity === 'error'
                                ? 'bg-rose-50/50 border-rose-200'
                                : issue.severity === 'warning'
                                ? 'bg-amber-50/50 border-amber-200'
                                : 'bg-blue-50/50 border-blue-200'
                            } space-y-2`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {issue.severity === 'error' && (
                                  <AlertCircle className="h-4 w-4 text-rose-600" />
                                )}
                                {issue.severity === 'warning' && (
                                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                                )}
                                {issue.severity === 'info' && <Info className="h-4 w-4 text-blue-600" />}
                                <span
                                  className={`text-xs font-bold uppercase tracking-wider ${
                                    issue.severity === 'error'
                                      ? 'text-rose-700'
                                      : issue.severity === 'warning'
                                      ? 'text-amber-700'
                                      : 'text-blue-700'
                                  }`}
                                >
                                  {issue.category} • {issue.severity}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {issue.filePath}:{issue.line}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-slate-800">{issue.message}</p>
                            {issue.suggestion && (
                              <div className="mt-3 p-3 bg-white rounded border border-slate-100 space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Recommendation:
                                </span>
                                <p className="text-xs font-mono text-indigo-700 leading-relaxed">
                                  {issue.suggestion}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-slate-500">
                        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                        <p className="font-semibold text-sm">Perfect Score! No issues identified.</p>
                        <p className="text-xs text-slate-400 mt-1">This repository adheres to standard security guidelines.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white p-12 rounded-xl border border-slate-200 border-dashed text-center text-slate-500 h-96 flex flex-col justify-center items-center">
                    <Code className="h-12 w-12 text-slate-300 mb-3" />
                    <p className="font-semibold text-sm">Select a completed review</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Choose one from the scan history list on the left to display vulnerabilities.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-8 max-w-3xl">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">SentryGuard Engine Configuration</h3>
                <p className="text-xs text-slate-500 mt-0.5">Manage your repository secrets and AI credentials.</p>
              </div>

              {/* GitHub OAuth Status */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FolderGit2 className="h-4 w-4 text-slate-900" />
                  GitHub Integration
                </h4>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-700">GitHub OAuth Connection</p>
                    <p className="text-xs text-slate-500">
                      Enable full repository imports and PR selection.
                    </p>
                  </div>
                  <button
                    onClick={handleConnectGitHub}
                    className="bg-slate-900 hover:bg-slate-850 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <FolderGit2 className="h-4 w-4" />
                    Connect Account
                  </button>
                </div>
              </div>

              {/* AI Config */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  AI Agent Configuration
                </h4>
                <div className="grid grid-cols-2 gap-6 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">AI Review Provider</label>
                    <select
                      value={settings.aiProvider}
                      onChange={(e) =>
                        setSettings({ ...settings, aiProvider: e.target.value as any })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded text-sm bg-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="gemini">Gemini 3.5 Flash</option>
                      <option value="openai">GPT-4o (OpenAI)</option>
                      <option value="anthropic">Claude 3.5 Sonnet</option>
                    </select>
                  </div>

                  <div className="flex items-center mt-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.autoReview}
                        onChange={(e) => setSettings({ ...settings, autoReview: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs font-semibold text-slate-700">Auto-review on commit</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Custom Review Prompt</label>
                  <textarea
                    value={settings.customPrompt}
                    onChange={(e) => setSettings({ ...settings, customPrompt: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded text-sm focus:outline-none focus:border-indigo-500 h-24 resize-none"
                  />
                </div>
              </div>

              {/* AI Router Fallback Tester */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-indigo-600" />
                  AI Router Fallback Tester
                </h4>
                <p className="text-xs text-slate-500">Test the prioritization and fallback logic (Gemini → Groq → Ollama → Error).</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleTestAiRouter('gemini-success')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                    disabled={testLoading}
                  >
                    Test Gemini Success
                  </button>
                  <button
                    onClick={() => handleTestAiRouter('gemini-fail-groq')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                    disabled={testLoading}
                  >
                    Test Gemini Fail → Groq
                  </button>
                  <button
                    onClick={() => handleTestAiRouter('gemini-groq-fail-ollama')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                    disabled={testLoading}
                  >
                    Test Gemini+Groq Fail → Ollama
                  </button>
                  <button
                    onClick={() => handleTestAiRouter('all-fail')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                    disabled={testLoading}
                  >
                    Test All Fail → Error
                  </button>
                </div>

                {testLoading && (
                  <p className="text-xs text-slate-500 animate-pulse">Running router test query...</p>
                )}

                {testResult && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-mono max-h-48 overflow-y-auto">
                    <span className="font-bold text-slate-500 block mb-1">Response JSON:</span>
                    <pre>{JSON.stringify(testResult, null, 2)}</pre>
                  </div>
                )}
              </div>

              {/* Supabase status display */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Supabase Credentials
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-50 p-3 rounded border border-slate-100">
                    <span className="font-semibold text-slate-500 block mb-1">VITE_SUPABASE_URL</span>
                    <code className="text-[11px] block truncate">{configuredUrl}</code>
                  </div>
                  <div className="bg-slate-50 p-3 rounded border border-slate-100">
                    <span className="font-semibold text-slate-500 block mb-1">Supabase Client Status</span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold mt-1 ${
                        isSupabaseConfigured ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      ></span>
                      {isSupabaseConfigured ? 'Configured' : 'Using Local/Placeholder Creds'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
