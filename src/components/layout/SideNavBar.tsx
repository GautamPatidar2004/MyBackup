import React from 'react';

export type WorkspaceTab =
  | 'dashboard'
  | 'ai-chat'
  | 'repo-select'
  | 'github-integration'
  | 'boilerplate'
  | 'code-review'
  | 'pr-review'
  | 'issue-explainer'
  | 'ai-fixes'
  | 'test-generator'
  | 'docs-generator'
  | 'cicd'
  | 'deployments'
  | 'settings';

interface SideNavBarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  criticalCount?: number;
  openPRCount?: number;
  pipelineStatus?: 'success' | 'failed' | 'running';
}

export const SideNavBar: React.FC<SideNavBarProps> = ({
  activeTab,
  onTabChange,
  isMobileOpen = false,
  onCloseMobile,
  criticalCount = 1,
  openPRCount = 2,
  pipelineStatus = 'failed',
}) => {
  const navItems = [
    { id: 'dashboard' as WorkspaceTab, label: 'Developer IDE', icon: 'code', badge: null },
    { id: 'ai-chat' as WorkspaceTab, label: 'AI Repository Copilot', icon: 'psychology', badge: 'Ollama', badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    { id: 'repo-select' as WorkspaceTab, label: 'Repositories', icon: 'folder', badge: '5' },
    { id: 'boilerplate' as WorkspaceTab, label: 'Boilerplate', icon: 'rocket_launch', badge: 'AI' },
    { id: 'code-review' as WorkspaceTab, label: 'Code Review', icon: 'rate_review', badge: criticalCount > 0 ? `${criticalCount} alert` : null, badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    { id: 'pr-review' as WorkspaceTab, label: 'PR Review', icon: 'checklist_rtl', badge: `#${openPRCount}`, badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    { id: 'issue-explainer' as WorkspaceTab, label: 'Issue Explainer', icon: 'lightbulb', badge: null },
    { id: 'ai-fixes' as WorkspaceTab, label: 'AI Fixes', icon: 'magic_button', badge: '1 ready', badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
    { id: 'test-generator' as WorkspaceTab, label: 'Test Generator', icon: 'terminal', badge: 'Jest' },
    { id: 'docs-generator' as WorkspaceTab, label: 'Docs Generator', icon: 'description', badge: null },
    { id: 'github-integration' as WorkspaceTab, label: 'GitHub Sync', icon: 'sync', badge: 'Active' },
    { id: 'cicd' as WorkspaceTab, label: 'CI/CD', icon: 'sync_alt', badge: pipelineStatus === 'failed' ? 'Failed' : 'Passing', badgeColor: pipelineStatus === 'failed' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' : 'bg-green-100 text-green-700' },
    { id: 'deployments' as WorkspaceTab, label: 'Deployments', icon: 'rocket', badge: null },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`w-[250px] h-screen fixed left-0 top-0 bg-[#f8f9ff] dark:bg-[#112238] border-r border-[#bdcaba] dark:border-[#2d4563] flex flex-col py-6 px-4 z-40 transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div
          onClick={() => onTabChange('dashboard')}
          className="flex items-center gap-3 mb-6 px-2 cursor-pointer group select-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#006b2c] text-white flex items-center justify-center font-bold shadow-md shadow-[#006b2c]/20 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[22px] font-bold">terminal</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[19px] font-bold text-[#006b2c] dark:text-[#62df7d] tracking-tight">DEVX</span>
              <span className="text-[10px] px-1.5 py-0.5 font-semibold bg-[#7ffc97]/30 dark:bg-[#62df7d]/20 text-[#005320] dark:text-[#62df7d] rounded-full">v2.4</span>
            </div>
            <p className="text-[11px] font-medium text-[#3e4a3d] dark:text-[#b0c2d8] tracking-wider uppercase">AI Engineering Copilot</p>
          </div>
        </div>

        {/* Quick New Request Button */}
        <button
          onClick={() => onTabChange('boilerplate')}
          className="w-full h-9 bg-[#006b2c] dark:bg-[#62df7d] text-white dark:text-[#002109] rounded font-medium text-[13px] flex items-center justify-center gap-2 mb-4 hover:bg-[#00873a] dark:hover:bg-[#7ffc97] transition-all shadow-sm active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New AI Prompt</span>
        </button>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto ide-scroll pr-1 space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6e7b6c] dark:text-[#5c7490]">
            Workspaces
          </div>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-[13.5px] transition-all duration-150 active:scale-[0.98] ${
                  isActive
                    ? 'text-[#006b2c] dark:text-[#62df7d] bg-[#006b2c]/10 dark:bg-[#62df7d]/15 font-semibold border-l-2 border-[#006b2c] dark:border-[#62df7d] shadow-sm'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f] hover:text-[#0b1c30] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className={`material-symbols-outlined text-[20px] transition-colors ${
                      isActive ? 'text-[#006b2c] dark:text-[#62df7d]' : 'text-[#6e7b6c] dark:text-[#5c7490]'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                      item.badgeColor || 'bg-[#dce9ff] dark:bg-[#233e61] text-[#0b1c30] dark:text-[#eaf1ff]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Pinned Settings & Status */}
        <div className="mt-auto pt-3 border-t border-[#bdcaba]/60 dark:border-[#2d4563] space-y-1">
          <button
            onClick={() => {
              onTabChange('settings');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded text-[13.5px] transition-colors ${
              activeTab === 'settings'
                ? 'text-[#006b2c] dark:text-[#62df7d] bg-[#006b2c]/10 dark:bg-[#62df7d]/15 font-semibold border-l-2 border-[#006b2c]'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px]">settings</span>
              <span>Settings</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </button>

          {/* Model indicator */}
          <div className="px-3 py-2 bg-[#eff4ff] dark:bg-[#152942] rounded border border-[#bdcaba]/50 dark:border-[#2d4563] text-[11px] text-[#3e4a3d] dark:text-[#b0c2d8] flex items-center justify-between">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#006b2c] dark:bg-[#62df7d]"></span>
              Gemini 2.0 Flash
            </span>
            <span className="text-[10px] text-[#006b2c] dark:text-[#62df7d] font-semibold">Active</span>
          </div>
        </div>
      </aside>
    </>
  );
};
