import React, { useState } from 'react';

export const GitHubIntegrationWorkspace: React.FC = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      {/* Top Header */}
      <header className="h-16 bg-white dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center px-6 md:px-10 shrink-0 shadow-sm">
        <div className="flex items-center gap-6 h-full">
          <h2 className="text-[20px] font-bold text-[#0b1c30] dark:text-white">GitHub Integration</h2>
          <nav className="hidden md:flex h-full items-end gap-6">
            <a className="text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#006b2c] dark:hover:text-[#62df7d] transition-colors cursor-pointer h-full flex items-center pt-2 text-[13px] font-medium" href="#repos">
              Repositories
            </a>
            <a className="text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#006b2c] dark:hover:text-[#62df7d] transition-colors cursor-pointer h-full flex items-center pt-2 text-[13px] font-medium" href="#permissions">
              Permissions
            </a>
            <a className="text-[#006b2c] dark:text-[#62df7d] border-b-2 border-[#006b2c] dark:border-[#62df7d] pb-1 font-semibold cursor-pointer h-full flex items-center pt-2 text-[13px]" href="#activity">
              Activity
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => showToast('GitHub access permissions modal opened')}
            className="h-8 px-3 bg-[#006b2c]/10 text-[#006b2c] dark:text-[#62df7d] hover:bg-[#006b2c]/20 transition-colors rounded-lg text-[12px] font-semibold flex items-center gap-1.5"
          >
            Manage GitHub Access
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
                <p className="font-mono text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-0.5">@aashutosh</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => showToast('Reconnected to GitHub OAuth provider')}
                className="h-8 px-4 bg-white dark:bg-[#152942] text-[#0b1c30] dark:text-white border border-[#bdcaba] dark:border-[#2d4563] hover:bg-[#eff4ff] transition-colors rounded-lg text-[13px] font-semibold"
              >
                Reconnect
              </button>
              <button
                onClick={() => {
                  setIsConnected(!isConnected);
                  showToast(isConnected ? 'GitHub disconnected' : 'GitHub reconnected');
                }}
                className="h-8 px-4 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100 transition-colors rounded-lg text-[13px] font-semibold"
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Repository Access */}
            <section className="lg:col-span-2 space-y-3">
              <h4 className="text-[16px] font-bold text-[#0b1c30] dark:text-white">Repository Access</h4>
              <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl overflow-hidden shadow-sm">
                <div className="flex flex-col">
                  {['ecommerce-platform', 'devx-backend', 'student-management'].map((repo, idx) => (
                    <div
                      key={repo}
                      className={`flex items-center justify-between p-4 ${
                        idx < 2 ? 'border-b border-[#bdcaba]/40 dark:border-[#2d4563]' : ''
                      } hover:bg-[#006b2c]/5 transition-colors group`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[#6e7b6c] group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors">
                          book
                        </span>
                        <span className="font-mono text-[13px] font-semibold text-[#0b1c30] dark:text-white">{repo}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#006b2c] dark:text-[#62df7d] text-[12.5px] font-semibold">
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        <span>Connected</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Permissions */}
            <section className="space-y-3">
              <h4 className="text-[16px] font-bold text-[#0b1c30] dark:text-white">Permissions</h4>
              <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-4 shadow-sm">
                <ul className="space-y-2.5">
                  {[
                    'Repository access',
                    'Pull Requests',
                    'Issues',
                    'GitHub Actions',
                    'Commit access',
                  ].map((perm) => (
                    <li key={perm} className="flex items-center gap-2 text-[13px] text-[#0b1c30] dark:text-white">
                      <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[18px]">
                        check_box
                      </span>
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <button
                  onClick={() => showToast('GitHub Permissions manager triggered')}
                  className="w-full h-9 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">settings_suggest</span>
                  <span>Manage GitHub Access</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0b1c30] text-white px-4 py-2.5 rounded-lg shadow-2xl text-[13px] flex items-center gap-2 z-50 animate-bounce">
          <span className="material-symbols-outlined text-[#62df7d] text-[18px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
