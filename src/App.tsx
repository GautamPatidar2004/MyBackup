import { useState, useEffect } from 'react';
import { SideNavBar, type WorkspaceTab } from './components/layout/SideNavBar';
import { TopAppBar } from './components/layout/TopAppBar';
import { CommandPalette } from './components/common/CommandPalette';
import { supabase, isSupabaseConfigured } from './supabase/client';
import { backendApi } from './services/backendApi';
import type { Session } from '@supabase/supabase-js';
import Auth from './components/Auth';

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
import AIChat from './components/AIChat';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [currentRepo, setCurrentRepo] = useState('ecommerce-platform');
  const [currentBranch, setCurrentBranch] = useState('main');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  // True once the GitHub provider token has been confirmed stored in user_tokens
  const [githubReady, setGithubReady] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('devx_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const storeTokenAndMarkReady = async (s: Session | null) => {
      setSession(s);
      if (s?.provider_token) {
        try {
          await backendApi.github.storeToken(s.provider_token);
          setGithubReady(true);
        } catch {
          // token save failed; still mark ready so UI shows an error rather than spinner
          setGithubReady(true);
        }
      } else if (s) {
        // Already authenticated but provider_token cycled out (page reload scenario).
        // Still mark ready — the DB token stored earlier will be used by the Edge Function.
        setGithubReady(true);
      } else {
        setGithubReady(false);
      }
    };

    // Initial session check
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      storeTokenAndMarkReady(s);
    });

    // Listen for future auth state changes (OAuth redirect, sign-out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      storeTokenAndMarkReady(s);
    });

    return () => subscription.unsubscribe();
  }, []);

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
      <SideNavBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setIsMobileNavOpen(false);
        }}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <div className="flex-1 ml-0 lg:ml-[250px] flex flex-col h-screen min-w-0 overflow-hidden">
        <TopAppBar
          currentRepo={currentRepo}
          onRepoChange={setCurrentRepo}
          currentBranch={currentBranch}
          onBranchChange={setCurrentBranch}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleMobileNav={() => setIsMobileNavOpen((prev) => !prev)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          session={session}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <main className="flex-1 flex overflow-hidden relative">
          {activeTab === 'dashboard' && <DashboardWorkspace />}
          {activeTab === 'ai-chat' && (
            <div className="flex-1 p-6 overflow-hidden bg-[#f8f9ff] dark:bg-[#0b1c30] h-full flex flex-col">
              <AIChat
                repoOwner={session?.user?.user_metadata?.user_name || 'sentryguard-ai'}
                repoName={currentRepo}
                currentBranch={currentBranch}
              />
            </div>
          )}
          {activeTab === 'repo-select' && (
            <RepoSelectWorkspace
              githubReady={githubReady}
              session={session}
              onSelectRepo={(repo) => {
                setCurrentRepo(repo);
                setActiveTab('dashboard');
              }}
              onRequestAuth={() => setIsAuthOpen(true)}
            />
          )}
          {activeTab === 'github-integration' && (
            <GitHubIntegrationWorkspace
              githubReady={githubReady}
              session={session}
              onRequestAuth={() => setIsAuthOpen(true)}
            />
          )}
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

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsCommandPaletteOpen(false);
        }}
      />

      {isAuthOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setIsAuthOpen(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
            <Auth />
          </div>
        </div>
      )}
    </div>
  );
}
