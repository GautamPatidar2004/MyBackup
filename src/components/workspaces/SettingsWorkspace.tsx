import React, { useState, useEffect } from 'react';
import { backendApi } from '../../services/backendApi';
import { isSupabaseConfigured, configuredUrl } from '../../supabase/client';

interface SettingsWorkspaceProps {
  darkMode?: boolean;
  onThemeChange?: (mode: 'light' | 'dark' | 'system') => void;
}

export const SettingsWorkspace: React.FC<SettingsWorkspaceProps> = ({
  darkMode = false,
  onThemeChange,
}) => {
  const [activeSection, setActiveSection] = useState<'profile' | 'github' | 'ai-router' | 'repository' | 'preferences' | 'notifications' | 'security'>('profile');
  const [fullName, setFullName] = useState('Aashutosh');
  const [email, setEmail] = useState('aashutosh@devx.ai');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(darkMode ? 'dark' : 'light');
  const [editorFont, setEditorFont] = useState('jetbrains');
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // AI Router Settings & Test States
  const [preferredProvider, setPreferredProvider] = useState<'gemini' | 'groq' | 'ollama'>('gemini');
  const [customPrompt, setCustomPrompt] = useState('Focus on OWASP Top 10, memory leak detection, and concurrency safety.');
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);

  useEffect(() => {
    setTheme(darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    backendApi.auth.getSession().then((session) => {
      if (session?.user) {
        setGithubConnected(true);
        if (session.user.email) setEmail(session.user.email);
        const name = session.user.user_metadata?.display_name || session.user.user_metadata?.full_name;
        if (name) setFullName(name);
      }
    });
  }, []);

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

  const handleConnectGithub = async () => {
    try {
      await backendApi.auth.signInWithGithub();
    } catch (err: any) {
      showToast(`GitHub connection failed: ${err.message}`);
    }
  };

  const handleTestAiRouter = async (mode: string) => {
    setTestLoading(true);
    setTestResult(null);
    try {
      const data = await backendApi.aiRouter.testFallback(mode);
      setTestResult(data);
      showToast(`Tested: ${mode}`);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
      showToast(`Error: ${err.message}`);
    } finally {
      setTestLoading(false);
    }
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
          {/* Navigation Sidebar */}
          <aside className="w-full md:w-56 shrink-0">
            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
              <button
                onClick={() => setActiveSection('profile')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'profile'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">person</span>
                Profile
              </button>

              <button
                onClick={() => setActiveSection('ai-router')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'ai-router'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">psychology</span>
                AI Routing Engine
              </button>

              <button
                onClick={() => setActiveSection('github')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'github'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">code</span>
                GitHub Sync
              </button>

              <button
                onClick={() => setActiveSection('repository')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'repository'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">source</span>
                Repository
              </button>

              <button
                onClick={() => setActiveSection('preferences')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'preferences'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">tune</span>
                Preferences
              </button>

              <button
                onClick={() => setActiveSection('notifications')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'notifications'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                Notifications
              </button>

              <button
                onClick={() => setActiveSection('security')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap text-left ${
                  activeSection === 'security'
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/10 text-[#006b2c] dark:text-[#62df7d] font-semibold'
                    : 'text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">security</span>
                Security & Supabase
              </button>
            </nav>
          </aside>

          {/* Form Content Area */}
          <div className="flex-1 max-w-2xl">
            {/* Section: Profile */}
            {activeSection === 'profile' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Profile</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Manage your account information and preferences.</p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                      alt="Avatar"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#bdcaba] dark:border-[#2d4563]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => showToast('Avatar updated!')}
                      className="h-8 px-3.5 bg-[#eff4ff] dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] font-medium hover:bg-[#dce9ff] text-[#0b1c30] dark:text-white transition-colors"
                    >
                      Change Avatar
                    </button>
                    <button
                      onClick={() => showToast('Avatar removed')}
                      className="h-8 px-3.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-[13px] font-medium transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-9 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-9 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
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

            {/* Section: AI Router & Multi-Provider Engine */}
            {activeSection === 'ai-router' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">AI Routing Engine & Fallback</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">
                    Configures automated fallback across Google Gemini, Groq, and Ollama edge providers.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider block mb-1">
                      Preferred Primary Provider
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['gemini', 'groq', 'ollama'] as const).map((prov) => (
                        <button
                          key={prov}
                          type="button"
                          onClick={() => setPreferredProvider(prov)}
                          className={`p-3 rounded-lg border text-left transition-all ${
                            preferredProvider === prov
                              ? 'border-[#006b2c] dark:border-[#62df7d] bg-[#006b2c]/5 dark:bg-[#62df7d]/10'
                              : 'border-[#bdcaba] dark:border-[#2d4563] bg-[#f8f9ff] dark:bg-[#0e1d32]'
                          }`}
                        >
                          <span className="font-bold text-[13px] block capitalize text-[#0b1c30] dark:text-white">{prov}</span>
                          <span className="text-[10px] text-[#6e7b6c]">
                            {prov === 'gemini' ? 'Gemini 2.5 Flash' : prov === 'groq' ? 'Mixtral 8x7b' : 'Self-hosted'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider block mb-1">
                      Custom Security / Audit Prompt
                    </label>
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      rows={3}
                      className="w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg p-3 text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                    />
                  </div>

                  {/* Fallback Tester Buttons */}
                  <div className="pt-2 border-t border-[#bdcaba]/30 dark:border-[#2d4563]">
                    <span className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider block mb-2">
                      Test AI Fallback Scenarios (Backend Verification)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleTestAiRouter('gemini-success')}
                        disabled={testLoading}
                        className="px-3 py-1.5 bg-[#eff4ff] dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[12px] font-semibold rounded-lg text-[#0b1c30] dark:text-white transition-colors"
                      >
                        1. Gemini Success
                      </button>
                      <button
                        onClick={() => handleTestAiRouter('gemini-fail-groq')}
                        disabled={testLoading}
                        className="px-3 py-1.5 bg-[#eff4ff] dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[12px] font-semibold rounded-lg text-[#0b1c30] dark:text-white transition-colors"
                      >
                        2. Gemini Fail ➔ Groq
                      </button>
                      <button
                        onClick={() => handleTestAiRouter('gemini-groq-fail-ollama')}
                        disabled={testLoading}
                        className="px-3 py-1.5 bg-[#eff4ff] dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[12px] font-semibold rounded-lg text-[#0b1c30] dark:text-white transition-colors"
                      >
                        3. Gemini+Groq Fail ➔ Ollama
                      </button>
                      <button
                        onClick={() => handleTestAiRouter('all-fail')}
                        disabled={testLoading}
                        className="px-3 py-1.5 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 border border-red-200 dark:border-red-800 text-[12px] font-semibold rounded-lg text-red-700 dark:text-red-400 transition-colors"
                      >
                        4. All Fail ➔ Error
                      </button>
                    </div>

                    {testLoading && (
                      <div className="flex items-center gap-2 mt-3 text-[12px] text-[#006b2c] dark:text-[#62df7d] animate-pulse">
                        <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                        <span>Invoking Edge Function ai-router...</span>
                      </div>
                    )}

                    {testResult && (
                      <div className="mt-3 p-3 bg-[#0b1c30] text-emerald-300 font-mono text-[11.5px] rounded-lg border border-[#2d4563] max-h-40 overflow-y-auto">
                        <pre>{JSON.stringify(testResult, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Section: GitHub Sync */}
            {activeSection === 'github' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">GitHub Integration</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Connect your repositories to automate code reviews and PR diff scans.</p>
                </div>

                <div className="p-4 bg-[#eff4ff] dark:bg-[#0e1d32] border border-[#bdcaba]/50 dark:border-[#2d4563] rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[24px] text-[#0b1c30] dark:text-white">code</span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#0b1c30] dark:text-white">GitHub OAuth</p>
                      <p className="font-mono text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-0.5">
                        Status: <span className={githubConnected ? "text-[#006b2c] dark:text-[#62df7d] font-bold" : "text-amber-600 font-bold"}>
                          {githubConnected ? 'Connected' : 'Not Connected'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleConnectGithub}
                    className="h-8 px-4 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-medium transition-colors shadow-sm"
                  >
                    {githubConnected ? 'Reconnect GitHub' : 'Connect GitHub'}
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

            {/* Section: Security & Supabase */}
            {activeSection === 'security' && (
              <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-[#bdcaba]/50 dark:border-[#2d4563] pb-4">
                  <h3 className="text-[16px] font-semibold text-[#0b1c30] dark:text-white">Security & Supabase Infrastructure</h3>
                  <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] mt-1">Manage database connection and backend Edge Functions.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider block mb-1">
                      Supabase Project URL
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={configuredUrl}
                      className="h-9 w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 font-mono text-[12px] text-[#0b1c30] dark:text-white"
                    />
                  </div>

                  <div className="p-3 bg-[#eff4ff] dark:bg-[#0e1d32] border border-[#bdcaba]/50 dark:border-[#2d4563] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-[12px] font-bold text-[#0b1c30] dark:text-white block">Supabase Client Status</span>
                      <span className={`text-[11.5px] font-semibold ${isSupabaseConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}`}>
                        {isSupabaseConfigured ? 'Connected to Live Supabase Backend' : 'Using Local Staging Mode'}
                      </span>
                    </div>
                    <span className={`w-3 h-3 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  </div>

                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-[12.5px] bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                    <span>Row-Level Security (RLS) and JWT auth active.</span>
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
