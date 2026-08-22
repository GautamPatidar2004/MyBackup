import React, { useState } from 'react';

export const CICDWorkspace: React.FC = () => {
  const [activeStep, setActiveStep] = useState<string>('Integration Tests');
  const [pipelineStatus, setPipelineStatus] = useState<'failed' | 'fixed' | 'running'>('failed');
  const [isFixing, setIsFixing] = useState(false);
  const [showExplainModal, setShowExplainModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerateFix = () => {
    setIsFixing(true);
    setTimeout(() => {
      setIsFixing(false);
      setPipelineStatus('fixed');
      showToast('Fixed workflow: DATABASE_URL injected from GitHub Secrets. Pipeline now passing!');
    }, 1200);
  };

  const handleRerun = () => {
    setPipelineStatus('running');
    setTimeout(() => {
      setPipelineStatus('fixed');
      showToast('All 7 pipeline stages executed and verified successfully!');
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* CI/CD Header */}
      <div className="h-14 border-b border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] flex items-center justify-between px-6 shrink-0 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[17px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#006b2c] dark:text-[#62df7d]">
              alt_route
            </span>
            <span>CI/CD Pipeline</span>
          </h2>

          <div className="h-4 w-px bg-[#bdcaba] dark:bg-[#2d4563]"></div>

          <div className="flex items-center gap-1.5 text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8]">
            <span className="font-semibold text-[#0b1c30] dark:text-white">ecommerce-platform</span>
            <span>/</span>
            <span>production-deploy</span>
          </div>

          <div className="h-4 w-px bg-[#bdcaba] dark:bg-[#2d4563]"></div>

          <div className="flex items-center gap-1 text-[11px] font-mono bg-[#eff4ff] dark:bg-[#152942] px-2.5 py-0.5 rounded-full border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <span className="material-symbols-outlined text-[13px]">call_split</span>
            <span>main</span>
          </div>

          {/* Status badge */}
          {pipelineStatus === 'failed' && (
            <div className="bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-md flex items-center gap-1.5 border border-red-200 dark:border-red-900 animate-pulse">
              <div className="w-2 h-2 rounded-full bg-red-600"></div>
              <span>FAILED</span>
            </div>
          )}

          {pipelineStatus === 'fixed' && (
            <div className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-md flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-900">
              <div className="w-2 h-2 rounded-full bg-emerald-600"></div>
              <span>PASSED (100%)</span>
            </div>
          )}

          {pipelineStatus === 'running' && (
            <div className="bg-blue-100 text-blue-800 text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-md flex items-center gap-1.5 border border-blue-200">
              <span className="material-symbols-outlined text-[14px] animate-spin">progress_activity</span>
              <span>RUNNING...</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRerun}
            title="Re-run Pipeline"
            className="p-1.5 text-[#3e4a3d] dark:text-[#b0c2d8] hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg transition-colors flex items-center gap-1 text-[12px] font-medium"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            <span>Re-run</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto ide-scroll p-6 flex flex-col gap-6">
        {/* Pipeline Visualization Card */}
        <section className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 shadow-sm overflow-x-auto">
          <div className="flex justify-between items-center relative w-full min-w-[700px] px-6">
            {/* Step 1: Checkout */}
            <div
              onClick={() => setActiveStep('checkout')}
              className="flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-full bg-[#006b2c] text-white flex items-center justify-center border-2 border-[#7ffc97] z-10 shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">check</span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#0b1c30] dark:text-white">Checkout</span>
              <div className="pipeline-line left-1/2 w-[calc(100%+48px)]"></div>
            </div>

            {/* Step 2: Install Dependencies */}
            <div
              onClick={() => setActiveStep('install')}
              className="flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-full bg-[#006b2c] text-white flex items-center justify-center border-2 border-[#7ffc97] z-10 shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">check</span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#0b1c30] dark:text-white">Install Deps</span>
              <div className="pipeline-line left-1/2 w-[calc(100%+48px)]"></div>
            </div>

            {/* Step 3: Lint */}
            <div
              onClick={() => setActiveStep('lint')}
              className="flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-full bg-[#006b2c] text-white flex items-center justify-center border-2 border-[#7ffc97] z-10 shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">check</span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#0b1c30] dark:text-white">Lint</span>
              <div className="pipeline-line left-1/2 w-[calc(100%+48px)]"></div>
            </div>

            {/* Step 4: Unit Tests */}
            <div
              onClick={() => setActiveStep('unit')}
              className="flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-full bg-[#006b2c] text-white flex items-center justify-center border-2 border-[#7ffc97] z-10 shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">check</span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#0b1c30] dark:text-white">Unit Tests</span>
              <div className={`pipeline-line left-1/2 w-[calc(100%+48px)] ${pipelineStatus === 'failed' ? 'bg-red-300 dark:bg-red-900' : ''}`}></div>
            </div>

            {/* Step 5: Integration Tests (Failed or Passed) */}
            <div
              onClick={() => setActiveStep('integration')}
              className="flex flex-col items-center gap-2 relative pipeline-node w-28 cursor-pointer group"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 z-10 shadow-md group-hover:scale-110 transition-transform ${
                  pipelineStatus === 'failed'
                    ? 'bg-[#ba1a1a] text-white border-red-300 animate-pulse-glow'
                    : 'bg-[#006b2c] text-white border-[#7ffc97]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {pipelineStatus === 'failed' ? 'close' : 'check'}
                </span>
              </div>
              <span
                className={`text-[11px] font-bold text-center ${
                  pipelineStatus === 'failed' ? 'text-red-600 dark:text-red-400' : 'text-[#0b1c30] dark:text-white'
                }`}
              >
                Integration Tests
              </span>
              <div className="pipeline-line left-1/2 w-[calc(100%+48px)] border-dashed border-t-2 bg-transparent h-0"></div>
            </div>

            {/* Step 6: Build */}
            <div
              onClick={() => setActiveStep('build')}
              className={`flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group ${
                pipelineStatus === 'failed' ? 'opacity-50' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 z-10 ${
                  pipelineStatus === 'fixed'
                    ? 'bg-[#006b2c] text-white border-[#7ffc97]'
                    : 'bg-[#dce9ff] dark:bg-[#152942] text-[#3e4a3d] dark:text-[#b0c2d8] border-[#bdcaba]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {pipelineStatus === 'fixed' ? 'check' : 'package_2'}
                </span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#3e4a3d] dark:text-[#b0c2d8]">Build</span>
              <div className="pipeline-line left-1/2 w-[calc(100%+48px)] border-dashed border-t-2 bg-transparent h-0"></div>
            </div>

            {/* Step 7: Deploy */}
            <div
              onClick={() => setActiveStep('deploy')}
              className={`flex flex-col items-center gap-2 relative pipeline-node w-24 cursor-pointer group ${
                pipelineStatus === 'failed' ? 'opacity-50' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 z-10 ${
                  pipelineStatus === 'fixed'
                    ? 'bg-[#006b2c] text-white border-[#7ffc97]'
                    : 'bg-[#dce9ff] dark:bg-[#152942] text-[#3e4a3d] dark:text-[#b0c2d8] border-[#bdcaba]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {pipelineStatus === 'fixed' ? 'check' : 'rocket_launch'}
                </span>
              </div>
              <span className="text-[11px] font-bold text-center text-[#3e4a3d] dark:text-[#b0c2d8]">Deploy</span>
            </div>
          </div>
        </section>

        {/* 2-Column Split: Logs & AI Failure Analysis */}
        <div className="flex-1 grid grid-cols-12 gap-6 min-h-[420px]">
          {/* Terminal Logs (8 cols) */}
          <section className="col-span-12 lg:col-span-8 bg-[#0b1c30] rounded-xl border border-[#2d4563] overflow-hidden flex flex-col shadow-xl">
            <div className="bg-[#152942] border-b border-[#2d4563] px-4 py-2.5 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-2 font-mono text-[12.5px]">
                <span className="material-symbols-outlined text-[18px] text-[#62df7d]">terminal</span>
                <span className="font-semibold">{activeStep} - Execution Trace</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => showToast('Terminal logs copied')}
                  className="text-[#b0c2d8] hover:text-white p-1 rounded"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto ide-scroll p-4 font-mono text-[12.5px] text-[#d3e4fe] leading-relaxed space-y-1">
              <div className="flex">
                <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">1</div>
                <div className="flex-1">&gt; jest --config jest.integration.config.js</div>
              </div>
              <div className="flex">
                <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">2</div>
                <div className="flex-1 text-[#b0c2d8]">Running integration test suite with Postgres container...</div>
              </div>
              <div className="flex">
                <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">3</div>
                <div className="flex-1 text-[#62df7d]">PASS tests/auth.integration.test.ts (2.4s)</div>
              </div>
              <div className="flex">
                <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">4</div>
                <div className="flex-1 text-[#62df7d]">PASS tests/user-profile.integration.test.ts (1.8s)</div>
              </div>

              {pipelineStatus === 'failed' ? (
                <>
                  <div className="flex bg-[#ba1a1a]/20 border-l-2 border-[#ba1a1a]">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">5</div>
                    <div className="flex-1 text-[#ffdad6] font-bold">FAIL tests/checkout.integration.test.ts (5.1s)</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">6</div>
                    <div className="flex-1 pl-3 text-[#ff8080]">  ● Checkout Flow › should successfully process an order</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">7</div>
                    <div className="flex-1 pl-3 text-red-300 font-bold">    PrismaClientInitializationError:</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">8</div>
                    <div className="flex-1 pl-3 text-red-300">    Error: Connection failed to postgres://localhost:5432</div>
                  </div>
                  <div className="flex bg-[#ba1a1a]/30">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">9</div>
                    <div className="flex-1 pl-3 text-red-200 font-bold">    DATABASE_URL is not defined in the environment.</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">10</div>
                    <div className="flex-1 pl-3 text-[#5c7490]">      at PrismaClient._getDmmf (node_modules/@prisma/client/runtime/library.js:122:15)</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">11</div>
                    <div className="flex-1 pl-3 text-[#5c7490]">      at Object.&lt;anonymous&gt; (tests/checkout.integration.test.ts:14:22)</div>
                  </div>
                  <div className="flex mt-2">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">12</div>
                    <div className="flex-1 text-red-400 font-bold">Test Suites: 1 failed, 2 passed, 3 total</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">13</div>
                    <div className="flex-1 text-red-400">Error: Process completed with exit code 1.</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex bg-[#006b2c]/20 border-l-2 border-[#62df7d]">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">5</div>
                    <div className="flex-1 text-[#62df7d] font-bold">PASS tests/checkout.integration.test.ts (2.9s)</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">6</div>
                    <div className="flex-1 text-[#62df7d] font-bold">Test Suites: 3 passed, 3 total</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">7</div>
                    <div className="flex-1 text-[#62df7d]">Tests: 18 passed, 18 total</div>
                  </div>
                  <div className="flex">
                    <div className="w-8 text-[#5c7490] select-none text-right pr-3 border-r border-[#2d4563] mr-3">8</div>
                    <div className="flex-1 text-[#62df7d]">Process completed successfully with exit code 0.</div>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* AI Failure Analysis Panel (4 cols) */}
          <section className="col-span-12 lg:col-span-4 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl flex flex-col shadow-sm">
            <div className="p-4 border-b border-[#bdcaba] dark:border-[#2d4563] flex items-center gap-2 bg-[#eff4ff] dark:bg-[#0e1d32] rounded-t-xl">
              <span className="material-symbols-outlined text-[20px] text-[#712ae2]">memory</span>
              <h3 className="text-[14px] font-bold text-[#0b1c30] dark:text-white">AI Failure Analysis</h3>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-4 overflow-y-auto ide-scroll text-[13px]">
              <div>
                <p className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Root Cause</p>
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-2.5">
                  <p className="font-mono text-[12px] text-red-700 dark:text-red-300 font-semibold">
                    DATABASE_URL environment variable is missing in CI runner.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <p className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Affected Step</p>
                  <div className="flex items-center gap-1.5 font-semibold text-[#0b1c30] dark:text-white">
                    <span className="material-symbols-outlined text-[16px] text-red-500">close</span>
                    <span>Integration Tests</span>
                  </div>
                </div>

                <div className="flex-1">
                  <p className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Confidence</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-[#eff4ff] dark:bg-[#152942] rounded-full overflow-hidden">
                      <div className="h-full bg-[#006b2c] dark:bg-[#62df7d] w-[96%]"></div>
                    </div>
                    <span className="font-mono text-[12px] font-bold text-[#006b2c] dark:text-[#62df7d]">96%</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Recommended Fix</p>
                <div className="bg-[#eff4ff] dark:bg-[#152942] border border-[#bdcaba]/60 dark:border-[#2d4563] rounded-lg p-3 text-[#3e4a3d] dark:text-[#b0c2d8]">
                  <p className="text-[12px] mb-2 leading-relaxed">
                    Inject <code className="bg-white dark:bg-[#0b1c30] px-1 rounded font-mono text-[11px] text-[#006b2c] dark:text-[#62df7d]">DATABASE_URL</code> into the workflow job step from GitHub Secrets.
                  </p>
                  <div className="p-2.5 bg-[#0b1c30] rounded border border-[#2d4563]">
                    <pre className="font-mono text-[11.5px] text-[#d3e4fe]"><code>env:
  DATABASE_URL: ${`{{ secrets.DATABASE_URL }}`}</code></pre>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32] rounded-b-xl flex flex-col gap-2 shrink-0">
              <button
                onClick={handleGenerateFix}
                disabled={isFixing || pipelineStatus === 'fixed'}
                className="w-full h-10 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg flex items-center justify-center gap-2 font-semibold text-[13px] transition-all shadow-md active:scale-95 disabled:opacity-70"
              >
                <span className={`material-symbols-outlined text-[18px] ${isFixing ? 'animate-spin' : ''}`}>
                  {isFixing ? 'progress_activity' : 'build'}
                </span>
                <span>{pipelineStatus === 'fixed' ? 'Fix Injected & Verified' : isFixing ? 'Applying Workflow Patch...' : 'Generate & Apply Fix'}</span>
              </button>

              <button
                onClick={() => setShowExplainModal(true)}
                className="w-full h-9 border border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] text-[#0b1c30] dark:text-white rounded-lg flex items-center justify-center gap-2 font-semibold text-[12.5px] hover:bg-[#eff4ff] transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">psychology</span>
                <span>Explain Root Cause</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Explain Failure Modal */}
      {showExplainModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#112238] max-w-xl w-full rounded-xl border border-[#bdcaba] dark:border-[#2d4563] shadow-2xl p-6 relative">
            <button
              onClick={() => setShowExplainModal(false)}
              className="absolute right-4 top-4 text-[#6e7b6c] hover:text-[#0b1c30] dark:hover:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex items-center gap-2 mb-3 text-[#712ae2]">
              <span className="material-symbols-outlined text-[24px]">psychology</span>
              <h3 className="text-[17px] font-bold text-[#0b1c30] dark:text-white">Detailed Root Cause Analysis</h3>
            </div>
            <p className="text-[13px] text-[#3e4a3d] dark:text-[#b0c2d8] leading-relaxed mb-4">
              During the <code>Integration Tests</code> step, the Prisma ORM client attempted to initialize connections to the PostgreSQL database on <code>localhost:5432</code>. Because the CI runner runs in an isolated VM environment without local ambient variables, <code>process.env.DATABASE_URL</code> resolved to undefined, resulting in an unhandled <code>PrismaClientInitializationError</code>.
            </p>
            <div className="bg-[#0b1c30] p-3 rounded-lg text-[#d3e4fe] font-mono text-[12px] mb-4">
              <div>// .github/workflows/deploy.yml (Fixed)</div>
              <div className="text-[#62df7d]">+ - name: Run Integration Tests</div>
              <div className="text-[#62df7d]">+   env:</div>
              <div className="text-[#62df7d]">+     DATABASE_URL: ${`{{ secrets.TEST_DATABASE_URL }}`}</div>
              <div className="text-[#62df7d]">+   run: npm run test:integration</div>
            </div>
            <button
              onClick={() => setShowExplainModal(false)}
              className="w-full py-2 bg-[#006b2c] text-white font-semibold rounded-lg text-[13px]"
            >
              Got it, close explanation
            </button>
          </div>
        </div>
      )}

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
