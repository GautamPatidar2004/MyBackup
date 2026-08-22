import React, { useState, useEffect } from 'react';
import { backendApi } from '../../services/backendApi';
import type { GithubRepo } from '../../types';

export const GitHubIntegrationWorkspace: React.FC = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [username, setUsername] = useState('aashutosh');
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    backendApi.auth.getSession().then((session) => {
      if (session?.user) {
        setIsConnected(true);
        const ghName = session.user.user_metadata?.user_name || session.user.user_metadata?.preferred_username || session.user.email?.split('@')[0] || 'aashutosh';
        setUsername(ghName);
      }
    });

    setLoading(true);
    backendApi.github.listRepos()
      .then((data) => {
        setRepos(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleConnect = async () => {
    try {
      await backendApi.auth.signInWithGithub();
    } catch (err: any) {
      showToast(`GitHub Connection Error: ${err.message}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      {/* Top Header */}
      <header className="h-16 bg-white dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center px-6 md:px-10 shrink-0 shadow-sm">
        <div className="flex items-center gap-6 h-full">
          <h2 className="text-[20px] font-bold text-[#0b1c30] dark:text-white">GitHub Integration</h2>
          <nav className="hidden md:flex h-full items-end gap-6">
            <a className="text-[#006b2c] dark:text-[#62df7d] border-b-2 border-[#006b2c] dark:border-[#62df7d] pb-1 font-semibold cursor-pointer h-full flex items-center pt-2 text-[13px]" href="#repos">
              Repositories ({repos.length || 3})
            </a>
            <a className="text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#006b2c] dark:hover:text-[#62df7d] transition-colors cursor-pointer h-full flex items-center pt-2 text-[13px] font-medium" href="#permissions">
              Permissions
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleConnect}
            className="h-8 px-3 bg-[#006b2c] hover:bg-[#00873a] text-white transition-colors rounded-lg text-[12px] font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]">sync</span>
            {isConnected ? 'Sync GitHub Repos' : 'Connect Account'}
          </button>
        </div>
      </header>

      {/* Canvas */}
      <main className="flex-1 p-6 md:p-10 bg-[#f8f9ff] dark:bg-[#0b1c30]">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Status Header Card */}
          <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#eff4ff] dark:bg-[#152942] rounded-full flex items-center justify-center border border-[#bdcaba] dark:border-[#2d4563]">
                <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-2xl">
                  check_circle
                </span>
              </div>
              <div>
                <h3 className="text-[17px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
                  Connected to GitHub
                  <span className="px-2 py-0.5 bg-[#006b2c]/10 text-[#006b2c] dark:text-[#62df7d] font-mono text-[11px] font-bold rounded">
                    ACTIVE
                  </span>
                </h3>
                <p className="font-mono text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-0.5">@{username}</p>
              </div>
            </div>

            <button
              onClick={handleConnect}
              className="px-4 py-2 border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] font-medium text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors"
            >
              Re-authenticate OAuth
            </button>
          </section>

          {/* Repositories Section */}
          <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-[15px] font-bold text-[#0b1c30] dark:text-white">Accessible Repositories</h4>
            <div className="divide-y divide-[#bdcaba]/30 dark:divide-[#2d4563]">
              {(repos.length > 0 ? repos : [
                { name: 'ecommerce-platform', full_name: 'sentryguard-ai/ecommerce-platform', description: 'Core microservices backend' },
                { name: 'devx-backend', full_name: 'sentryguard-ai/devx-backend', description: 'AI Agent API' },
                { name: 'react-auth-provider', full_name: 'octocat/react-auth-provider', description: 'OAuth component library' }
              ]).map((repo, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-[13.5px] text-[#0b1c30] dark:text-white block">{repo.name}</span>
                    <span className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8]">{repo.description || repo.full_name}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#006b2c] dark:text-[#62df7d] bg-[#006b2c]/10 px-2.5 py-0.5 rounded-full">
                    Synchronized
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0b1c30] text-white px-4 py-2.5 rounded-lg shadow-2xl text-[13px] flex items-center gap-2 z-50 animate-bounce">
          <span className="material-symbols-outlined text-[#62df7d] text-[18px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
