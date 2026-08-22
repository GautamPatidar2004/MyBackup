import React, { useState, useEffect } from 'react';
import { RepoIndexingWorkspace } from './RepoIndexingWorkspace';
import { backendApi } from '../../services/backendApi';
import type { Session } from '@supabase/supabase-js';

interface RepoSelectProps {
  onSelectRepo?: (repoName: string, repoOwner?: string) => void;
  onRequestAuth?: () => void;
  githubReady?: boolean;
  session?: Session | null;
}

interface RepoCardItem {
  name: string;
  lang: string;
  branch: string;
  files: string;
  isOrg: boolean;
  isRecent: boolean;
  owner?: string;
  githubRepoId?: number;
}

export const RepoSelectWorkspace: React.FC<RepoSelectProps> = ({
  onSelectRepo,
  onRequestAuth,
  githubReady = false,
  session = null,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'recent' | 'org'>('all');
  const [indexingRepo, setIndexingRepo] = useState<string | null>(null);
  const [repos, setRepos] = useState<RepoCardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchDone, setFetchDone] = useState(false);

  const fetchRepos = async () => {
    setLoading(true);
    setError(null);
    try {
      const ghRepos = await backendApi.github.listRepos();
      if (ghRepos && ghRepos.length > 0) {
        const mapped: RepoCardItem[] = ghRepos.map((r) => ({
          name: r.name,
          lang: r.description || 'TypeScript · Fullstack',
          branch: 'main',
          files: r.url || '',
          isOrg: !!r.owner && r.owner !== session?.user?.user_metadata?.user_name,
          isRecent: true,
          owner: r.owner,
          githubRepoId: r.github_repo_id
        }));
        setRepos(mapped);
      } else {
        setRepos([]);
        setError('No repositories found on your GitHub account.');
      }
    } catch (err: any) {
      if (err.message === 'GITHUB_NOT_CONNECTED' || err.message?.includes('GITHUB_NOT_CONNECTED')) {
        setError('GITHUB_NOT_CONNECTED');
      } else {
        setError(err.message || 'Failed to load repositories from GitHub.');
      }
    } finally {
      setLoading(false);
      setFetchDone(true);
    }
  };

  // Fetch repositories only once githubReady is true (token stored)
  useEffect(() => {
    if (githubReady && !fetchDone) {
      fetchRepos();
    }
  }, [githubReady, fetchDone]);

  const filtered = repos.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.lang || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterTab === 'recent') return r.isRecent;
    if (filterTab === 'org') return r.isOrg;
    return true;
  });

  if (indexingRepo) {
    // indexingRepo may be "owner/name" or just "name"
    const [parsedOwner, parsedName] = indexingRepo.includes('/')
      ? indexingRepo.split('/', 2)
      : [undefined, indexingRepo];
    return (
      <RepoIndexingWorkspace
        repoName={parsedName}
        onComplete={() => {
          if (onSelectRepo) onSelectRepo(parsedName, parsedOwner);
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      {/* Header */}
      <div className="max-w-5xl w-full mx-auto px-6 pt-10 pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] dark:text-white">
              Select a Repository
            </h1>
            <p className="text-sm text-[#3e4a3d] dark:text-[#b0c2d8] mt-1">
              {session
                ? `Logged in as @${session.user?.user_metadata?.user_name || session.user?.email}. Choose a project to open the AI Copilot.`
                : 'Connect your GitHub account to load your repositories.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh */}
            {session && (
              <button
                onClick={() => { setFetchDone(false); }}
                disabled={loading}
                className="h-9 px-3 border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[12px] font-medium text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] flex items-center gap-1.5"
              >
                <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>sync</span>
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            )}

            {/* Search */}
            {session && repos.length > 0 && (
              <div className="relative w-full md:w-72">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7b6c] text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search repositories..."
                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-sm text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c] transition-colors"
                />
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs — only when repos are loaded */}
        {repos.length > 0 && (
          <div className="flex gap-2 mt-6 border-b border-[#bdcaba]/30 dark:border-[#2d4563] pb-2">
            {(['all', 'recent', 'org'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  filterTab === tab
                    ? 'bg-[#006b2c] text-white'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                {tab === 'all' ? `All (${repos.length})` : tab === 'recent' ? 'Recently Active' : 'Organization'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="max-w-5xl w-full mx-auto px-6 pb-12">

        {/* Not logged in */}
        {!session && (
          <div className="flex flex-col items-center justify-center py-20 gap-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#eff4ff] dark:bg-[#152942] flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px] text-[#006b2c] dark:text-[#62df7d]">lock</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0b1c30] dark:text-white">Connect GitHub to Continue</h2>
              <p className="text-sm text-[#6e7b6c] dark:text-[#b0c2d8] mt-1 max-w-sm">
                Sign in with your GitHub account to load your repositories and start AI-powered code reviews.
              </p>
            </div>
            <button
              onClick={onRequestAuth}
              className="px-6 py-2.5 bg-[#006b2c] hover:bg-[#00873a] text-white font-semibold rounded-lg text-[13px] flex items-center gap-2 shadow-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              Connect GitHub Account
            </button>
          </div>
        )}

        {/* Logged in but token not stored yet (waiting for githubReady) */}
        {session && !githubReady && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <span className="material-symbols-outlined text-[40px] text-[#006b2c] animate-spin">progress_activity</span>
            <p className="text-sm text-[#6e7b6c] dark:text-[#b0c2d8]">Securing GitHub access token...</p>
          </div>
        )}

        {/* Loading repos */}
        {session && githubReady && loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <span className="material-symbols-outlined text-[40px] text-[#006b2c] animate-spin">progress_activity</span>
            <p className="text-sm text-[#6e7b6c] dark:text-[#b0c2d8]">Fetching your GitHub repositories...</p>
          </div>
        )}

        {/* Error state */}
        {session && githubReady && !loading && error && (
          <div className="flex flex-col items-center justify-center py-20 gap-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px] text-red-500">error</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0b1c30] dark:text-white">
                {error === 'GITHUB_NOT_CONNECTED' ? 'GitHub Token Not Found' : 'Failed to Load Repositories'}
              </h2>
              <p className="text-sm text-[#6e7b6c] dark:text-[#b0c2d8] mt-1 max-w-sm mx-auto">
                {error === 'GITHUB_NOT_CONNECTED'
                  ? 'Your GitHub token was not stored on the server. Please sign out and sign in again with GitHub OAuth.'
                  : error}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setFetchDone(false); setError(null); }}
                className="px-5 py-2 border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-sm font-medium text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942]"
              >
                Retry
              </button>
              <button
                onClick={onRequestAuth}
                className="px-5 py-2 bg-[#006b2c] hover:bg-[#00873a] text-white font-semibold rounded-lg text-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">login</span>
                Re-authenticate GitHub
              </button>
            </div>
          </div>
        )}

        {/* Repository Cards Grid */}
        {session && githubReady && !loading && !error && repos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(filtered.length > 0 ? filtered : repos).map((repo) => (
              <div
                key={repo.name}
                onClick={() => setIndexingRepo(`${repo.owner}/${repo.name}`)}
                className="group bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 hover:border-[#006b2c] dark:hover:border-[#62df7d] hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[20px] shrink-0">
                        folder_open
                      </span>
                      <h3 className="font-bold text-base text-[#0b1c30] dark:text-white group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors truncate">
                        {repo.name}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#eff4ff] dark:bg-[#152942] text-[#006b2c] dark:text-[#62df7d] font-semibold shrink-0">
                      {repo.branch}
                    </span>
                  </div>

                  <p className="text-xs text-[#6e7b6c] dark:text-[#b0c2d8] mb-1 truncate">
                    {repo.owner ? `@${repo.owner} · ` : ''}{repo.lang}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#bdcaba]/30 dark:border-[#2d4563] text-xs text-[#6e7b6c] dark:text-[#b0c2d8] mt-3">
                  <span className="font-mono text-[10px] truncate max-w-[60%]">{repo.files}</span>
                  <span className="flex items-center gap-1 text-[#006b2c] dark:text-[#62df7d] font-semibold group-hover:translate-x-1 transition-transform">
                    Open
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No repos returned but fetch succeeded */}
        {session && githubReady && !loading && !error && repos.length === 0 && fetchDone && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <span className="material-symbols-outlined text-[40px] text-[#6e7b6c]">folder_off</span>
            <p className="text-sm font-medium text-[#0b1c30] dark:text-white">No repositories found</p>
            <p className="text-xs text-[#6e7b6c] dark:text-[#b0c2d8]">
              Your GitHub account has no accessible repositories, or the token scope is missing <code>repo</code>.
            </p>
            <button
              onClick={() => { setFetchDone(false); }}
              className="px-5 py-2 border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-sm font-medium text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942]"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
