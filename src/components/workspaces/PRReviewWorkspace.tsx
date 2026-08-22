import React, { useState } from 'react';

interface PRItem {
  id: number;
  title: string;
  branch: string;
  status: 'open' | 'merged' | 'closed';
  time: string;
  author: string;
  additions: number;
  deletions: number;
}

export const PRReviewWorkspace: React.FC = () => {
  const [selectedPrId, setSelectedPrId] = useState<number>(42);
  const [activeTab, setActiveTab] = useState<'overview' | 'files' | 'ai-review'>('ai-review');
  const [searchQuery, setSearchQuery] = useState('');
  const [isApproved, setIsApproved] = useState(false);
  const [appliedFixes, setAppliedFixes] = useState<Record<string, boolean>>({});
  const [dismissedComments, setDismissedComments] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const prList: PRItem[] = [
    {
      id: 42,
      title: 'Add payment integration',
      branch: 'feature/payment',
      status: 'open',
      time: '2 hrs ago',
      author: '@jdoe',
      additions: 342,
      deletions: 87,
    },
    {
      id: 41,
      title: 'Fix authentication token expiry',
      branch: 'fix/auth-expiry',
      status: 'merged',
      time: '2 days ago',
      author: '@alex',
      additions: 45,
      deletions: 12,
    },
    {
      id: 39,
      title: 'Update profile API & cache',
      branch: 'feature/profile-v2',
      status: 'merged',
      time: '5 days ago',
      author: '@sarah',
      additions: 189,
      deletions: 54,
    },
    {
      id: 38,
      title: 'Add Redis cluster healthcheck',
      branch: 'chore/redis-health',
      status: 'merged',
      time: '1 week ago',
      author: '@dev',
      additions: 76,
      deletions: 4,
    },
  ];

  const selectedPr = prList.find((p) => p.id === selectedPrId) || prList[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApplyFix = (commentKey: string, fixName: string) => {
    setAppliedFixes((prev) => ({ ...prev, [commentKey]: true }));
    showToast(`Applied fix: ${fixName}`);
  };

  const handleDismiss = (commentKey: string) => {
    setDismissedComments((prev) => ({ ...prev, [commentKey]: true }));
    showToast('AI Review comment dismissed');
  };

  const handleApprove = () => {
    setIsApproved(true);
    showToast(`Pull Request #${selectedPr.id} has been Approved!`);
  };

  const filteredPrs = prList.filter((pr) =>
    pr.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pr.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `#${pr.id}`.includes(searchQuery)
  );

  return (
    <div className="flex-1 flex overflow-hidden h-full bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* LEFT COLUMN: PR List (300px) */}
      <div className="w-72 lg:w-80 border-r border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] flex flex-col shrink-0">
        <div className="p-3.5 border-b border-[#bdcaba] dark:border-[#2d4563]">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7b6c] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#f8f9ff] dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] rounded-md text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
              placeholder="Search pull requests..."
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto ide-scroll divide-y divide-[#bdcaba]/30 dark:divide-[#2d4563]">
          {filteredPrs.map((pr) => {
            const isSelected = selectedPrId === pr.id;
            return (
              <div
                key={pr.id}
                onClick={() => setSelectedPrId(pr.id)}
                className={`p-4 cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#006b2c]/5 dark:bg-[#62df7d]/10 border-l-4 border-l-[#006b2c] dark:border-l-[#62df7d]'
                    : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <span className="font-semibold text-[13.5px] text-[#0b1c30] dark:text-white leading-snug">
                    {pr.title}
                  </span>
                  <span className="font-mono text-[12px] text-[#6e7b6c] font-medium ml-2 shrink-0">
                    #{pr.id}
                  </span>
                </div>

                <p className="text-[12px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8] truncate">
                  {pr.branch}
                </p>

                <div className="flex items-center justify-between mt-2.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      pr.status === 'open'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                    }`}
                  >
                    {pr.status}
                  </span>

                  <span className="text-[11px] text-[#6e7b6c]">
                    {pr.time} by {pr.author}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: PR Workspace */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#f8f9ff] dark:bg-[#0b1c30]">
        {/* Workspace Header */}
        <div className="bg-white dark:bg-[#112238] p-5 border-b border-[#bdcaba] dark:border-[#2d4563] shrink-0 shadow-sm">
          <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
            <div>
              <h2 className="text-[20px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2.5">
                <span>{selectedPr.title}</span>
                <span className="font-mono text-[16px] text-[#6e7b6c] font-normal">#{selectedPr.id}</span>
              </h2>

              <div className="flex flex-wrap items-center gap-4 mt-2 text-[12.5px] text-[#3e4a3d] dark:text-[#b0c2d8]">
                <span className="flex items-center gap-1 font-medium">
                  <span className="material-symbols-outlined text-[16px]">person</span> {selectedPr.author}
                </span>
                <span className="flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-[16px]">call_split</span> {selectedPr.branch}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  {selectedPr.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => showToast('Review options configured: Strict OWASP & AST')}
                className="px-3 py-1.5 border border-[#bdcaba] dark:border-[#2d4563] rounded-md text-[13px] hover:bg-[#eff4ff] dark:hover:bg-[#152942] text-[#0b1c30] dark:text-white font-medium transition-colors"
              >
                Review Options
              </button>
              <button
                onClick={handleApprove}
                disabled={isApproved}
                className={`px-4 py-1.5 rounded-md text-[13px] font-semibold transition-all shadow-sm flex items-center gap-1.5 ${
                  isApproved
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-[#006b2c] hover:bg-[#00873a] text-white active:scale-95'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">
                  {isApproved ? 'verified' : 'thumb_up'}
                </span>
                <span>{isApproved ? 'PR Approved' : 'Approve PR'}</span>
              </button>
            </div>
          </div>

          {/* Sub-Tabs & Diff Stats */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex gap-1 border-b border-[#bdcaba]/30 dark:border-[#2d4563] w-full">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2 text-[13px] font-medium border-b-2 transition-colors ${
                  activeTab === 'overview'
                    ? 'border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                Overview
              </button>

              <button
                onClick={() => setActiveTab('files')}
                className={`px-4 py-2 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'files'
                    ? 'border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                <span>Files Changed</span>
                <span className="px-1.5 py-0.5 bg-[#eff4ff] dark:bg-[#152942] rounded text-[10px]">7</span>
              </button>

              <button
                onClick={() => setActiveTab('ai-review')}
                className={`px-4 py-2 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'ai-review'
                    ? 'border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">magic_button</span>
                <span>AI Review</span>
              </button>
            </div>

            <div className="flex gap-3 font-mono text-[12px] whitespace-nowrap ml-4">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{selectedPr.additions}</span>
              <span className="text-red-600 dark:text-red-400 font-bold">-{selectedPr.deletions}</span>
            </div>
          </div>
        </div>

        {/* AI Review Content Area */}
        <div className="flex-1 overflow-y-auto ide-scroll p-6 flex flex-col lg:flex-row gap-6">
          {/* Main Diff Viewer Box */}
          <div className="flex-1 bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-[#eff4ff] dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex justify-between items-center">
              <span className="font-mono text-[12.5px] text-[#0b1c30] dark:text-white font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#006b2c]">description</span>
                src/services/payment_service.ts
              </span>
              <span className="text-[11px] text-[#6e7b6c] font-mono">+18 / -4</span>
            </div>

            <div className="font-mono text-[12.5px] leading-6 overflow-x-auto p-3 bg-white dark:bg-[#0e1d32] text-[#0b1c30] dark:text-[#eaf1ff]">
              {/* Line 112 */}
              <div className="flex hover:bg-slate-50 dark:hover:bg-slate-900/30">
                <span className="diff-line-num">112</span>
                <span className="diff-line-num">112</span>
                <pre className="pl-4">  async processPayment(orderId: string, amount: number) &#123;</pre>
              </div>

              {/* Line 113 */}
              <div className="flex hover:bg-slate-50 dark:hover:bg-slate-900/30">
                <span className="diff-line-num">113</span>
                <span className="diff-line-num">113</span>
                <pre className="pl-4">    const order = await this.db.orders.findById(orderId);</pre>
              </div>

              {/* Removed Lines */}
              <div className="flex diff-removed">
                <span className="diff-line-num">114</span>
                <span className="diff-line-num"></span>
                <pre className="pl-4 text-red-600 dark:text-red-400">-   const paymentIntent = await stripe.paymentIntents.create(&#123;</pre>
              </div>
              <div className="flex diff-removed">
                <span className="diff-line-num">115</span>
                <span className="diff-line-num"></span>
                <pre className="pl-4 text-red-600 dark:text-red-400">-     amount,</pre>
              </div>
              <div className="flex diff-removed">
                <span className="diff-line-num">116</span>
                <span className="diff-line-num"></span>
                <pre className="pl-4 text-red-600 dark:text-red-400">-     currency: 'usd'</pre>
              </div>
              <div className="flex diff-removed">
                <span className="diff-line-num">117</span>
                <span className="diff-line-num"></span>
                <pre className="pl-4 text-red-600 dark:text-red-400">-   &#125;);</pre>
              </div>

              {/* Added Lines */}
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">114</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400 font-semibold">+   const paymentIntent = await stripe.paymentIntents.create(&#123;</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">115</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+     amount,</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">116</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+     currency: 'usd'</pre>
              </div>

              {/* INLINE AI COMMENT 1: Idempotency Key */}
              {!dismissedComments['idempotency'] && (
                <div className="my-3 mx-6 bg-white dark:bg-[#112238] border border-amber-300 dark:border-amber-900 rounded-lg shadow-md overflow-hidden">
                  <div className="px-3 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-semibold text-[12px]">
                      <span className="material-symbols-outlined text-[16px] text-amber-600">warning</span>
                      <span>WARNING: Missing idempotency key</span>
                    </div>
                    {appliedFixes['idempotency'] && (
                      <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span> Fix Applied
                      </span>
                    )}
                  </div>

                  <div className="p-3 text-[12px]">
                    <p className="text-[#3e4a3d] dark:text-[#b0c2d8] mb-2 leading-relaxed">
                      Creating a payment intent without an idempotency key can lead to duplicate charges if the network request fails and is retried.
                    </p>

                    <div className="bg-[#eff4ff] dark:bg-[#0b1c30] p-2 rounded border border-[#bdcaba]/50 dark:border-[#2d4563] text-[11.5px] mb-3">
                      <div className="text-emerald-700 dark:text-emerald-400">+ currency: 'usd'</div>
                      <div className="text-emerald-700 dark:text-emerald-400">+ &#125;, &#123; idempotencyKey: orderId &#125;);</div>
                    </div>

                    {!appliedFixes['idempotency'] && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApplyFix('idempotency', 'Add Stripe Idempotency Key')}
                          className="px-3 py-1 bg-[#006b2c] hover:bg-[#00873a] text-white rounded text-[12px] font-medium shadow-sm transition-colors"
                        >
                          Apply Fix
                        </button>
                        <button
                          onClick={() => handleDismiss('idempotency')}
                          className="px-3 py-1 bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#3e4a3d] dark:text-[#b0c2d8] rounded text-[12px] hover:bg-[#eff4ff] transition-colors"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">117</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400 font-semibold">+   &#125;);</pre>
              </div>
              <div className="flex hover:bg-slate-50 dark:hover:bg-slate-900/30">
                <span className="diff-line-num">118</span>
                <span className="diff-line-num">118</span>
                <pre className="pl-4">    await this.db.orders.update(orderId, &#123; status: 'processing', intentId: paymentIntent.id &#125;);</pre>
              </div>
              <div className="flex hover:bg-slate-50 dark:hover:bg-slate-900/30">
                <span className="diff-line-num">119</span>
                <span className="diff-line-num">119</span>
                <pre className="pl-4">    return paymentIntent.client_secret;</pre>
              </div>
              <div className="flex hover:bg-slate-50 dark:hover:bg-slate-900/30">
                <span className="diff-line-num">120</span>
                <span className="diff-line-num">120</span>
                <pre className="pl-4">  &#125;</pre>
              </div>

              {/* Webhook Handler Diff */}
              <div className="flex diff-added mt-2">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">123</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400 font-semibold">+ async handleWebhook(event: StripeEvent) &#123;</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">124</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+   const order = await this.db.orders.findByIntent(event.data.object.id);</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">125</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+   if (event.type === 'payment_intent.succeeded') &#123;</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">126</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+     order.status = 'paid';</pre>
              </div>

              {/* INLINE AI COMMENT 2: Race Condition */}
              {!dismissedComments['race_condition'] && (
                <div className="my-3 mx-6 bg-white dark:bg-[#112238] border border-red-300 dark:border-red-900 rounded-lg shadow-md overflow-hidden">
                  <div className="px-3 py-2 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-red-900 dark:text-red-300 font-semibold text-[12px]">
                      <span className="material-symbols-outlined text-[16px] text-red-600">error</span>
                      <span>CRITICAL: Potential race condition</span>
                    </div>
                    {appliedFixes['race_condition'] && (
                      <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span> Fix Applied
                      </span>
                    )}
                  </div>

                  <div className="p-3 text-[12px]">
                    <p className="text-[#3e4a3d] dark:text-[#b0c2d8] mb-2 leading-relaxed">
                      Updating the order status directly in memory without an atomic database transaction or locking mechanism can lead to race conditions if multiple webhooks arrive simultaneously.
                    </p>

                    {!appliedFixes['race_condition'] && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApplyFix('race_condition', 'Wrap in Prisma.$transaction with pessimistic lock')}
                          className="px-3 py-1 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded text-[12px] font-medium shadow-sm transition-colors"
                        >
                          Apply Atomic Fix
                        </button>
                        <button
                          onClick={() => handleDismiss('race_condition')}
                          className="px-3 py-1 bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#3e4a3d] dark:text-[#b0c2d8] rounded text-[12px] hover:bg-[#eff4ff] transition-colors"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">127</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+     await this.db.orders.save(order);</pre>
              </div>
              <div className="flex diff-added">
                <span className="diff-line-num"></span>
                <span className="diff-line-num">128</span>
                <pre className="pl-4 text-emerald-700 dark:text-emerald-400">+   &#125;</pre>
              </div>
            </div>
          </div>

          {/* Right Panel: Review Summary (280px) */}
          <div className="w-full lg:w-72 shrink-0">
            <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-sm p-4 sticky top-0">
              <h3 className="text-[14px] font-bold text-[#0b1c30] dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[20px]">
                  auto_awesome
                </span>
                <span>Review Summary</span>
              </h3>

              <div className="space-y-2.5 mb-5">
                <div className="flex items-center justify-between p-2.5 bg-red-50 dark:bg-red-950/40 rounded-lg border border-red-200 dark:border-red-900/60">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-red-600 text-[18px]">error</span>
                    <span className="text-[12.5px] font-semibold text-red-900 dark:text-red-300">Critical</span>
                  </div>
                  <span className="font-mono font-bold text-red-900 dark:text-red-300">1</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-900/60">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-600 text-[18px]">warning</span>
                    <span className="text-[12.5px] font-semibold text-amber-900 dark:text-amber-300">Warnings</span>
                  </div>
                  <span className="font-mono font-bold text-amber-900 dark:text-amber-300">2</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-[#eff4ff] dark:bg-[#152942] rounded-lg border border-[#bdcaba]/50 dark:border-[#2d4563]">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[18px]">
                      lightbulb
                    </span>
                    <span className="text-[12.5px] font-semibold text-[#0b1c30] dark:text-white">Suggestions</span>
                  </div>
                  <span className="font-mono font-bold text-[#0b1c30] dark:text-white">4</span>
                </div>
              </div>

              <hr className="border-[#bdcaba]/40 dark:border-[#2d4563] mb-4" />

              <div className="space-y-2.5">
                <p className="text-[10.5px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-2">
                  Security Scanning
                </p>
                <div className="flex items-center gap-2 text-[#0b1c30] dark:text-[#f8f9ff] text-[12.5px]">
                  <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[17px]">
                    check_circle
                  </span>
                  <span>No secrets exposed</span>
                </div>
                <div className="flex items-center gap-2 text-[#0b1c30] dark:text-[#f8f9ff] text-[12.5px]">
                  <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[17px]">
                    check_circle
                  </span>
                  <span>Dependencies safe</span>
                </div>
                <div className="flex items-center gap-2 text-[#0b1c30] dark:text-[#f8f9ff] text-[12.5px]">
                  <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[17px]">
                    check_circle
                  </span>
                  <span>OWASP Top 10 validated</span>
                </div>
              </div>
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
