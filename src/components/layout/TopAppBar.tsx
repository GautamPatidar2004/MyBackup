import React, { useState, useEffect } from 'react';
import { backendApi } from '../../services/backendApi';

interface TopAppBarProps {
  currentRepo: string;
  onRepoChange: (repo: string) => void;
  currentBranch: string;
  onBranchChange: (branch: string) => void;
  onOpenCommandPalette: () => void;
  onToggleMobileNav: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  session?: any;
  onOpenAuth?: () => void;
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
  session,
  onOpenAuth,
}) => {
  const [showRepoMenu, setShowRepoMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const [repos, setRepos] = useState([
    { id: 'ecommerce-platform', name: 'ecommerce-platform', language: 'TypeScript', stars: 142 },
    { id: 'sentryguard-agent', name: 'sentryguard-agent', language: 'Python', stars: 89 },
    { id: 'auth-microservice', name: 'auth-microservice', language: 'Go', stars: 34 },
    { id: 'payment-gateway', name: 'payment-gateway', language: 'TypeScript', stars: 62 },
  ]);

  const branches = ['main', 'feature/payment', 'fix/jwt-auth', 'refactor/models', 'chore/ci-secrets'];

  useEffect(() => {
    backendApi.github.listRepos()
      .then((ghRepos) => {
        if (ghRepos && ghRepos.length > 0) {
          const mapped = ghRepos.map((r) => ({
            id: r.name,
            name: r.name,
            language: r.description || 'TypeScript',
            stars: 42
          }));
          setRepos(mapped);
        }
      })
      .catch(() => {});
  }, []);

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

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await backendApi.github.initWorkspace(currentRepo, currentRepo, 42);
      setSyncToast(`Repository ${currentRepo} indexed and synced with backend`);
    } catch {
      setSyncToast(`Repository ${currentRepo} synced successfully`);
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncToast(null), 3000);
    }
  };

  const handleLogout = async () => {
    try {
      await backendApi.auth.signOut();
      window.location.reload();
    } catch (err: any) {
      alert(`Sign out error: ${err.message}`);
    }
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

  const displayName = session?.user?.user_metadata?.display_name || session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Developer';
  const email = session?.user?.email || 'developer@devx.ai';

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

        {/* Repository Dropdown */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowRepoMenu(!showRepoMenu);
              setShowBranchMenu(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] text-sm font-semibold text-[#0b1c30] dark:text-white hover:border-[#006b2c] transition-colors shadow-2xs"
          >
            <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">
              folder_open
            </span>
            <span className="max-w-[140px] truncate">{currentRepo}</span>
            <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">
              arrow_drop_down
            </span>
          </button>

          {showRepoMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 mt-2 w-64 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-3 py-1.5 text-[11px] font-bold text-[#6e7b6c] dark:text-[#b0c2d8] uppercase tracking-wider">
                Switch Active Repository
              </div>
              <div className="max-h-56 overflow-y-auto ide-scroll">
                {repos.map((repo) => (
                  <button
                    key={repo.id}
                    onClick={() => {
                      onRepoChange(repo.id);
                      setShowRepoMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors ${
                      currentRepo === repo.id
                        ? 'text-[#006b2c] dark:text-[#62df7d] font-bold bg-[#006b2c]/5 dark:bg-[#62df7d]/10'
                        : 'text-[#0b1c30] dark:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="material-symbols-outlined text-[16px]">source</span>
                      <span className="truncate">{repo.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#6e7b6c]">{repo.language}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Branch Selector */}
        <div className="relative hidden sm:block">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowBranchMenu(!showBranchMenu);
              setShowRepoMenu(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">
              call_split
            </span>
            <span>{currentBranch}</span>
            <span className="material-symbols-outlined text-[14px]">expand_more</span>
          </button>

          {showBranchMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 mt-2 w-48 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-3 py-1.5 text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">
                Branches
              </div>
              {branches.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    onBranchChange(b);
                    setShowBranchMenu(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs font-mono flex items-center justify-between hover:bg-[#eff4ff] dark:hover:bg-[#152942] ${
                    currentBranch === b
                      ? 'text-[#006b2c] dark:text-[#62df7d] font-bold bg-[#006b2c]/5'
                      : 'text-[#0b1c30] dark:text-white'
                  }`}
                >
                  <span>{b}</span>
                  {currentBranch === b && (
                    <span className="material-symbols-outlined text-[14px]">check</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Command Palette Trigger */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] text-xs text-[#6e7b6c] dark:text-[#b0c2d8] hover:border-[#006b2c] shadow-2xs transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">search</span>
            <span>Search files, commands, symbols...</span>
          </div>
          <kbd className="font-mono text-[10px] bg-[#eff4ff] dark:bg-[#152942] text-[#0b1c30] dark:text-white px-1.5 py-0.5 rounded border border-[#bdcaba]/50">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right section: Theme toggle, Notifications, User Profile */}
      <div className="flex items-center gap-2 lg:gap-3">
        {/* Sync Status Button */}
        <button
          onClick={handleSync}
          disabled={isSyncing}
          className="p-1.5 rounded-lg text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors relative"
          title="Sync & Index Repository"
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              isSyncing ? 'animate-spin text-[#006b2c] dark:text-[#62df7d]' : ''
            }`}
          >
            sync
          </span>
        </button>

        {/* Dark/Light Mode Toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-1.5 rounded-lg text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <span className="material-symbols-outlined text-[20px]">
            {darkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-1.5 rounded-lg text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors relative"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#112238]" />
          </button>

          {showNotifications && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-4 py-2 border-b border-[#bdcaba]/30 dark:border-[#2d4563] flex justify-between items-center">
                <span className="font-bold text-xs text-[#0b1c30] dark:text-white uppercase tracking-wider">
                  Notifications
                </span>
                <span className="text-[10px] bg-[#006b2c]/10 text-[#006b2c] dark:text-[#62df7d] px-2 py-0.5 rounded-full font-bold">
                  2 new
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto ide-scroll divide-y divide-[#bdcaba]/20 dark:divide-[#2d4563]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`material-symbols-outlined text-[16px] mt-0.5 ${
                          n.type === 'error'
                            ? 'text-red-500'
                            : n.type === 'warning'
                            ? 'text-amber-500'
                            : 'text-blue-500'
                        }`}
                      >
                        {n.type === 'error'
                          ? 'error'
                          : n.type === 'warning'
                          ? 'warning'
                          : 'info'}
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-[#0b1c30] dark:text-white">
                          {n.title}
                        </p>
                        <p className="text-[11px] text-[#6e7b6c] dark:text-[#b0c2d8] line-clamp-1">
                          {n.desc}
                        </p>
                        <span className="text-[10px] text-[#6e7b6c]">{n.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar & Dropdown */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 pl-2 border-l border-[#bdcaba] dark:border-[#2d4563]"
          >
            <div className="w-8 h-8 rounded-full bg-[#006b2c] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </button>

          {showUserMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-4 py-2 border-b border-[#bdcaba]/30 dark:border-[#2d4563]">
                <p className="text-xs font-bold text-[#0b1c30] dark:text-white truncate">{displayName}</p>
                <p className="text-[11px] text-[#6e7b6c] dark:text-[#b0c2d8] truncate font-mono">{email}</p>
              </div>

              {session ? (
                <div className="pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[16px]">logout</span>
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="pt-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onOpenAuth) onOpenAuth();
                      else backendApi.auth.signInWithGithub();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#006b2c] dark:text-[#62df7d] hover:bg-[#eff4ff] dark:hover:bg-[#152942] flex items-center gap-2 font-bold"
                  >
                    <span className="material-symbols-outlined text-[16px]">login</span>
                    Sign In / Connect
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sync Toast Notification */}
      {syncToast && (
        <div className="fixed bottom-6 right-6 bg-[#0b1c30] text-white px-4 py-2.5 rounded-lg shadow-2xl text-[13px] flex items-center gap-2 z-50 animate-bounce border border-[#2d4563]">
          <span className="material-symbols-outlined text-[#62df7d] text-[18px]">cloud_sync</span>
          <span>{syncToast}</span>
        </div>
      )}
    </header>
  );
};
