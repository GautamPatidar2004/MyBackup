import React, { useState, useEffect } from 'react';
import { RepoIndexingWorkspace } from './RepoIndexingWorkspace';
import { backendApi } from '../../services/backendApi';

interface RepoSelectProps {
  onSelectRepo?: (repoName: string) => void;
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

export const RepoSelectWorkspace: React.FC<RepoSelectProps> = ({ onSelectRepo }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'recent' | 'org'>('all');
  const [indexingRepo, setIndexingRepo] = useState<string | null>(null);

  const [repos, setRepos] = useState<RepoCardItem[]>([
    {
      name: 'ecommerce-platform',
      lang: 'JavaScript · Node.js',
      branch: 'main',
      files: '1,284 files',
      isOrg: true,
      isRecent: true,
      owner: 'sentryguard-ai',
      githubRepoId: 101
    },
    {
      name: 'devx-backend',
      lang: 'TypeScript · Express',
      branch: 'main',
      files: '842 files',
      isOrg: true,
      isRecent: true,
      owner: 'sentryguard-ai',
      githubRepoId: 102
    },
    {
      name: 'student-management',
      lang: 'Python · Django',
      branch: 'main',
      files: '612 files',
      isOrg: true,
      isRecent: false,
      owner: 'sentryguard-ai',
      githubRepoId: 103
    },
    {
      name: 'portfolio',
      lang: 'React · Tailwind',
      branch: 'master',
      files: '124 files',
      isOrg: false,
      isRecent: true,
      owner: 'octocat',
      githubRepoId: 104
    }
  ]);

  useEffect(() => {
    backendApi.github.listRepos()
      .then((ghRepos) => {
        if (ghRepos && ghRepos.length > 0) {
          const mapped: RepoCardItem[] = ghRepos.map((r) => ({
            name: r.name,
            lang: r.description || 'TypeScript · Fullstack',
            branch: 'main',
            files: 'Repository Synced',
            isOrg: r.owner !== 'user',
            isRecent: true,
            owner: r.owner,
            githubRepoId: r.github_repo_id
          }));
          setRepos(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = repos.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.lang.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterTab === 'recent') return r.isRecent;
    if (filterTab === 'org') return r.isOrg;
    return true;
  });

  if (indexingRepo) {
    return (
      <RepoIndexingWorkspace
        repoName={indexingRepo}
        onComplete={() => {
          if (onSelectRepo) onSelectRepo(indexingRepo);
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
              Choose a project to launch your AI Engineering Copilot and AST indexer.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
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
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mt-6 border-b border-[#bdcaba]/30 dark:border-[#2d4563] pb-2">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              filterTab === 'all'
                ? 'bg-[#006b2c] text-white'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
            }`}
          >
            All Repositories ({repos.length})
          </button>
          <button
            onClick={() => setFilterTab('recent')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              filterTab === 'recent'
                ? 'bg-[#006b2c] text-white'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
            }`}
          >
            Recently Active
          </button>
          <button
            onClick={() => setFilterTab('org')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              filterTab === 'org'
                ? 'bg-[#006b2c] text-white'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
            }`}
          >
            Organization Repos
          </button>
        </div>
      </div>

      {/* Grid of Repository Cards */}
      <div className="max-w-5xl w-full mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((repo) => (
            <div
              key={repo.name}
              onClick={() => setIndexingRepo(repo.name)}
              className="group bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 hover:border-[#006b2c] dark:hover:border-[#62df7d] hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[20px]">
                      folder_open
                    </span>
                    <h3 className="font-bold text-base text-[#0b1c30] dark:text-white group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors truncate">
                      {repo.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#eff4ff] dark:bg-[#152942] text-[#006b2c] dark:text-[#62df7d] font-semibold">
                    {repo.branch}
                  </span>
                </div>

                <p className="text-xs text-[#6e7b6c] dark:text-[#b0c2d8] mb-4 line-clamp-1">
                  {repo.lang}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#bdcaba]/30 dark:border-[#2d4563] text-xs text-[#6e7b6c] dark:text-[#b0c2d8]">
                <span>{repo.files}</span>
                <span className="flex items-center gap-1 text-[#006b2c] dark:text-[#62df7d] font-semibold group-hover:translate-x-1 transition-transform">
                  Open Workspace
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
