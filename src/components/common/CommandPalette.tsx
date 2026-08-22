import React, { useState, useEffect, useRef } from 'react';
import type { WorkspaceTab } from '../layout/SideNavBar';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onSelectFile?: (file: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onSelectFile,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = [
    { type: 'workspace', id: 'dashboard', label: 'Developer IDE Workspace', icon: 'code', category: 'Workspaces', tab: 'dashboard' as WorkspaceTab },
    { type: 'workspace', id: 'repo-select', label: 'Select Repository', icon: 'folder', category: 'Workspaces', tab: 'repo-select' as WorkspaceTab },
    { type: 'workspace', id: 'github-integration', label: 'GitHub Integration & Sync', icon: 'sync', category: 'Workspaces', tab: 'github-integration' as WorkspaceTab },
    { type: 'workspace', id: 'boilerplate', label: 'Boilerplate Generator', icon: 'rocket_launch', category: 'Workspaces', tab: 'boilerplate' as WorkspaceTab },
    { type: 'workspace', id: 'code-review', label: 'Code Review Workspace', icon: 'rate_review', category: 'Workspaces', tab: 'code-review' as WorkspaceTab },
    { type: 'workspace', id: 'pr-review', label: 'Pull Request Review (#42)', icon: 'checklist_rtl', category: 'Workspaces', tab: 'pr-review' as WorkspaceTab },
    { type: 'workspace', id: 'ai-fixes', label: 'AI Code Fix (JWT Expiration #127)', icon: 'magic_button', category: 'Workspaces', tab: 'ai-fixes' as WorkspaceTab },
    { type: 'workspace', id: 'test-generator', label: 'Test Suite Generator', icon: 'terminal', category: 'Workspaces', tab: 'test-generator' as WorkspaceTab },
    { type: 'workspace', id: 'cicd', label: 'CI/CD Pipeline Failure Analysis', icon: 'sync_alt', category: 'Workspaces', tab: 'cicd' as WorkspaceTab },
    { type: 'workspace', id: 'issue-explainer', label: 'Issue Explainer', icon: 'lightbulb', category: 'Workspaces', tab: 'issue-explainer' as WorkspaceTab },
    { type: 'workspace', id: 'docs-generator', label: 'Documentation Generator', icon: 'description', category: 'Workspaces', tab: 'docs-generator' as WorkspaceTab },
    { type: 'workspace', id: 'deployments', label: 'Deployments & Environments', icon: 'rocket', category: 'Workspaces', tab: 'deployments' as WorkspaceTab },
    { type: 'workspace', id: 'settings', label: 'Settings & Copilot Configuration', icon: 'settings', category: 'Workspaces', tab: 'settings' as WorkspaceTab },
    { type: 'file', id: 'UserService.js', label: 'UserService.js', icon: 'javascript', category: 'Files', path: 'src/services/UserService.js' },
    { type: 'file', id: 'AuthService.js', label: 'AuthService.js', icon: 'javascript', category: 'Files', path: 'src/services/AuthService.js' },
    { type: 'file', id: 'PaymentService.js', label: 'PaymentService.js', icon: 'javascript', category: 'Files', path: 'src/services/PaymentService.js' },
    { type: 'file', id: 'package.json', label: 'package.json', icon: 'data_object', category: 'Files', path: '/package.json' },
    { type: 'action', id: 'run-tests', label: 'Run Full Test Suite (Jest)', icon: 'play_arrow', category: 'Actions', tab: 'test-generator' as WorkspaceTab },
    { type: 'action', id: 'fix-db-secret', label: 'Fix Missing DATABASE_URL in CI/CD', icon: 'build', category: 'Actions', tab: 'cicd' as WorkspaceTab },
  ];

  const filteredItems = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or shortcut
        }
      }
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filteredItems[selectedIndex];
        if (selected) {
          if (selected.tab) {
            onSelectTab(selected.tab);
          }
          if (selected.path && onSelectFile) {
            onSelectTab('dashboard');
            onSelectFile(selected.path);
          }
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose, onSelectTab, onSelectFile]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white dark:bg-[#0e1d32] rounded-xl shadow-2xl border border-[#bdcaba] dark:border-[#2d4563] overflow-hidden flex flex-col max-h-[500px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-[#bdcaba]/60 dark:border-[#2d4563] h-14 shrink-0 bg-[#f8f9ff] dark:bg-[#112238]">
          <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[22px] mr-3">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, workspace, or file name..."
            className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#0b1c30] dark:text-[#f8f9ff] placeholder:text-[#6e7b6c]"
          />
          <kbd className="text-[11px] font-mono bg-white dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] px-2 py-0.5 rounded text-[#6e7b6c] shadow-sm">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 ide-scroll space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-[#6e7b6c] text-[13px]">
              No matching commands or files found for "<span className="font-semibold">{query}</span>"
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.tab) onSelectTab(item.tab);
                    if (item.path && onSelectFile) {
                      onSelectTab('dashboard');
                      onSelectFile(item.path);
                    }
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-[13.5px] transition-colors ${
                    isSelected
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                      : 'text-[#0b1c30] dark:text-[#f8f9ff] hover:bg-[#e5eeff] dark:hover:bg-[#1b324f]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined text-[19px] ${isSelected ? 'text-[#006b2c] dark:text-[#62df7d]' : 'text-[#6e7b6c]'}`}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#eff4ff] dark:bg-[#152942] text-[#6e7b6c] dark:text-[#b0c2d8]">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="h-9 bg-[#eff4ff] dark:bg-[#112238] border-t border-[#bdcaba]/60 dark:border-[#2d4563] px-4 flex items-center justify-between text-[11px] text-[#6e7b6c]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="font-semibold text-[#006b2c] dark:text-[#62df7d]">DEVX Intelligence</span>
        </div>
      </div>
    </div>
  );
};
