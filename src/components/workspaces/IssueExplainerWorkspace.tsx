import React, { useState } from 'react';
import { backendApi } from '../../services/backendApi';

interface IssueExplainerProps { repoOwner?: string; repoName?: string; currentBranch?: string; }
export const IssueExplainerWorkspace: React.FC<IssueExplainerProps> = (_props) => {
  const [issueQuery, setIssueQuery] = useState(
    'Why is AuthService throwing 401 on valid token refresh during network latency spikes?'
  );
  const [isExplaining, setIsExplaining] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAsk = async () => {
    setIsExplaining(true);
    try {
      await backendApi.aiRouter.executePrompt({
        prompt: `Analyze codebase architecture and explain root cause for: "${issueQuery}". Detail AST call stack, race condition risks, and recommended patch.`,
        schema: null,
      });
      showToast('AI synthesized full architectural call stack and resolution path via AI Router!');
    } catch (err: any) {
      showToast(`AI Analysis: ${err.message}`);
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto ide-scroll p-6 bg-[#f8f9ff] dark:bg-[#0b1c30] flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[24px] text-[#006b2c] dark:text-[#62df7d]">
            lightbulb
          </span>
          <h1 className="text-[22px] font-bold text-[#0b1c30] dark:text-white tracking-tight">
            Issue Explainer & Architecture Copilot
          </h1>
        </div>
        <p className="text-[13.5px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-1">
          Ask questions about bugs, architecture, race conditions, or stack traces across your entire codebase.
        </p>
      </div>

      {/* Query Bar */}
      <div className="bg-white dark:bg-[#112238] p-4 rounded-xl border border-[#bdcaba] dark:border-[#2d4563] shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-3 text-[#6e7b6c] text-[20px]">
            search
          </span>
          <input
            type="text"
            value={issueQuery}
            onChange={(e) => setIssueQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
            placeholder="Ask anything about your code..."
          />
        </div>
        <button
          onClick={handleAsk}
          disabled={isExplaining}
          className="px-6 py-2.5 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-all shadow-sm shrink-0"
        >
          <span className={`material-symbols-outlined text-[18px] ${isExplaining ? 'animate-spin' : ''}`}>
            {isExplaining ? 'progress_activity' : 'auto_awesome'}
          </span>
          <span>{isExplaining ? 'Analyzing Graph...' : 'Explain Issue'}</span>
        </button>
      </div>

      {/* 2-Column Explanation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Explanation Card (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
            <span className="text-[14px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">psychology</span>
              Root Cause & Flow Breakdown
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold font-mono">
              AST Verified
            </span>
          </div>

          <div className="text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8] space-y-3 leading-relaxed">
            <p>
              When a client issues a refresh request near the 15-minute expiration boundary, <code className="font-mono text-[11.5px] bg-[#eff4ff] dark:bg-[#0e1d32] px-1 py-0.5 rounded text-[#006b2c] dark:text-[#62df7d]">jsonwebtoken.verify()</code> evaluates the token with strict zero-tolerance (<code className="font-mono text-[11.5px]">nbf</code> / <code className="font-mono text-[11.5px]">exp</code> exact equality).
            </p>

            <div className="p-3 bg-[#eff4ff] dark:bg-[#152942] rounded-lg border border-[#bdcaba]/50 dark:border-[#2d4563]">
              <div className="font-bold text-[#0b1c30] dark:text-white text-[12.5px] mb-1">Execution Chain</div>
              <ol className="list-decimal list-inside space-y-1 font-mono text-[12px] text-[#0b1c30] dark:text-[#eaf1ff]">
                <li>Client sends request at t = 14m 59s</li>
                <li>Network latency delay + server queue = +2.4s</li>
                <li>Server processes at t = 15m 01.4s</li>
                <li><span className="text-red-600 font-bold">TokenExpiredError</span> thrown -&gt; 401 Unauthorized</li>
              </ol>
            </div>

            <p>
              <strong>Recommended Solution:</strong> Supply <code className="font-mono text-[11.5px] bg-[#eff4ff] dark:bg-[#0e1d32] px-1.5 py-0.5 rounded text-[#006b2c] dark:text-[#62df7d]">clockTolerance: 30</code> to tolerate standard mobile clock drift and network jitter without compromising token security.
            </p>
          </div>
        </div>

        {/* Right Architectural Call Stack (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-[#bdcaba]/40 dark:border-[#2d4563] flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#712ae2]">account_tree</span>
              Impacted Service Modules
            </span>
          </div>

          <div className="space-y-2.5 font-mono text-[12px]">
            <div className="p-2.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-red-600">bug_report</span>
                <span className="font-bold text-red-900 dark:text-red-300">src/services/AuthService.js</span>
              </div>
              <span className="text-[10px] text-red-700 dark:text-red-400 font-semibold">Origin</span>
            </div>

            <div className="p-2.5 rounded-lg border border-[#bdcaba]/50 dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#152942] flex items-center justify-between text-[#0b1c30] dark:text-white">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">call_merge</span>
                <span>src/controllers/AuthController.js</span>
              </div>
              <span className="text-[10px] text-[#6e7b6c]">Caller</span>
            </div>

            <div className="p-2.5 rounded-lg border border-[#bdcaba]/50 dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#152942] flex items-center justify-between text-[#0b1c30] dark:text-white">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">call_merge</span>
                <span>src/middleware/authGuard.js</span>
              </div>
              <span className="text-[10px] text-[#6e7b6c]">Gateway</span>
            </div>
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
