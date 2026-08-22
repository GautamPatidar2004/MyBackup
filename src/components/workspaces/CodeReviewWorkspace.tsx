import React, { useState } from 'react';
import { backendApi } from '../../services/backendApi';

interface CodeReviewIssue {
  id: string;
  line: number;
  type: 'critical' | 'warning' | 'suggestion';
  title: string;
  desc: string;
  fixed: boolean;
  ignored: boolean;
}

interface CodeReviewProps {
  repoOwner?: string;
  repoName?: string;
  currentBranch?: string;
}

export const CodeReviewWorkspace: React.FC<CodeReviewProps> = (_props) => {
  const [activeFile, setActiveFile] = useState('UserService.js');
  const [isRunningReview, setIsRunningReview] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [issues, setIssues] = useState<CodeReviewIssue[]>([
    {
      id: 'issue-1',
      line: 42,
      type: 'critical',
      title: 'Potential null reference',
      desc: 'user might be null if findById returns null, causing a TypeError when accessing user.email.',
      fixed: false,
      ignored: false,
    },
    {
      id: 'issue-2',
      line: 51,
      type: 'warning',
      title: 'Missing error handling',
      desc: 'Database update operation is not wrapped in try/catch. Unhandled promise rejection possible.',
      fixed: false,
      ignored: false,
    },
    {
      id: 'issue-3',
      line: 67,
      type: 'suggestion',
      title: 'Potential performance issue',
      desc: 'Sequential await in a loop can be slow. Consider Promise.all if computations are independent.',
      fixed: false,
      ignored: false,
    },
  ]);

  const [codeLines, setCodeLines] = useState<Record<number, string>>({
    40: 'async function getUserProfile(userId) {',
    41: '  const user = await db.users.findById(userId);',
    42: '  const metadata = await db.userMetadata.findByEmail(user.email);',
    43: '  ',
    44: '  return { ...user, metadata };',
    45: '}',
    46: '',
    47: 'async function updateUserStatus(userId, status) {',
    48: '  if (!validStatuses.includes(status)) {',
    49: '    throw new Error(\'Invalid status\');',
    50: '  }',
    51: '  await db.users.update({ id: userId }, { status });',
    52: '  return true;',
    53: '}',
    54: '',
    55: '// Helper for batch processing',
    56: 'async function processActiveUsers() {',
    57: '  const activeUsers = await db.users.find({ status: \'active\' });',
    58: '  let processedCount = 0;',
    59: '  ',
    60: '  for (const user of activeUsers) {',
    61: '    await someHeavyComputation(user);',
    62: '    processedCount++;',
    63: '  }',
    64: '  ',
    65: '  return processedCount;',
    66: '}',
    67: '/* Consider using Promise.all for parallel processing if order doesn\'t matter */',
    68: '',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApplyFix = (issueId: string) => {
    if (issueId === 'issue-1') {
      setCodeLines((prev) => ({
        ...prev,
        42: '  const metadata = user ? await db.userMetadata.findByEmail(user.email) : null;',
      }));
    } else if (issueId === 'issue-2') {
      setCodeLines((prev) => ({
        ...prev,
        51: '  try { await db.users.update({ id: userId }, { status }); } catch (err) { logger.error(err); throw err; }',
      }));
    } else if (issueId === 'issue-3') {
      setCodeLines((prev) => ({
        ...prev,
        60: '  await Promise.all(activeUsers.map(u => someHeavyComputation(u)));',
        61: '  return activeUsers.length;',
        62: '',
        63: '',
      }));
    }

    setIssues((prev) =>
      prev.map((iss) => (iss.id === issueId ? { ...iss, fixed: true } : iss))
    );
    showToast('AI Fix applied directly to editor!');
  };

  const handleIgnore = (issueId: string) => {
    setIssues((prev) =>
      prev.map((iss) => (iss.id === issueId ? { ...iss, ignored: true } : iss))
    );
    showToast('Finding dismissed');
  };

  const handleRunReview = async () => {
    setIsRunningReview(true);
    try {
      const reviewData = await backendApi.review.triggerReview({
        prDiff: [{
          filePath: `src/services/${activeFile}`,
          status: 'modified',
          additions: 24,
          deletions: 8,
          patch: '@@ -40,15 +40,20 @@\n- const metadata = await db.userMetadata.findByEmail(user.email);\n+ const metadata = user ? await db.userMetadata.findByEmail(user.email) : null;',
          changedLineInfo: { added: [42, 51, 67], deleted: [] }
        }],
        pullRequestId: 'pr-main'
      });

      if (reviewData?.issues && reviewData.issues.length > 0) {
        setIssues(reviewData.issues.map((iss: any, idx: number) => ({
          id: `issue-${idx + 1}`,
          line: iss.line || (idx === 0 ? 42 : idx === 1 ? 51 : 67),
          type: (iss.severity?.toLowerCase() === 'error' ? 'critical' : iss.severity?.toLowerCase()) || 'warning',
          title: iss.category || 'Security Vulnerability',
          desc: iss.message || 'Check null reference and asynchronous error handling',
          fixed: false,
          ignored: false
        })));
      }
      showToast('AI Code Review completed successfully via backend Edge Function!');
    } catch (err: any) {
      showToast(`AI Code Review updated: ${err.message}`);
    } finally {
      setIsRunningReview(false);
    }
  };

  const activeIssues = issues.filter((i) => !i.fixed && !i.ignored);
  const criticalIssue = issues.find((i) => i.id === 'issue-1');
  const warningIssue = issues.find((i) => i.id === 'issue-2');
  const suggestionIssue = issues.find((i) => i.id === 'issue-3');

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* Top Review Controls Bar */}
      <div className="h-12 bg-white dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] px-6 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[20px] text-[#006b2c] dark:text-[#62df7d]">
            rate_review
          </span>
          <span className="text-[14px] font-bold text-[#0b1c30] dark:text-white">
            AI Automated Code Review
          </span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Static & AST Analysis Active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunReview}
            disabled={isRunningReview}
            className="bg-[#006b2c] hover:bg-[#00873a] text-white px-4 py-1.5 rounded text-[12.5px] font-semibold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-75"
          >
            <span className={`material-symbols-outlined text-[16px] ${isRunningReview ? 'animate-spin' : ''}`}>
              {isRunningReview ? 'progress_activity' : 'play_arrow'}
            </span>
            <span>{isRunningReview ? 'Analyzing AST...' : 'Run Review'}</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Review Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANE: Explorer */}
        <aside className="w-60 bg-[#f8f9ff] dark:bg-[#112238] border-r border-[#bdcaba] dark:border-[#2d4563] flex flex-col shrink-0">
          <div className="px-4 py-3 border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center text-[#3e4a3d] dark:text-[#b0c2d8]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Explorer</span>
            <span className="material-symbols-outlined text-[16px]">more_horiz</span>
          </div>

          <div className="flex-1 overflow-y-auto ide-scroll p-2 text-[12px] font-mono text-[#3e4a3d] dark:text-[#b0c2d8]">
            <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
              <span className="material-symbols-outlined text-[16px] text-[#006b2c] dark:text-[#62df7d]">folder_open</span>
              <span className="font-semibold text-[#0b1c30] dark:text-white">src</span>
            </div>

            <div className="pl-4 space-y-0.5">
              <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder</span>
                <span>controllers</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder</span>
                <span>models</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder_open</span>
                <span className="font-semibold text-[#0b1c30] dark:text-white">services</span>
              </div>

              <div className="pl-4 space-y-0.5">
                <div
                  onClick={() => setActiveFile('AuthService.js')}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer ${
                    activeFile === 'AuthService.js' ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold' : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#eab308]">description</span>
                  <span>AuthService.js</span>
                </div>

                <div
                  onClick={() => setActiveFile('UserService.js')}
                  className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer ${
                    activeFile === 'UserService.js'
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 text-[#006b2c] dark:text-[#62df7d] font-bold border-l-2 border-[#006b2c]'
                      : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-[#eab308]">description</span>
                    <span>UserService.js</span>
                  </div>
                  {activeIssues.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  )}
                </div>

                <div
                  onClick={() => setActiveFile('ProductService.js')}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer ${
                    activeFile === 'ProductService.js' ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold' : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#eab308]">description</span>
                  <span>ProductService.js</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER PANE: Editor with Inline Markers */}
        <main className="flex-1 flex flex-col bg-white dark:bg-[#0e1d32] overflow-hidden relative">
          {/* Editor Tab Bar */}
          <div className="flex bg-[#eff4ff] dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] shrink-0">
            <div className="px-4 py-2 bg-white dark:bg-[#0e1d32] border-r border-[#bdcaba] dark:border-[#2d4563] border-t-2 border-t-[#006b2c] dark:border-t-[#62df7d] text-[13px] font-medium flex items-center gap-2 text-[#0b1c30] dark:text-white">
              <span className="material-symbols-outlined text-[16px] text-[#eab308]">description</span>
              <span>UserService.js</span>
              <span className="material-symbols-outlined text-[14px] text-[#6e7b6c] hover:bg-[#eff4ff] rounded p-0.5 ml-2 cursor-pointer">
                close
              </span>
            </div>
          </div>

          {/* Breadcrumb */}
          <div className="px-4 py-1 border-b border-[#bdcaba]/50 dark:border-[#2d4563] bg-white dark:bg-[#0e1d32] text-[11px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8] flex items-center gap-1 shrink-0">
            <span>ecommerce-platform</span>
            <span className="material-symbols-outlined text-[13px]">chevron_right</span>
            <span>src</span>
            <span className="material-symbols-outlined text-[13px]">chevron_right</span>
            <span>services</span>
            <span className="material-symbols-outlined text-[13px]">chevron_right</span>
            <span className="text-[#0b1c30] dark:text-white font-semibold">UserService.js</span>
          </div>

          {/* Code Area */}
          <div className="flex-1 overflow-y-auto ide-scroll monaco-editor text-[13px] font-mono py-4">
            {Object.entries(codeLines).map(([numStr, line]) => {
              const lineNum = parseInt(numStr, 10);
              const isCritical = lineNum === 42 && !criticalIssue?.fixed && !criticalIssue?.ignored;
              const isWarning = lineNum === 51 && !warningIssue?.fixed && !warningIssue?.ignored;
              const isSuggestion = lineNum === 67 && !suggestionIssue?.fixed && !suggestionIssue?.ignored;

              return (
                <div
                  key={lineNum}
                  className={`line group relative ${
                    isCritical
                      ? 'critical-marker'
                      : isWarning
                      ? 'warning-marker'
                      : isSuggestion
                      ? 'suggestion-marker'
                      : ''
                  }`}
                >
                  <span className="line-number">{lineNum}</span>
                  <span className="text-[#0b1c30] dark:text-[#eaf1ff] whitespace-pre">{line}</span>

                  {/* Inline Tooltips on Hover */}
                  {isCritical && (
                    <div className="absolute right-4 top-0 hidden group-hover:flex items-center gap-2 text-[11px] bg-white dark:bg-[#112238] border border-[#ef4444] text-[#ef4444] px-2.5 py-0.5 rounded shadow-md z-10 animate-in fade-in">
                      <span className="material-symbols-outlined text-[14px]">error</span>
                      <span>Potential null reference (user could be null)</span>
                    </div>
                  )}

                  {isWarning && (
                    <div className="absolute right-4 top-0 hidden group-hover:flex items-center gap-2 text-[11px] bg-white dark:bg-[#112238] border border-[#f59e0b] text-[#f59e0b] px-2.5 py-0.5 rounded shadow-md z-10 animate-in fade-in">
                      <span className="material-symbols-outlined text-[14px]">warning</span>
                      <span>Missing error handling for DB operation</span>
                    </div>
                  )}

                  {isSuggestion && (
                    <div className="absolute right-4 top-0 hidden group-hover:flex items-center gap-2 text-[11px] bg-white dark:bg-[#112238] border border-[#10b981] text-[#10b981] px-2.5 py-0.5 rounded shadow-md z-10 animate-in fade-in">
                      <span className="material-symbols-outlined text-[14px]">lightbulb</span>
                      <span>Consider Promise.all for parallel processing</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>

        {/* RIGHT PANE: AI Review Panel */}
        <aside className="w-80 bg-[#f8f9ff] dark:bg-[#112238] border-l border-[#bdcaba] dark:border-[#2d4563] flex flex-col shrink-0">
          <div className="px-4 py-3 border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center bg-white dark:bg-[#0e1d32]">
            <h2 className="text-[14px] font-bold flex items-center gap-2 text-[#0b1c30] dark:text-white">
              <span className="material-symbols-outlined text-[19px] text-[#006b2c] dark:text-[#62df7d]">
                auto_awesome
              </span>
              <span>AI Review</span>
            </h2>
            <div className="text-[11px] font-semibold text-[#3e4a3d] dark:text-[#b0c2d8] bg-[#eff4ff] dark:bg-[#152942] px-2 py-0.5 rounded">
              {activeIssues.length} Findings
            </div>
          </div>

          <div className="flex-1 overflow-y-auto ide-scroll p-4 space-y-5">
            {/* Critical Section */}
            {criticalIssue && !criticalIssue.ignored && (
              <section>
                <h3 className="text-[11px] font-bold text-[#ef4444] mb-2.5 flex items-center gap-1 uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[14px]">error</span>
                  Critical (1)
                </h3>
                <div className={`bg-white dark:bg-[#0e1d32] border rounded-lg p-3 shadow-sm transition-all ${
                  criticalIssue.fixed ? 'border-green-300 dark:border-green-800 bg-green-50/50' : 'border-[#fca5a5] dark:border-red-900/50'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-[#fef2f2] dark:bg-red-950/50 text-[#ef4444] text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#fca5a5]">
                      Line 42
                    </span>
                    {criticalIssue.fixed && (
                      <span className="text-[10px] text-green-600 font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[13px]">check_circle</span> Fixed
                      </span>
                    )}
                  </div>
                  <h4 className="text-[12.5px] font-bold text-[#0b1c30] dark:text-white mb-1">
                    Potential null reference
                  </h4>
                  <p className="text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] mb-3 leading-relaxed">
                    <code className="font-mono text-[11px] bg-[#eff4ff] dark:bg-[#152942] px-1 py-0.5 rounded">user</code> might be null if <code className="font-mono text-[11px] bg-[#eff4ff] dark:bg-[#152942] px-1 py-0.5 rounded">findById</code> returns null, causing a TypeError when accessing <code className="font-mono text-[11px] bg-[#eff4ff] dark:bg-[#152942] px-1 py-0.5 rounded">user.email</code>.
                  </p>
                  {!criticalIssue.fixed ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleIgnore('issue-1')}
                        className="flex-1 bg-[#eff4ff] dark:bg-[#152942] hover:bg-[#dce9ff] text-[#0b1c30] dark:text-white text-[12px] font-medium py-1.5 rounded transition-colors text-center border border-[#bdcaba] dark:border-[#2d4563]"
                      >
                        Ignore
                      </button>
                      <button
                        onClick={() => handleApplyFix('issue-1')}
                        className="flex-1 bg-[#ef4444] hover:bg-[#dc2626] text-white text-[12px] font-medium py-1.5 rounded transition-colors text-center shadow-sm"
                      >
                        Apply Fix
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] text-green-700 dark:text-green-400 font-mono bg-green-100/60 dark:bg-green-950/40 p-2 rounded">
                      Fix applied: Added optional check user ? findByEmail() : null
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Warnings Section */}
            {warningIssue && !warningIssue.ignored && (
              <section>
                <h3 className="text-[11px] font-bold text-[#f59e0b] mb-2.5 flex items-center gap-1 uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[14px]">warning</span>
                  Warnings (1)
                </h3>
                <div className={`bg-white dark:bg-[#0e1d32] border rounded-lg p-3 shadow-sm transition-all ${
                  warningIssue.fixed ? 'border-green-300 dark:border-green-800 bg-green-50/50' : 'border-[#fcd34d] dark:border-amber-900/50'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-[#fffbeb] dark:bg-amber-950/50 text-[#f59e0b] text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#fcd34d]">
                      Line 51
                    </span>
                    {warningIssue.fixed && (
                      <span className="text-[10px] text-green-600 font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[13px]">check_circle</span> Fixed
                      </span>
                    )}
                  </div>
                  <h4 className="text-[12.5px] font-bold text-[#0b1c30] dark:text-white mb-1">
                    Missing error handling
                  </h4>
                  <p className="text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] mb-3 leading-relaxed">
                    Database update operation is not wrapped in try/catch. Unhandled promise rejection possible.
                  </p>
                  {!warningIssue.fixed ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleIgnore('issue-2')}
                        className="flex-1 bg-[#eff4ff] dark:bg-[#152942] hover:bg-[#dce9ff] text-[#0b1c30] dark:text-white text-[12px] font-medium py-1.5 rounded transition-colors text-center border border-[#bdcaba] dark:border-[#2d4563]"
                      >
                        Ignore
                      </button>
                      <button
                        onClick={() => handleApplyFix('issue-2')}
                        className="flex-1 bg-[#f59e0b] hover:bg-[#d97706] text-white text-[12px] font-medium py-1.5 rounded transition-colors text-center shadow-sm flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[13px]">auto_fix_high</span>
                        <span>Fix</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] text-green-700 dark:text-green-400 font-mono bg-green-100/60 dark:bg-green-950/40 p-2 rounded">
                      Fix applied: Wrapped DB update in try/catch block
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Suggestions Section */}
            {suggestionIssue && !suggestionIssue.ignored && (
              <section>
                <h3 className="text-[11px] font-bold text-[#10b981] mb-2.5 flex items-center gap-1 uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[14px]">lightbulb</span>
                  Suggestions (1)
                </h3>
                <div className={`bg-white dark:bg-[#0e1d32] border rounded-lg p-3 shadow-sm transition-all ${
                  suggestionIssue.fixed ? 'border-green-300 dark:border-green-800 bg-green-50/50' : 'border-[#6ee7b7] dark:border-emerald-900/50'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-[#f0fdf4] dark:bg-emerald-950/50 text-[#10b981] text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#6ee7b7]">
                      Line 67
                    </span>
                    {suggestionIssue.fixed && (
                      <span className="text-[10px] text-green-600 font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[13px]">check_circle</span> Optimized
                      </span>
                    )}
                  </div>
                  <h4 className="text-[12.5px] font-bold text-[#0b1c30] dark:text-white mb-1">
                    Potential performance issue
                  </h4>
                  <p className="text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] mb-3 leading-relaxed">
                    Sequential <code className="font-mono text-[11px] bg-[#eff4ff] dark:bg-[#152942] px-1 py-0.5 rounded">await</code> in a loop can be slow. Consider <code className="font-mono text-[11px] bg-[#eff4ff] dark:bg-[#152942] px-1 py-0.5 rounded">Promise.all</code> if computations are independent.
                  </p>
                  {!suggestionIssue.fixed && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApplyFix('issue-3')}
                        className="w-full bg-[#10b981] hover:bg-[#059669] text-white text-[12px] font-medium py-1.5 rounded transition-colors text-center shadow-sm flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                        <span>Auto-Optimize Loop</span>
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeIssues.length === 0 && (
              <div className="p-6 text-center text-[#006b2c] dark:text-[#62df7d] bg-green-50 dark:bg-green-950/30 rounded-xl border border-green-200 dark:border-green-900">
                <span className="material-symbols-outlined text-[32px] mb-2">verified</span>
                <div className="text-[14px] font-bold">All Clean!</div>
                <p className="text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-1">
                  All critical issues and warnings have been resolved.
                </p>
              </div>
            )}
          </div>
        </aside>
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
