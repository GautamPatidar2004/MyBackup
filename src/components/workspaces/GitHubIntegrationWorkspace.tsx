import React, { useState, useEffect } from 'react';
import { backendApi } from '../../services/backendApi';
import type { GithubRepo } from '../../types';
import type { Session } from '@supabase/supabase-js';

interface GitHubIntegrationProps {
  githubReady?: boolean;
  session?: Session | null;
  onRequestAuth?: () => void;
}

export const GitHubIntegrationWorkspace: React.FC<GitHubIntegrationProps> = ({
  githubReady = false,
  session = null,
  onRequestAuth,
}) => {
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRepos = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await backendApi.github.listRepos();
      setRepos(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load repositories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (githubReady) {
      fetchRepos();
    }
  }, [githubReady]);

  const username = session?.user?.user_metadata?.user_name
    || session?.user?.user_metadata?.preferred_username
    || session?.user?.email?.split('@')[0]
    || '—';

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      <header className="h-16 bg-white dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center px-6 md:px-10 shrink-0 shadow-sm">
        <div className="flex items-center gap-4">
          <h2 className="text-[20px] font-bold text-[#0b1c30] dark:text-white">GitHub Integration</h2>
          {session && (
            <span className="text-[12px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8]">@{username}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {githubReady && (
            <button
              onClick={fetchRepos}
              disabled={loading}
              className="h-8 px-3 bg-[#006b2c] hover:bg-[#00873a] text-white transition-colors rounded-lg text-[12px] font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>sync</span>
              {loading ? 'Loading...' : 'Sync Repositories'}
            </button>
          )}
          {!session && (
            <button
              onClick={onRequestAuth}
              className="h-8 px-3 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[12px] font-semibold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">login</span>
              Connect GitHub
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-6">

          {/* Connection Status Card */}
          <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${session ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800'}`}>
                <span className={`material-symbols-outlined text-2xl ${session ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                  {session ? 'check_circle' : 'link_off'}
                </span>
              </div>
              <div>
                <h3 className="text-[17px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
                  {session ? 'Connected to GitHub' : 'GitHub Not Connected'}
                  <span className={`px-2 py-0.5 font-mono text-[11px] font-bold rounded ${session ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-red-100 text-red-700'}`}>
                    {session ? 'ACTIVE' : 'OFFLINE'}
                  </span>
                </h3>
                <p className="font-mono text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-0.5">
                  {session ? `@${username}` : 'Sign in with GitHub OAuth to access repositories'}
                </p>
              </div>
            </div>

            {session ? (
              <button
                onClick={fetchRepos}
                className="px-4 py-2 border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] font-medium text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942]"
              >
                Re-sync
              </button>
            ) : (
              <button
                onClick={onRequestAuth}
                className="px-4 py-2 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold"
              >
                Connect Account
              </button>
            )}
          </section>

          {/* Repositories Section */}
          <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-[15px] font-bold text-[#0b1c30] dark:text-white">
                Your GitHub Repositories
                {repos.length > 0 && (
                  <span className="ml-2 text-[12px] font-normal text-[#6e7b6c]">({repos.length} found)</span>
                )}
              </h4>
            </div>

            {!session && (
              <div className="py-10 text-center text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8]">
                Connect your GitHub account to see your repositories here.
              </div>
            )}

            {session && !githubReady && (
              <div className="py-10 text-center">
                <span className="material-symbols-outlined text-[36px] text-[#006b2c] animate-spin block mx-auto mb-2">progress_activity</span>
                <p className="text-[13px] text-[#6e7b6c]">Securing GitHub access token...</p>
              </div>
            )}

            {session && githubReady && loading && (
              <div className="py-10 text-center">
                <span className="material-symbols-outlined text-[36px] text-[#006b2c] animate-spin block mx-auto mb-2">progress_activity</span>
                <p className="text-[13px] text-[#6e7b6c]">Fetching repositories from GitHub API...</p>
              </div>
            )}

            {session && githubReady && !loading && error && (
              <div className="py-10 text-center">
                <span className="material-symbols-outlined text-[36px] text-red-500 block mx-auto mb-2">error</span>
                <p className="text-[13px] font-medium text-[#0b1c30] dark:text-white mb-1">
                  {error === 'GITHUB_NOT_CONNECTED' ? 'GitHub token not found on server' : 'Failed to load repositories'}
                </p>
                <p className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8] mb-4">
                  {error === 'GITHUB_NOT_CONNECTED'
                    ? 'Sign out and re-authenticate with GitHub OAuth to refresh the token.'
                    : error}
                </p>
                <div className="flex gap-3 justify-center">
                  <button onClick={fetchRepos} className="px-4 py-2 border border-[#bdcaba] rounded-lg text-[12px] font-medium">Retry</button>
                  <button onClick={onRequestAuth} className="px-4 py-2 bg-[#006b2c] text-white rounded-lg text-[12px] font-semibold">Re-authenticate</button>
                </div>
              </div>
            )}

            {session && githubReady && !loading && !error && repos.length > 0 && (
              <div className="divide-y divide-[#bdcaba]/30 dark:divide-[#2d4563]">
                {repos.map((repo, idx) => (
                  <div key={idx} className="py-3.5 flex items-center justify-between">
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[13.5px] text-[#0b1c30] dark:text-white block truncate">
                        {repo.full_name || repo.name}
                      </span>
                      <span className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8] truncate block">
                        {repo.description || 'No description'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <span className="text-[11px] font-bold text-[#006b2c] dark:text-[#62df7d] bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full">
                        Synced
                      </span>
                      {repo.url && (
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#6e7b6c] hover:text-[#006b2c] transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {session && githubReady && !loading && !error && repos.length === 0 && (
              <div className="py-10 text-center text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8]">
                No repositories found. Make sure the GitHub OAuth token has <code>repo</code> scope.
              </div>
            )}
          </section>
        </div>
      </main>

    </div>
  );
};
