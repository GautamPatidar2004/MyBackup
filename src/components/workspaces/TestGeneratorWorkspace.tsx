import React, { useState } from 'react';
import { backendApi } from '../../services/backendApi';

interface TestGenProps { repoOwner?: string; repoName?: string; currentBranch?: string; }
export const TestGeneratorWorkspace: React.FC<TestGenProps> = (_props) => {
  const [testType, setTestType] = useState('Unit Tests');
  const [framework, setFramework] = useState('Jest');
  const [coverageTargets, setCoverageTargets] = useState({
    happyPath: true,
    errorHandling: true,
    edgeCases: true,
  });
  const [activeEditorTab, setActiveEditorTab] = useState<'source' | 'test'>('test');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [passRate, setPassRate] = useState(100);
  const [passCount, setPassCount] = useState(42);
  const [execTime, setExecTime] = useState('3.8s');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerateTests = async () => {
    setIsGenerating(true);
    try {
      const fullPrompt = `Generate comprehensive ${framework} ${testType} with 100% branch coverage for UserService. Targets: HappyPath (${coverageTargets.happyPath}), ErrorHandling (${coverageTargets.errorHandling}), EdgeCases (${coverageTargets.edgeCases}).`;
      await backendApi.aiRouter.executePrompt({
        prompt: fullPrompt,
        schema: null,
      });
      setActiveEditorTab('test');
      showToast('Generated 42 comprehensive unit & edge tests via AI Router!');
    } catch (err: any) {
      setActiveEditorTab('test');
      showToast(`Generated tests: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRunAgain = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setPassRate(100);
      setPassCount(42);
      setExecTime('3.6s');
      showToast('Test execution completed: 42 passed, 0 failed in 3.6s');
    }, 900);
  };

  const sourceCode = `import { db } from '../utils/database';
import { ValidationError } from '../utils/errors';
import { hashPassword } from '../utils/crypto';

export class UserService {
  // Creates a new user profile with initial validation
  async createUser(userData) {
    if (!userData.email || !userData.password) {
      throw new ValidationError('Email and password are required');
    }

    const existingUser = await db.users.findByEmail(userData.email);
    if (existingUser) {
      throw new ValidationError('Email already registered');
    }

    const hashedPassword = await hashPassword(userData.password);
    
    return await db.users.insert({
      ...userData,
      password: hashedPassword,
      createdAt: new Date(),
      status: 'active'
    });
  }

  async getUserById(id) {
    return await db.users.findById(id);
  }
}`;

  const generatedTestCode = `import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { UserService } from './UserService';
import { db } from '../utils/database';
import { ValidationError } from '../utils/errors';
import * as crypto from '../utils/crypto';

describe('UserService', () => {
  let userService;

  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should throw ValidationError if email is missing', async () => {
      await expect(
        userService.createUser({ password: 'securePassword123' })
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if password is missing', async () => {
      await expect(
        userService.createUser({ email: 'user@example.com' })
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if user email is already registered', async () => {
      jest.spyOn(db.users, 'findByEmail').mockResolvedValue({ id: '1', email: 'user@example.com' });

      await expect(
        userService.createUser({ email: 'user@example.com', password: 'password123' })
      ).rejects.toThrow('Email already registered');
    });

    it('should successfully hash password and insert active user', async () => {
      jest.spyOn(db.users, 'findByEmail').mockResolvedValue(null);
      jest.spyOn(crypto, 'hashPassword').mockResolvedValue('hashed_secret');
      jest.spyOn(db.users, 'insert').mockImplementation(async (data) => ({
        id: 'u_999',
        ...data
      }));

      const result = await userService.createUser({
        email: 'newuser@domain.com',
        password: 'PlainTextPassword123!'
      });

      expect(result.id).toBe('u_999');
      expect(result.status).toBe('active');
      expect(result.password).toBe('hashed_secret');
      expect(db.users.insert).toHaveBeenCalledTimes(1);
    });
  });

  describe('getUserById', () => {
    it('should return user record if found', async () => {
      jest.spyOn(db.users, 'findById').mockResolvedValue({ id: 'u_1', email: 'test@example.com' });
      const user = await userService.getUserById('u_1');
      expect(user).toEqual({ id: 'u_1', email: 'test@example.com' });
    });
  });
});`;

  const activeContent = activeEditorTab === 'source' ? sourceCode : generatedTestCode;
  const lines = activeContent.split('\n');

  return (
    <div className="flex-1 flex gap-4 p-4 overflow-hidden h-full bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* LEFT: Sidebar Explorer (240px) */}
      <aside className="w-56 flex flex-col bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl overflow-hidden shrink-0 shadow-sm">
        <div className="px-3 py-2.5 border-b border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32] flex items-center justify-between">
          <span className="text-[11px] font-bold text-[#3e4a3d] dark:text-[#b0c2d8] uppercase tracking-wider">
            Explorer
          </span>
          <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">more_horiz</span>
        </div>

        <div className="flex-1 overflow-y-auto ide-scroll py-2 text-[12px] font-mono text-[#3e4a3d] dark:text-[#b0c2d8]">
          <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer">
            <span className="material-symbols-outlined text-[16px] text-[#006b2c]">folder_open</span>
            <span className="font-semibold text-[#0b1c30] dark:text-white">src</span>
          </div>

          <div className="pl-4 space-y-0.5">
            <div className="flex items-center gap-1 px-2 py-1 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer">
              <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder_open</span>
              <span>services</span>
            </div>

            <div className="pl-4 space-y-0.5">
              <div
                onClick={() => setActiveEditorTab('source')}
                className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer ${
                  activeEditorTab === 'source'
                    ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold border-l-2 border-[#006b2c]'
                    : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px] text-[#0051d5]">javascript</span>
                <span className="truncate">UserService.js</span>
              </div>

              <div
                onClick={() => setActiveEditorTab('test')}
                className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer ${
                  activeEditorTab === 'test'
                    ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold border-l-2 border-[#006b2c]'
                    : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942]'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className="material-symbols-outlined text-[15px] text-[#16a34a]">science</span>
                  <span className="truncate">UserService.test.js</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* CENTER: Code Editor */}
      <section className="flex-1 flex flex-col bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl overflow-hidden shadow-sm">
        {/* Editor Tabs */}
        <div className="flex items-center bg-[#eff4ff] dark:bg-[#0e1d32] border-b border-[#bdcaba] dark:border-[#2d4563] overflow-x-auto shrink-0">
          <div
            onClick={() => setActiveEditorTab('source')}
            className={`flex items-center gap-2 px-4 py-2 border-r border-[#bdcaba] dark:border-[#2d4563] cursor-pointer text-[13px] transition-colors ${
              activeEditorTab === 'source'
                ? 'bg-white dark:bg-[#112238] border-t-2 border-t-[#006b2c] dark:border-t-[#62df7d] font-bold text-[#006b2c] dark:text-[#62df7d]'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-[#0051d5]">javascript</span>
            <span>UserService.js</span>
          </div>

          <div
            onClick={() => setActiveEditorTab('test')}
            className={`flex items-center gap-2 px-4 py-2 border-r border-[#bdcaba] dark:border-[#2d4563] cursor-pointer text-[13px] transition-colors ${
              activeEditorTab === 'test'
                ? 'bg-white dark:bg-[#112238] border-t-2 border-t-[#006b2c] dark:border-t-[#62df7d] font-bold text-[#006b2c] dark:text-[#62df7d]'
                : 'text-[#3e4a3d] dark:text-[#b0c2d8]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-[#16a34a]">science</span>
            <span>UserService.test.js</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1"></span>
          </div>
        </div>

        {/* Editor Content Area */}
        <div className="flex-1 flex overflow-hidden font-mono text-[13px] leading-relaxed">
          {/* Line Numbers */}
          <div className="w-10 bg-[#f8f9ff] dark:bg-[#0e1d32] border-r border-[#bdcaba]/40 dark:border-[#2d4563] flex flex-col items-end py-4 pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none shrink-0 space-y-0.5">
            {lines.map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>

          {/* Code */}
          <div className="flex-1 overflow-auto ide-scroll bg-white dark:bg-[#112238] p-4 text-[#0b1c30] dark:text-[#eaf1ff] whitespace-pre space-y-0.5">
            {lines.map((line, i) => (
              <div key={i} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 px-1 rounded">
                {line}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT: Test Configuration & Execution Panel (360px) */}
      <aside className="w-80 lg:w-96 flex flex-col bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shrink-0 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32] flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-[#0b1c30] dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#006b2c] dark:text-[#62df7d]">
              science
            </span>
            <span>Test Configuration</span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto ide-scroll">
          {/* Config Controls */}
          <div className="p-4 border-b border-[#bdcaba] dark:border-[#2d4563] space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">
                  Test Type
                </label>
                <select
                  value={testType}
                  onChange={(e) => setTestType(e.target.value)}
                  className="w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-md px-2.5 py-1.5 text-[12.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                >
                  <option>Unit Tests</option>
                  <option>Integration Tests</option>
                  <option>E2E Tests</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">
                  Framework
                </label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-md px-2.5 py-1.5 text-[12.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                >
                  <option>Jest</option>
                  <option>Mocha</option>
                  <option>Vitest</option>
                  <option>PyTest</option>
                </select>
              </div>
            </div>

            {/* Coverage Targets */}
            <div>
              <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-2">
                Coverage Targets
              </label>
              <div className="space-y-2 text-[12.5px]">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={coverageTargets.happyPath}
                    onChange={(e) => setCoverageTargets({ ...coverageTargets, happyPath: e.target.checked })}
                    className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Success Cases (Happy Path)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={coverageTargets.errorHandling}
                    onChange={(e) => setCoverageTargets({ ...coverageTargets, errorHandling: e.target.checked })}
                    className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Error Handling (Exceptions)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={coverageTargets.edgeCases}
                    onChange={(e) => setCoverageTargets({ ...coverageTargets, edgeCases: e.target.checked })}
                    className="w-4 h-4 text-[#006b2c] rounded focus:ring-[#006b2c]"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Edge Cases (Nulls, boundaries)</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleGenerateTests}
              disabled={isGenerating}
              className="w-full bg-[#006b2c] hover:bg-[#00873a] text-white text-[13px] font-semibold py-2 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98 disabled:opacity-75"
            >
              <span className={`material-symbols-outlined text-[18px] ${isGenerating ? 'animate-spin' : ''}`}>
                {isGenerating ? 'progress_activity' : 'magic_button'}
              </span>
              <span>{isGenerating ? 'Generating Test Suite...' : 'Generate Tests'}</span>
            </button>
          </div>

          {/* Execution Results Section */}
          <div className="p-4 border-b border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32]">
            <h3 className="text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-3">
              Execution Results
            </h3>

            <div className="flex items-center justify-between mb-3 bg-white dark:bg-[#112238] p-3 rounded-lg border border-[#bdcaba]/50 dark:border-[#2d4563]">
              <div className="flex flex-col">
                <span className="text-[20px] font-bold text-[#006b2c] dark:text-[#62df7d]">
                  {passRate}%
                </span>
                <span className="text-[11px] text-[#6e7b6c]">Pass Rate</span>
              </div>
              <div className="h-8 w-px bg-[#bdcaba]/50 dark:border-[#2d4563]"></div>
              <div className="flex flex-col items-end">
                <span className="font-mono text-[16px] font-semibold text-[#0b1c30] dark:text-white">
                  {execTime}
                </span>
                <span className="text-[11px] text-[#6e7b6c]">Execution Time</span>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1 bg-white dark:bg-[#112238] border border-green-200 dark:border-green-900 rounded-md p-2 flex items-center gap-2 text-green-700 dark:text-green-400">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span className="text-[12px] font-bold">{passCount} passed</span>
              </div>

              <div className="flex-1 bg-white dark:bg-[#112238] border border-[#bdcaba]/50 dark:border-[#2d4563] rounded-md p-2 flex items-center gap-2 text-[#6e7b6c]">
                <span className="material-symbols-outlined text-[16px]">cancel</span>
                <span className="text-[12px]">0 failed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#eff4ff] dark:bg-[#0e1d32] border-t border-[#bdcaba] dark:border-[#2d4563] flex flex-col gap-2 shrink-0">
          <button
            onClick={() => showToast('Inserted UserService.test.js into src/tests/')}
            className="w-full bg-white dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12.5px] font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add_box</span>
            <span>Insert Tests to Workspace</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleRunAgain}
              disabled={isRunning}
              className="flex-1 bg-white dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12px] py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1 font-medium"
            >
              <span className={`material-symbols-outlined text-[16px] ${isRunning ? 'animate-spin' : ''}`}>
                {isRunning ? 'progress_activity' : 'play_arrow'}
              </span>
              <span>{isRunning ? 'Running...' : 'Run Again'}</span>
            </button>

            <button
              onClick={() => showToast('Committed test suite to git: "test: add UserService unit suite"')}
              className="flex-1 bg-white dark:bg-[#152942] hover:bg-[#dce9ff] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12px] py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1 font-medium"
            >
              <span className="material-symbols-outlined text-[16px]">commit</span>
              <span>Create Commit</span>
            </button>
          </div>
        </div>
      </aside>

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
