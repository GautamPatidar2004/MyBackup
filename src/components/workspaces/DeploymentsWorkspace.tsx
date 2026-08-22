import React, { useState } from 'react';

export const DeploymentsWorkspace: React.FC = () => {
  const [selectedEnv, setSelectedEnv] = useState<'production' | 'staging' | 'preview'>('production');
  const [isDeploying, setIsDeploying] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeploy = () => {
    setIsDeploying(true);
    setTimeout(() => {
      setIsDeploying(false);
      showToast(`Successfully deployed latest commit to ${selectedEnv.toUpperCase()}!`);
    }, 1200);
  };

  const envData = {
    production: {
      url: 'https://api.ecommerce.devx.app',
      status: 'Healthy',
      commit: '7f9a2b1 (Fix token expiry)',
      deployedAt: '2h ago by @jdoe',
      latency: '42ms',
      uptime: '99.99%',
      pods: '8 / 8 Running',
    },
    staging: {
      url: 'https://staging-api.ecommerce.devx.app',
      status: 'Healthy',
      commit: '3e1c9d4 (Add payment integration)',
      deployedAt: '45m ago by @alex',
      latency: '58ms',
      uptime: '99.95%',
      pods: '3 / 3 Running',
    },
    preview: {
      url: 'https://pr-42.preview.devx.app',
      status: 'Building',
      commit: '42a8b9e (feature/payment)',
      deployedAt: '10m ago by CI/CD Bot',
      latency: '64ms',
      uptime: '100%',
      pods: '1 / 1 Running',
    },
  };

  const current = envData[selectedEnv];

  return (
    <div className="flex-1 overflow-y-auto ide-scroll p-6 bg-[#f8f9ff] dark:bg-[#0b1c30] flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[24px] text-[#006b2c] dark:text-[#62df7d]">
              rocket
            </span>
            <h1 className="text-[22px] font-bold text-[#0b1c30] dark:text-white tracking-tight">
              Deployments & Environments
            </h1>
          </div>
          <p className="text-[13.5px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-1">
            Manage production releases, canary rollouts, and preview environments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => showToast('Rollback initiated to previous stable release 7f9a2b0')}
            className="px-3.5 py-2 border border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] text-[#0b1c30] dark:text-white rounded-lg text-[13px] font-semibold hover:bg-[#eff4ff] flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]">history</span>
            <span>Rollback</span>
          </button>

          <button
            onClick={handleDeploy}
            disabled={isDeploying}
            className="px-5 py-2 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 shadow-md active:scale-95 disabled:opacity-75"
          >
            <span className={`material-symbols-outlined text-[17px] ${isDeploying ? 'animate-spin' : ''}`}>
              {isDeploying ? 'progress_activity' : 'rocket_launch'}
            </span>
            <span>{isDeploying ? 'Promoting Build...' : `Deploy to ${selectedEnv.toUpperCase()}`}</span>
          </button>
        </div>
      </div>

      {/* Environments Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['production', 'staging', 'preview'] as const).map((env) => {
          const isSelected = selectedEnv === env;
          const data = envData[env];
          return (
            <div
              key={env}
              onClick={() => setSelectedEnv(env)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-white dark:bg-[#112238] border-2 border-[#006b2c] dark:border-[#62df7d] shadow-md'
                  : 'bg-white/60 dark:bg-[#112238]/60 border-[#bdcaba] dark:border-[#2d4563] hover:border-[#006b2c]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[15px] uppercase tracking-wide text-[#0b1c30] dark:text-white">
                  {env}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  {data.status}
                </span>
              </div>
              <div className="text-[12px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8] truncate">
                {data.url}
              </div>
            </div>
          );
        })}
      </div>

      {/* Environment Metrics & Status Details */}
      <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
          <div>
            <h3 className="text-[16px] font-bold text-[#0b1c30] dark:text-white">
              {selectedEnv.toUpperCase()} Live Infrastructure
            </h3>
            <a
              href={current.url}
              target="_blank"
              rel="noreferrer"
              className="text-[13px] text-[#006b2c] dark:text-[#62df7d] hover:underline font-mono flex items-center gap-1 mt-0.5"
            >
              <span>{current.url}</span>
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </a>
          </div>

          <div className="text-[12px] text-[#6e7b6c] font-mono">
            Last deploy: {current.deployedAt}
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[#eff4ff] dark:bg-[#152942] rounded-xl border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <div className="text-[11px] font-bold text-[#6e7b6c] uppercase">Avg Latency</div>
            <div className="text-[20px] font-bold text-[#006b2c] dark:text-[#62df7d] mt-1 font-mono">{current.latency}</div>
          </div>

          <div className="p-4 bg-[#eff4ff] dark:bg-[#152942] rounded-xl border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <div className="text-[11px] font-bold text-[#6e7b6c] uppercase">30-Day Uptime</div>
            <div className="text-[20px] font-bold text-[#0b1c30] dark:text-white mt-1 font-mono">{current.uptime}</div>
          </div>

          <div className="p-4 bg-[#eff4ff] dark:bg-[#152942] rounded-xl border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <div className="text-[11px] font-bold text-[#6e7b6c] uppercase">Cluster Pods</div>
            <div className="text-[20px] font-bold text-[#0b1c30] dark:text-white mt-1 font-mono">{current.pods}</div>
          </div>

          <div className="p-4 bg-[#eff4ff] dark:bg-[#152942] rounded-xl border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <div className="text-[11px] font-bold text-[#6e7b6c] uppercase">Active Commit</div>
            <div className="text-[13px] font-bold text-[#712ae2] dark:text-[#a855f7] mt-1 font-mono truncate">{current.commit}</div>
          </div>
        </div>
      </div>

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
