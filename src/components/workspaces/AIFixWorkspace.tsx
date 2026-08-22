import React, { useState } from 'react';

interface AIFixProps { repoOwner?: string; repoName?: string; currentBranch?: string; }
export const AIFixWorkspace: React.FC<AIFixProps> = (_props) => {
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testSuitePassed, setTestSuitePassed] = useState(true);
  const [isApplied, setIsApplied] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [clockTolerance, setClockTolerance] = useState(30);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRunTests = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      setIsRunningTests(false);
      setTestSuitePassed(true);
      showToast('All 42 test suites passed successfully with proposed fix!');
    }, 1200);
  };

  const handleApplyFix = () => {
    setIsApplied(true);
    showToast('AI Fix applied to src/services/AuthService.js and committed to branch!');
  };

  const handleReject = () => {
    setIsRejected(true);
    showToast('AI Fix was rejected.');
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto ide-scroll p-6 bg-[#f8f9ff] dark:bg-[#0b1c30] gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#006b2c]/10 dark:bg-[#62df7d]/20 flex items-center justify-center text-[#006b2c] dark:text-[#62df7d]">
            <span className="material-symbols-outlined text-[20px]">magic_button</span>
          </div>
          <h2 className="text-[22px] font-bold text-[#0b1c30] dark:text-white tracking-tight">
            AI Code Fix
          </h2>
          {isApplied && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Applied & Verified
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8]">
          <span className="flex items-center gap-1 font-medium">
            <span className="material-symbols-outlined text-[16px] text-red-500">bug_report</span>
            Issue: #127 Authentication token expiry
          </span>
          <span className="w-1 h-1 rounded-full bg-[#bdcaba]"></span>
          <span className="flex items-center gap-1 font-mono text-[12px] bg-[#eff4ff] dark:bg-[#152942] px-2 py-0.5 rounded border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <span className="material-symbols-outlined text-[14px]">description</span>
            src/services/AuthService.js
          </span>
        </div>
      </div>

      {/* Problem Summary Card */}
      <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-4 shadow-sm flex items-start gap-3">
        <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] mt-0.5 text-[22px]">
          info
        </span>
        <div>
          <h3 className="text-[14px] font-bold text-[#0b1c30] dark:text-white mb-1">
            Issue Detected: Strict JWT Expiration
          </h3>
          <p className="text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8] leading-relaxed">
            The current JWT refresh logic lacks a grace period. Tokens are evaluated strictly against their expiration timestamp, leading to edge cases where network latency causes valid requests to fail with a 401 Unauthorized error right as the token expires. Adding a clock skew tolerance resolves this.
          </p>
        </div>
      </div>

      {/* Split Side-by-Side Diff Viewer */}
      <div className="flex flex-col border border-[#bdcaba] dark:border-[#2d4563] rounded-xl bg-white dark:bg-[#112238] shadow-sm overflow-hidden min-h-[380px]">
        {/* Split Header */}
        <div className="h-10 bg-[#eff4ff] dark:bg-[#0e1d32] border-b border-[#bdcaba] dark:border-[#2d4563] flex items-center px-4 justify-between">
          <div className="flex items-center gap-4 w-1/2 pr-4 border-r border-[#bdcaba] dark:border-[#2d4563]">
            <span className="font-mono text-[12px] font-semibold text-[#6e7b6c] dark:text-[#b0c2d8]">
              Current Code
            </span>
          </div>
          <div className="flex items-center justify-between w-1/2 pl-4">
            <span className="font-mono text-[12px] font-bold text-[#006b2c] dark:text-[#62df7d]">
              Proposed Fix
            </span>
            {isEditing && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#6e7b6c]">Clock Tolerance (s):</span>
                <input
                  type="number"
                  value={clockTolerance}
                  onChange={(e) => setClockTolerance(Number(e.target.value))}
                  className="w-14 px-1.5 py-0.5 bg-white dark:bg-[#152942] border rounded text-[11px] font-mono text-center"
                />
              </div>
            )}
          </div>
        </div>

        {/* Diff Columns */}
        <div className="flex flex-1 overflow-hidden font-mono text-[13px] leading-relaxed">
          {/* Left: Current Code */}
          <div className="w-1/2 border-r border-[#bdcaba] dark:border-[#2d4563] overflow-y-auto bg-white dark:bg-[#0e1d32]">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">42</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">  const verifyToken = (token) =&gt; &#123;</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">43</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">    try &#123;</td>
                </tr>
                <tr className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
                  <td className="w-12 text-right pr-3 text-red-500 select-none border-r border-red-300 dark:border-red-900 py-1">44</td>
                  <td className="pl-4 whitespace-pre py-1 font-semibold">-     return jwt.verify(token, process.env.JWT_SECRET);</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">45</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">    &#125; catch (error) &#123;</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">46</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">      if (error.name === 'TokenExpiredError') &#123;</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">47</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">        throw new Error('Session expired');</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right: Proposed Fix */}
          <div className="w-1/2 overflow-y-auto bg-white dark:bg-[#0e1d32]">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">42</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">  const verifyToken = (token) =&gt; &#123;</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">43</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">    try &#123;</td>
                </tr>
                <tr className="bg-green-50 dark:bg-green-950/40 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <td className="w-12 text-right pr-3 text-emerald-600 select-none border-r border-green-300 dark:border-green-900 py-1">44</td>
                  <td className="pl-4 whitespace-pre py-1">+     return jwt.verify(token, process.env.JWT_SECRET, &#123;</td>
                </tr>
                <tr className="bg-green-50 dark:bg-green-950/40 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <td className="w-12 text-right pr-3 text-emerald-600 select-none border-r border-green-300 dark:border-green-900 py-1">45</td>
                  <td className="pl-4 whitespace-pre py-1">+       clockTolerance: {clockTolerance} // {clockTolerance} seconds grace period</td>
                </tr>
                <tr className="bg-green-50 dark:bg-green-950/40 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <td className="w-12 text-right pr-3 text-emerald-600 select-none border-r border-green-300 dark:border-green-900 py-1">46</td>
                  <td className="pl-4 whitespace-pre py-1">+     &#125;);</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">47</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">    &#125; catch (error) &#123;</td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/30">
                  <td className="w-12 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] py-1">48</td>
                  <td className="pl-4 whitespace-pre py-1 text-[#0b1c30] dark:text-[#eaf1ff]">      if (error.name === 'TokenExpiredError') &#123;</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Panels: Why & Validation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Why This Fix */}
        <div className="md:col-span-2 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 shadow-sm">
          <h4 className="text-[14px] font-bold text-[#0b1c30] dark:text-white mb-2.5 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-[#0051d5]">psychology</span>
            <span>Why This Fix</span>
          </h4>
          <p className="text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8] mb-2 leading-relaxed">
            By explicitly passing <code className="font-mono text-[11.5px] bg-[#eff4ff] dark:bg-[#152942] px-1.5 py-0.5 rounded text-[#006b2c] dark:text-[#62df7d]">clockTolerance: {clockTolerance}</code> to jsonwebtoken's verify method, we allow a {clockTolerance}-second window for network latency and clock drift between client and server.
          </p>
          <p className="text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8]">
            <strong className="text-[#0b1c30] dark:text-white">Impact:</strong> Eliminates false positive 401 errors for users on mobile or slower connections without security regressions.
          </p>
        </div>

        {/* Validation Status */}
        <div className="md:col-span-1 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 shadow-sm flex flex-col justify-center">
          <h4 className="text-[14px] font-bold text-[#0b1c30] dark:text-white mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-[#6e7b6c]">fact_check</span>
            <span>Validation Checklist</span>
          </h4>

          <ul className="flex flex-col gap-2.5 text-[13px]">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[17px] text-[#006b2c] dark:text-[#62df7d]">check_circle</span>
              <span className="text-[#0b1c30] dark:text-white font-medium">Syntax Check</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[17px] text-[#006b2c] dark:text-[#62df7d]">check_circle</span>
              <span className="text-[#0b1c30] dark:text-white font-medium">Type Validation</span>
            </li>
            <li className="flex items-center gap-2">
              {isRunningTests ? (
                <>
                  <span className="material-symbols-outlined text-[17px] text-[#712ae2] animate-spin">progress_activity</span>
                  <span className="text-[#712ae2] font-medium">Running Jest Test Suite...</span>
                </>
              ) : testSuitePassed ? (
                <>
                  <span className="material-symbols-outlined text-[17px] text-[#006b2c] dark:text-[#62df7d]">check_circle</span>
                  <span className="text-[#0b1c30] dark:text-white font-medium">Test Suite (100% Passed)</span>
                </>
              ) : null}
            </li>
          </ul>
        </div>
      </div>

      {/* Footer Actions Bar */}
      <footer className="h-16 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl flex items-center justify-between px-6 gap-3 shrink-0 shadow-sm mt-auto">
        <div className="flex items-center gap-2">
          {isRejected && (
            <span className="text-[12.5px] text-red-600 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">cancel</span> Rejected
            </span>
          )}
          {isApplied && (
            <span className="text-[12.5px] text-emerald-600 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">check_circle</span> Successfully Applied
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReject}
            className="h-9 px-4 rounded-lg font-semibold text-[13px] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors"
          >
            Reject Fix
          </button>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="h-9 px-4 rounded-lg font-semibold text-[13px] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] transition-colors"
          >
            {isEditing ? 'Done Editing' : 'Edit Fix'}
          </button>

          <div className="w-px h-6 bg-[#bdcaba] dark:bg-[#2d4563]"></div>

          <button
            onClick={handleRunTests}
            disabled={isRunningTests}
            className="h-9 px-4 rounded-lg font-semibold text-[13px] bg-[#eff4ff] dark:bg-[#152942] text-[#0b1c30] dark:text-white hover:bg-[#dce9ff] transition-colors flex items-center gap-1.5 border border-[#bdcaba]/50 dark:border-[#2d4563]"
          >
            <span className="material-symbols-outlined text-[16px]">play_arrow</span>
            <span>Run Tests</span>
          </button>

          <button
            onClick={handleApplyFix}
            disabled={isApplied}
            className="h-9 px-6 rounded-lg font-semibold text-[13px] bg-[#16A34A] hover:bg-[#15803d] text-white transition-all shadow-md flex items-center gap-1.5 active:scale-95 disabled:opacity-75"
          >
            <span className="material-symbols-outlined text-[17px]">done_all</span>
            <span>{isApplied ? 'Fix Applied' : 'Apply Fix'}</span>
          </button>
        </div>
      </footer>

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
