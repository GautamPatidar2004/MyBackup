import React, { useState } from 'react';
import { RepoIndexingWorkspace } from './RepoIndexingWorkspace';

interface RepoSelectProps {
  onSelectRepo?: (repoName: string) => void;
}

export const RepoSelectWorkspace: React.FC<RepoSelectProps> = ({ onSelectRepo }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'recent' | 'org'>('all');
  const [indexingRepo, setIndexingRepo] = useState<string | null>(null);

  const repos = [
    {
      name: 'ecommerce-platform',
      lang: 'JavaScript · Node.js',
      branch: 'main',
      files: '1,284 files',
      isOrg: true,
      isRecent: true,
    },
    {
      name: 'devx-backend',
      lang: 'TypeScript · Express',
      branch: 'main',
      files: '842 files',
      isOrg: true,
      isRecent: true,
    },
    {
      name: 'student-management',
      lang: 'Python · Django',
      branch: 'main',
      files: '612 files',
      isOrg: true,
      isRecent: false,
    },
    {
      name: 'portfolio',
      lang: 'React · Tailwind',
      branch: 'master',
      files: '124 files',
      isOrg: false,
      isRecent: true,
    },
    {
      name: 'mobile-app',
      lang: 'React Native · Expo',
      branch: 'main',
      files: '945 files',
      isOrg: false,
      isRecent: false,
    },
  ];

  const filtered = repos.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.lang.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterTab === 'recent') return r.isRecent;
    if (filterTab === 'org') return r.isOrg;
    return true;
  });

  const handleOpenRepo = (name: string) => {
    setIndexingRepo(name);
  };

  if (indexingRepo) {
    return (
      <RepoIndexingWorkspace
        repoName={indexingRepo}
        onCancel={() => setIndexingRepo(null)}
        onComplete={() => {
          setIndexingRepo(null);
          if (onSelectRepo) onSelectRepo(indexingRepo);
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#eff4ff]/50 dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      {/* Top Header Bar */}
      <header className="bg-white dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex flex-wrap justify-between items-center px-6 md:px-10 h-16 sticky top-0 z-10 shrink-0 gap-4 shadow-sm">
        <div className="flex items-center gap-6 flex-1 min-w-[280px]">
          <h2 className="text-[20px] font-bold text-[#006b2c] dark:text-[#62df7d]">Select Repository</h2>
          <div className="flex-1 max-w-md relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7b6c] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your repositories..."
              className="w-full h-9 pl-9 pr-12 bg-[#eff4ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] text-[#0b1c30] dark:text-white placeholder:text-[#6e7b6c] focus:outline-none focus:border-[#006b2c]"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 border border-[#bdcaba]/60 dark:border-[#2d4563] rounded px-1.5 py-0.5 bg-white dark:bg-[#152942] text-[#6e7b6c] text-[10px] font-mono">
              <span>⌘</span>
              <span>K</span>
            </div>
          </div>
        </div>

        {/* Filter Navigation */}
        <nav className="flex items-center gap-6">
          {(['all', 'recent', 'org'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`pb-1 text-[13.5px] font-semibold capitalize transition-all ${
                filterTab === tab
                  ? 'text-[#006b2c] dark:text-[#62df7d] border-b-2 border-[#006b2c] dark:border-[#62df7d]'
                  : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30] dark:hover:text-white'
              }`}
            >
              {tab === 'org' ? 'Organization' : tab}
            </button>
          ))}
        </nav>
      </header>

      {/* Repository Grid Canvas */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((repo) => (
            <div
              key={repo.name}
              className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 hover:border-[#006b2c] dark:hover:border-[#62df7d] transition-all flex flex-col gap-4 shadow-sm group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[24px]">
                    folder
                  </span>
                  <h3 className="font-bold text-[15.5px] text-[#0b1c30] dark:text-white font-mono truncate group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors">
                    {repo.name}
                  </h3>
                </div>
              </div>

              <div className="text-[#6e7b6c] dark:text-[#b0c2d8] text-[12.5px]">{repo.lang}</div>

              <div className="flex items-center gap-4 mt-auto pt-3 border-t border-[#bdcaba]/40 dark:border-[#2d4563] text-[12px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8]">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">alt_route</span>
                  <span>{repo.branch}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">draft</span>
                  <span>{repo.files}</span>
                </div>
              </div>

              <button
                onClick={() => handleOpenRepo(repo.name)}
                className="mt-1 w-full h-9 rounded-lg bg-[#eff4ff] dark:bg-[#152942] border border-[#bdcaba]/60 dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[13px] font-semibold hover:bg-[#006b2c] hover:text-white dark:hover:bg-[#006b2c] transition-all flex items-center justify-center gap-1.5"
              >
                <span>Open Repository</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
