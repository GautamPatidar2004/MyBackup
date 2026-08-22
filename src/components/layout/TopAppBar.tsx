import React, { useState, useEffect } from 'react';

interface TopAppBarProps {
  currentRepo: string;
  onRepoChange: (repo: string) => void;
  currentBranch: string;
  onBranchChange: (branch: string) => void;
  onOpenCommandPalette: () => void;
  onToggleMobileNav: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentRepo,
  onRepoChange,
  currentBranch,
  onBranchChange,
  onOpenCommandPalette,
  onToggleMobileNav,
  darkMode,
  onToggleDarkMode,
}) => {
  const [showRepoMenu, setShowRepoMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const repos = [
    { id: 'ecommerce-platform', name: 'ecommerce-platform', language: 'TypeScript', stars: 142 },
    { id: 'sentryguard-agent', name: 'sentryguard-agent', language: 'Python', stars: 89 },
    { id: 'auth-microservice', name: 'auth-microservice', language: 'Go', stars: 34 },
    { id: 'payment-gateway', name: 'payment-gateway', language: 'TypeScript', stars: 62 },
  ];

  const branches = ['main', 'feature/payment', 'fix/jwt-auth', 'refactor/models', 'chore/ci-secrets'];

  const notifications = [
    {
      id: 1,
      title: 'CI/CD Pipeline Failed',
      desc: 'Integration Tests failed on branch main (Missing DATABASE_URL)',
      time: '2m ago',
      unread: true,
      type: 'error',
    },
    {
      id: 2,
      title: 'AI Code Review Ready',
      desc: 'Found 1 critical issue in UserService.js (Line 42)',
      time: '15m ago',
      unread: true,
      type: 'warning',
    },
    {
      id: 3,
      title: 'New PR #42 Opened',
      desc: '@jdoe created Add payment integration',
      time: '2h ago',
      unread: false,
      type: 'info',
    },
  ];

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncToast('Repository indexed and synced with origin/main');
      setTimeout(() => setSyncToast(null), 3000);
    }, 1200);
  };

  // Close menus on click outside
  useEffect(() => {
    const handleClick = () => {
      setShowRepoMenu(false);
      setShowBranchMenu(false);
      setShowNotifications(false);
      setShowUserMenu(false);
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <header className="h-14 bg-[#f8f9ff] dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center px-4 lg:px-6 sticky top-0 z-30 shrink-0 shadow-sm">
      {/* Left section: Mobile button + Repo & Branch selectors */}
      <div className="flex items-center gap-3 lg:gap-5">
        {/* Mobile menu trigger */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleMobileNav();
          }}
          className="p-1.5 rounded-lg text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] lg:hidden"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        {/* Repository selector dropdown */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => {
              setShowRepoMenu(!showRepoMenu);
              setShowBranchMenu(false);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">folder_open</span>
            <span className="font-bold text-[14px] text-[#0b1c30] dark:text-[#f8f9ff] tracking-tight">{currentRepo}</span>
            <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">expand_more</span>
          </button>

          {showRepoMenu && (
            <div className="absolute left-0 top-full mt-1.5 w-64 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
                Switch Repository
              </div>
              {repos.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    onRepoChange(r.name);
                    setShowRepoMenu(false);
                  }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between text-[13px] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] transition-colors ${
                    currentRepo === r.name ? 'text-[#006b2c] dark:text-[#62df7d] font-semibold bg-[#006b2c]/5' : 'text-[#0b1c30] dark:text-[#f8f9ff]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">folder</span>
                    <span>{r.name}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eff4ff] dark:bg-[#152942] text-[#3e4a3d] dark:text-[#b0c2d8]">
                    {r.language}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-4 w-px bg-[#bdcaba] dark:bg-[#2d4563]"></div>

        {/* Branch Selector */}
        <div className="relative hidden sm:block" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => {
              setShowBranchMenu(!showBranchMenu);
              setShowRepoMenu(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">call_split</span>
            <span>Branch: <strong className="font-semibold text-[#0b1c30] dark:text-[#f8f9ff]">{currentBranch}</strong></span>
            <span className="material-symbols-outlined text-[14px] text-[#6e7b6c]">expand_more</span>
          </button>

          {showBranchMenu && (
            <div className="absolute left-0 top-full mt-1.5 w-48 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg shadow-xl py-1.5 z-50">
              <div className="px-3 py-1.5 text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
                Select Branch
              </div>
              {branches.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    onBranchChange(b);
                    setShowBranchMenu(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-[13px] flex items-center gap-2 hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] ${
                    currentBranch === b ? 'text-[#006b2c] dark:text-[#62df7d] font-semibold' : 'text-[#0b1c30] dark:text-[#f8f9ff]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">call_split</span>
                  <span>{b}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Index Status */}
        <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 bg-[#006b2c]/10 dark:bg-[#62df7d]/15 text-[#006b2c] dark:text-[#62df7d] text-[11px] font-medium rounded-full border border-[#006b2c]/20">
          <span className="w-2 h-2 rounded-full bg-[#006b2c] dark:bg-[#62df7d] animate-pulse"></span>
          <span>Indexed (1,284 files)</span>
        </div>
      </div>

      {/* Center Search / Command Palette shortcut */}
      <div className="hidden md:flex items-center max-w-sm flex-1 mx-6">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1.5 bg-[#eff4ff] dark:bg-[#152942] border border-[#bdcaba]/60 dark:border-[#2d4563] rounded-md text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] hover:border-[#006b2c] dark:hover:border-[#62df7d] transition-all shadow-inner group"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[17px] group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors">
              search
            </span>
            <span>Search files, PRs, actions...</span>
          </div>
          <kbd className="text-[10px] font-mono bg-white dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] px-1.5 py-0.5 rounded shadow-sm">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Action buttons */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Open in GitHub */}
        <a
          href={`https://github.com/ecommerce-platform/${currentRepo}`}
          target="_blank"
          rel="noreferrer"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] rounded text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-[15px]">open_in_new</span>
          <span>Open in GitHub</span>
        </a>

        {/* Sync Button */}
        <button
          onClick={handleSync}
          title="Sync with Remote Git"
          className={`w-8 h-8 rounded-full flex items-center justify-center text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] hover:text-[#006b2c] transition-colors ${
            isSyncing ? 'animate-spin text-[#006b2c]' : ''
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">sync</span>
        </button>

        {/* Dark/Light mode toggle */}
        <button
          onClick={onToggleDarkMode}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] hover:text-[#006b2c] transition-colors"
        >
          <span className="material-symbols-outlined text-[19px]">
            {darkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Notifications */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] relative"
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#ba1a1a] rounded-full ring-2 ring-white dark:ring-[#112238]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
                <span className="text-[13px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-[#006b2c]">notifications</span>
                  Notifications
                </span>
                <span className="text-[11px] text-[#006b2c] dark:text-[#62df7d] font-medium cursor-pointer hover:underline">
                  Mark all as read
                </span>
              </div>
              <div className="divide-y divide-[#bdcaba]/30 dark:divide-[#2d4563] max-h-72 overflow-y-auto ide-scroll">
                {notifications.map((n) => (
                  <div key={n.id} className="py-2.5 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[12.5px] font-semibold ${n.type === 'error' ? 'text-red-600 dark:text-red-400' : n.type === 'warning' ? 'text-amber-600 dark:text-amber-400' : 'text-[#0b1c30] dark:text-white'}`}>
                        {n.title}
                      </span>
                      <span className="text-[10px] text-[#6e7b6c] shrink-0">{n.time}</span>
                    </div>
                    <p className="text-[11.5px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-0.5">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <img
            onClick={() => setShowUserMenu(!showUserMenu)}
            alt="User Avatar"
            className="w-8 h-8 rounded-full border border-[#bdcaba] dark:border-[#2d4563] object-cover cursor-pointer hover:ring-2 hover:ring-[#006b2c] transition-all"
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
          />

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in">
              <div className="px-3 py-2 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
                <div className="text-[13px] font-bold text-[#0b1c30] dark:text-white">Alex Morgan</div>
                <div className="text-[11px] text-[#6e7b6c] dark:text-[#b0c2d8]">alex.morgan@devx.ai</div>
              </div>
              <button className="w-full px-3 py-2 text-left text-[12.5px] text-[#0b1c30] dark:text-[#f8f9ff] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">person</span> Profile
              </button>
              <button className="w-full px-3 py-2 text-left text-[12.5px] text-[#0b1c30] dark:text-[#f8f9ff] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">key</span> API Tokens
              </button>
              <button className="w-full px-3 py-2 text-left text-[12.5px] text-[#0b1c30] dark:text-[#f8f9ff] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">menu_book</span> Documentation
              </button>
              <div className="my-1 border-t border-[#bdcaba]/40 dark:border-[#2d4563]"></div>
              <button className="w-full px-3 py-2 text-left text-[12.5px] text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">logout</span> Log out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sync Toast */}
      {syncToast && (
        <div className="fixed bottom-6 right-6 bg-[#0b1c30] text-white px-4 py-2.5 rounded-lg shadow-2xl text-[13px] flex items-center gap-2 z-50 animate-bounce">
          <span className="material-symbols-outlined text-[#62df7d] text-[18px]">check_circle</span>
          <span>{syncToast}</span>
        </div>
      )}
    </header>
  );
};
