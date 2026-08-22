import React, { useState, useEffect } from 'react';

interface RepoIndexingProps {
  repoName?: string;
  onComplete?: () => void;
  onCancel?: () => void;
}

export const RepoIndexingWorkspace: React.FC<RepoIndexingProps> = ({
  repoName = 'ecommerce-platform',
  onComplete,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState(4); // 0-based: 0 to 5
  const [progress, setProgress] = useState(65);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(100);
      setCurrentStep(5);
      setIsReady(true);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const steps = [
    { title: 'Connecting to GitHub' },
    { title: 'Reading repository structure' },
    { title: 'Indexing source files' },
    { title: 'Analyzing dependencies' },
    { title: 'Building code context' },
    { title: 'Preparing AI tools' },
  ];

  return (
    <div className="flex-1 min-h-screen flex items-center justify-center p-6 bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] relative overflow-hidden">
      {/* Background radial pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: 'radial-gradient(#0b1c30 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="w-full max-w-2xl bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-2xl shadow-xl p-8 relative z-10 animate-in fade-in">
        {/* Close / Cancel Button */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 text-[#6e7b6c] hover:text-[#0b1c30] dark:hover:text-white"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}

        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative w-16 h-16 flex items-center justify-center mb-4">
            {!isReady && <div className="absolute inset-0 bg-[#006b2c]/20 rounded-full animate-ping"></div>}
            <div className="w-12 h-12 bg-[#006b2c] text-white rounded-full flex items-center justify-center shadow-lg z-10">
              <span className={`material-symbols-outlined ${!isReady ? 'animate-spin' : ''}`}>
                {isReady ? 'check' : 'sync'}
              </span>
            </div>
          </div>

          <p className="font-mono text-[14px] text-[#006b2c] dark:text-[#62df7d] font-bold mb-1">{repoName}</p>
          <h2 className="text-[22px] font-bold text-[#0b1c30] dark:text-white mb-2">
            {isReady ? 'Your workspace is ready!' : 'Preparing your development workspace'}
          </h2>
          <p className="text-[13px] text-[#6e7b6c] dark:text-[#b0c2d8] max-w-md mx-auto">
            {isReady
              ? 'AST syntax tree, dependencies, and code context are fully indexed for AI assistance.'
              : 'DEVX is analyzing the repository structure and building the context index for AI assistance.'}
          </p>
        </div>

        {/* Progress Sequence Bento */}
        <div className="bg-[#eff4ff] dark:bg-[#0e1d32] border border-[#bdcaba]/50 dark:border-[#2d4563] rounded-xl p-6 mb-6">
          <ul className="space-y-3.5 text-[13px]">
            {steps.map((step, idx) => {
              const isCompleted = idx < currentStep || isReady;
              const isActive = idx === currentStep && !isReady;
              return (
                <li key={step.title} className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? 'bg-[#006b2c]/15 text-[#006b2c] dark:text-[#62df7d]'
                        : isActive
                        ? 'text-[#006b2c] dark:text-[#62df7d]'
                        : 'border border-[#bdcaba]'
                    }`}
                  >
                    {isCompleted ? (
                      <span className="material-symbols-outlined text-[14px] font-bold">check</span>
                    ) : isActive ? (
                      <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                    ) : null}
                  </div>

                  <div className="flex-1">
                    <p className={`${isActive ? 'font-bold text-[#0b1c30] dark:text-white' : 'text-[#3e4a3d] dark:text-[#b0c2d8]'}`}>
                      {step.title}
                    </p>
                    {isActive && (
                      <div className="mt-2 h-1.5 w-full bg-[#bdcaba]/30 dark:bg-[#152942] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#006b2c] dark:bg-[#62df7d] rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Technical Metadata Footer */}
        <div className="flex flex-wrap items-center justify-between border-t border-[#bdcaba]/40 dark:border-[#2d4563] pt-4 gap-4">
          <div className="flex gap-4 font-mono text-[12px] text-[#6e7b6c] dark:text-[#b0c2d8]">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">folder</span>
              <span>1,284 files</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">code</span>
              <span>JavaScript / Node.js</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">group</span>
              <span>42 contributors</span>
            </div>
          </div>

          {isReady && onComplete && (
            <button
              onClick={onComplete}
              className="h-9 px-5 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 shadow-md active:scale-95 transition-all"
            >
              <span>Open Repository</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
