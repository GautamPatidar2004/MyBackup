import { useState, useEffect } from 'react';
import { SideNavBar, type WorkspaceTab } from './components/layout/SideNavBar';
import { TopAppBar } from './components/layout/TopAppBar';
import { CommandPalette } from './components/common/CommandPalette';
import { supabase, isSupabaseConfigured } from './supabase/client';
import type { Session } from '@supabase/supabase-js';

// Workspaces
import { DashboardWorkspace } from './components/workspaces/DashboardWorkspace';
import { RepoSelectWorkspace } from './components/workspaces/RepoSelectWorkspace';
import { GitHubIntegrationWorkspace } from './components/workspaces/GitHubIntegrationWorkspace';
import { BoilerplateWorkspace } from './components/workspaces/BoilerplateWorkspace';
import { CodeReviewWorkspace } from './components/workspaces/CodeReviewWorkspace';
import { PRReviewWorkspace } from './components/workspaces/PRReviewWorkspace';
import { AIFixWorkspace } from './components/workspaces/AIFixWorkspace';
import { TestGeneratorWorkspace } from './components/workspaces/TestGeneratorWorkspace';
import { CICDWorkspace } from './components/workspaces/CICDWorkspace';
import { IssueExplainerWorkspace } from './components/workspaces/IssueExplainerWorkspace';
import { DocsGeneratorWorkspace } from './components/workspaces/DocsGeneratorWorkspace';
import { DeploymentsWorkspace } from './components/workspaces/DeploymentsWorkspace';
import { SettingsWorkspace } from './components/workspaces/SettingsWorkspace';

export default function App() {
  const [, setSession] = useState<Session | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [currentRepo, setCurrentRepo] = useState('ecommerce-platform');
  const [currentBranch, setCurrentBranch] = useState('main');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('devx_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Supabase Auth session listener
  useEffect(() => {
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  // Sync dark class with document element & localStorage
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('devx_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('devx_theme', 'light');
    }
  }, [darkMode]);

  // Global keyboard shortcuts (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff]">
      {/* Side Navigation Bar */}
      <SideNavBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setIsMobileNavOpen(false);
        }}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      {/* Main Content View Wrapper (Offset by 250px on desktop) */}
      <div className="flex-1 ml-0 lg:ml-[250px] flex flex-col h-screen min-w-0 overflow-hidden">
        {/* Top App Bar */}
        <TopAppBar
          currentRepo={currentRepo}
          onRepoChange={setCurrentRepo}
          currentBranch={currentBranch}
          onBranchChange={setCurrentBranch}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleMobileNav={() => setIsMobileNavOpen((prev) => !prev)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        />

        {/* Dynamic Workspace Container */}
        <main className="flex-1 flex overflow-hidden relative">
          {activeTab === 'dashboard' && <DashboardWorkspace />}
          {activeTab === 'repo-select' && (
            <RepoSelectWorkspace
              onSelectRepo={(repo) => {
                setCurrentRepo(repo);
                setActiveTab('dashboard');
              }}
            />
          )}
          {activeTab === 'github-integration' && <GitHubIntegrationWorkspace />}
          {activeTab === 'boilerplate' && <BoilerplateWorkspace />}
          {activeTab === 'code-review' && <CodeReviewWorkspace />}
          {activeTab === 'pr-review' && <PRReviewWorkspace />}
          {activeTab === 'ai-fixes' && <AIFixWorkspace />}
          {activeTab === 'test-generator' && <TestGeneratorWorkspace />}
          {activeTab === 'cicd' && <CICDWorkspace />}
          {activeTab === 'issue-explainer' && <IssueExplainerWorkspace />}
          {activeTab === 'docs-generator' && <DocsGeneratorWorkspace />}
          {activeTab === 'deployments' && <DeploymentsWorkspace />}
          {activeTab === 'settings' && (
            <SettingsWorkspace
              darkMode={darkMode}
              onThemeChange={(mode) => {
                if (mode === 'dark') setDarkMode(true);
                else if (mode === 'light') setDarkMode(false);
                else setDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
              }}
            />
          )}
        </main>
      </div>

      {/* Global Command Palette Dialog */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsCommandPaletteOpen(false);
        }}
      />
    </div>
  );
}
