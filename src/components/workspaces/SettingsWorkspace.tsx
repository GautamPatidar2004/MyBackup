import React, { useState, useEffect } from 'react';

interface SettingsWorkspaceProps {
  darkMode?: boolean;
  onThemeChange?: (mode: 'light' | 'dark' | 'system') => void;
}

export const SettingsWorkspace: React.FC<SettingsWorkspaceProps> = ({
  darkMode = false,
  onThemeChange,
}) => {
  const [activeSection, setActiveSection] = useState<'profile' | 'github' | 'repository' | 'preferences' | 'notifications' | 'security'>('profile');
  const [fullName, setFullName] = useState('Aashutosh');
  const [email, setEmail] = useState('aashutosh@devx.ai');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(darkMode ? 'dark' : 'light');
  const [editorFont, setEditorFont] = useState('jetbrains');
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setTheme(darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSave = () => {
    if (onThemeChange) {
      onThemeChange(theme);
    }
    showToast('Settings saved successfully!');
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-y-auto ide-scroll">
      {/* Header */}
      <header className="h-16 flex items-center px-6 md:px-12 shrink-0 border-b border-[#bdcaba]/40 dark:border-[#2d4563] bg-white dark:bg-[#112238]">
        <h2 className="text-[22px] font-semibold text-[#0b1c30] dark:text-white">Settings</h2>
      </header>

      {/* Two-column Layout */}
      <div className="flex-1 px-6 md:px-12 py-8 max-w-[1200px] w-full mx-auto">
        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Left Sub-navigation */}
          <nav className="w-full md:w-56 shrink-0 flex flex-col gap-1">
            {[
              { id: 'profile', name: 'Profile' },
              { id: 'github', name: 'GitHub' },
              { id: 'repository', name: 'Repository' },
              { id: 'preferences', name: 'Preferences' },
              { id: 'notifications', name: 'Notifications' },
              { id: 'security', name: 'Security' },
            ].map((section) => {
              const isSelected = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as any)}
                  className={`flex items-center px-3 h-9 rounded text-left text-[13.5px] transition-colors border-l-2 ${
                    isSelected
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 text-[#006b2c] dark:text-[#62df7d] border-[#006b2c] dark:border-[#62df7d] font-semibold'
                      : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30] dark:hover:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                  }`}
                >
                  {section.name}
                </button>
              );
            })}
          </nav>

          {/* Right Form Area */}
          <div className="flex-1 flex flex-col gap-8 max-w-3xl">
            {/* Section: Profile */}
            {activeSection === 'profile' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Profile Settings</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Manage your personal information and avatar.</p>
                </div>

                {/* Avatar Row */}
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-full bg-[#006b2c] text-white font-bold text-xl flex items-center justify-center border-2 border-[#7ffc97] shrink-0">
                    A
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => showToast('Avatar file upload triggered')}
                        className="h-8 px-4 bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white rounded-lg text-[13px] font-medium hover:bg-[#eff4ff] transition-colors"
                      >
                        Change Avatar
                      </button>
                      <button
                        onClick={() => showToast('Avatar removed')}
                        className="h-8 px-4 text-red-600 rounded-lg text-[13px] font-medium hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8]">JPG, GIF or PNG. 1MB max.</p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-9 w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-9 w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSave}
                    className="h-9 px-5 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </section>
            )}

            {/* Section: GitHub */}
            {activeSection === 'github' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">GitHub Connection</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Manage your connected version control accounts.</p>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#eff4ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[24px] text-[#0b1c30] dark:text-white">code</span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#0b1c30] dark:text-white">GitHub</p>
                      <p className="font-mono text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-0.5">
                        Connected as <span className="text-[#006b2c] dark:text-[#62df7d] font-bold">@aashutosh</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('GitHub connection status toggled')}
                    className="h-8 px-4 bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white rounded-lg text-[13px] font-medium hover:bg-[#eff4ff] transition-colors"
                  >
                    Disconnect GitHub
                  </button>
                </div>
              </section>
            )}

            {/* Section: Repository */}
            {activeSection === 'repository' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Repository Configuration</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Current repository sync status and branch protections.</p>
                </div>

                <div className="space-y-4 text-[13px]">
                  <div className="p-3 bg-[#eff4ff] dark:bg-[#0e1d32] rounded-lg border border-[#bdcaba]/50 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-[#0b1c30] dark:text-white font-mono">ecommerce-platform</div>
                      <div className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8]">Synced with origin/main (Commit: 7f9a2b1)</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                      Indexed
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* Section: Preferences */}
            {activeSection === 'preferences' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Preferences</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Customize your workspace and editor environment.</p>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2 max-w-sm">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Theme</label>
                    <div className="relative">
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')}
                        className="h-9 w-full appearance-none bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 pr-8 text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                      >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="system">System</option>
                      </select>
                      <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[#6e7b6c] pointer-events-none text-[18px]">
                        expand_more
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 max-w-sm">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Editor Font</label>
                    <div className="relative">
                      <select
                        value={editorFont}
                        onChange={(e) => setEditorFont(e.target.value)}
                        className="h-9 w-full appearance-none bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 pr-8 font-mono text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                      >
                        <option value="jetbrains">JetBrains Mono</option>
                        <option value="fira">Fira Code</option>
                        <option value="inter">Inter</option>
                      </select>
                      <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[#6e7b6c] pointer-events-none text-[18px]">
                        expand_more
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 max-w-sm">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Default Branch</label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-[#6e7b6c] text-[16px]">account_tree</span>
                      <input
                        type="text"
                        value={defaultBranch}
                        onChange={(e) => setDefaultBranch(e.target.value)}
                        className="h-9 w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg pl-9 pr-3 font-mono text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                      />
                    </div>
                    <p className="text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8]">Used when initializing new repositories.</p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSave}
                    className="h-9 px-5 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold transition-colors shadow-sm"
                  >
                    Save Preferences
                  </button>
                </div>
              </section>
            )}

            {/* Section: Notifications */}
            {activeSection === 'notifications' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Notification Settings</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Configure email alerts and in-app notifications.</p>
                </div>

                <div className="space-y-3 text-[13.5px]">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]" />
                    <span>Email me when CI/CD pipeline fails</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]" />
                    <span>Alert on high-severity security vulnerabilities</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]" />
                    <span>Send weekly AI code improvement summaries</span>
                  </label>
                </div>
              </section>
            )}

            {/* Section: Security */}
            {activeSection === 'security' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Security & API Keys</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Manage encryption tokens and repository access permissions.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider block mb-1">GitHub Personal Access Token</label>
                    <input
                      type="password"
                      defaultValue="ghp_************************************"
                      className="h-9 w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 font-mono text-[13px] text-[#0b1c30] dark:text-white"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-[12.5px] bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                    <span>2-Factor Authentication is enabled on this account.</span>
                  </div>
                </div>
              </section>
            )}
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
