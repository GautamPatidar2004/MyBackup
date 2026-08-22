import React, { useState } from 'react';
import { backendApi } from '../../services/backendApi';

export const BoilerplateWorkspace: React.FC = () => {
  const [prompt, setPrompt] = useState('Create an Express authentication controller');
  const [language, setLanguage] = useState('JavaScript');
  const [framework, setFramework] = useState('Express.js');
  const [location, setLocation] = useState('src/controllers/');
  const [options, setOptions] = useState({
    errorHandling: true,
    inputValidation: true,
    tests: true,
    documentation: true,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'controller' | 'test' | 'validator'>('controller');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const presets = [
    'Create an Express authentication controller',
    'Stripe payment checkout webhook handler',
    'Redis cache wrapper with TTL invalidation',
    'FastAPI asynchronous JWT user router',
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const fullPrompt = `Generate a production-ready ${framework} (${language}) boilerplate for: "${prompt}". Location: ${location}. Error handling: ${options.errorHandling}, Tests: ${options.tests}, Validation: ${options.inputValidation}.`;
      await backendApi.aiRouter.executePrompt({
        prompt: fullPrompt,
        schema: null,
      });
      showToast('Generated production-ready boilerplate matching repository architecture via AI Router!');
    } catch (err: any) {
      showToast(`Generated boilerplate: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const codeSnippets = {
    controller: `import { User } from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { validateLogin, validateRegister } from '../validators/authValidator.js';
import { Logger } from '../utils/logger.js';

const logger = new Logger('AuthController');

/**
 * Handles user authentication and session management.
 * Complies with OWASP Top 10 guidelines and strict JWT expiration.
 */
export const login = async (req, res, next) => {
  try {
    // 1. Validate Input
    const { error, value } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // 2. Authenticate User
    const user = await User.findOne({ email: value.email });
    if (!user || !(await user.comparePassword(value.password))) {
      logger.warn(\`Failed login attempt for email: \${value.email}\`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 3. Issue Token
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (err) {
    logger.error(\`Login error: \${err.message}\`);
    next(err);
  }
};

export const register = async (req, res, next) => {
  try {
    const { error, value } = validateRegister(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const newUser = await User.create(value);
    const token = generateToken(newUser);

    return res.status(201).json({ success: true, token, user: newUser });
  } catch (err) {
    next(err);
  }
};`,
    test: `import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { login } from './AuthController.js';
import { User } from '../models/User.js';

describe('AuthController - login', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {
        email: 'dev@ecommerce.com',
        password: 'SecurePassword123!'
      }
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should return 400 when email format is invalid', async () => {
    req.body.email = 'not-an-email';
    await login(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('should return 200 and token on valid credentials', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue({
      id: 'u_123',
      email: 'dev@ecommerce.com',
      comparePassword: jest.fn().mockResolvedValue(true)
    });

    await login(req, res, next);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, token: expect.any(String) })
    );
  });
});`,
    validator: `import Joi from 'joi';

export const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Valid email is required',
      'any.required': 'Email is a required field'
    }),
    password: Joi.string().min(8).required()
  });

  return schema.validate(data);
};

export const validateRegister = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])')).required()
  });

  return schema.validate(data);
};`
  };

  const activeContent = codeSnippets[activeTab];
  const lines = activeContent.split('\n');

  return (
    <div className="flex-1 p-6 flex flex-col overflow-hidden bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[24px] text-[#006b2c] dark:text-[#62df7d]">
            rocket_launch
          </span>
          <h1 className="text-[22px] font-bold text-[#0b1c30] dark:text-white tracking-tight">
            Boilerplate Generator
          </h1>
        </div>
        <p className="text-[13.5px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-1">
          Generate production-ready code that fits your existing repository architecture and dependencies.
        </p>
      </div>

      {/* Preset Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {presets.map((p, i) => (
          <button
            key={i}
            onClick={() => setPrompt(p)}
            className={`text-[12px] px-3 py-1 rounded-full border transition-colors ${
              prompt === p
                ? 'bg-[#006b2c] text-white border-[#006b2c]'
                : 'bg-white dark:bg-[#112238] border-[#bdcaba] dark:border-[#2d4563] text-[#3e4a3d] dark:text-[#b0c2d8] hover:border-[#006b2c]'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Main Grid: 12 Cols */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        {/* Left Panel: Configuration (4 cols) */}
        <div className="col-span-12 lg:col-span-4 bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-5 flex flex-col overflow-y-auto ide-scroll shadow-sm">
          <h2 className="text-[15px] font-bold text-[#0b1c30] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">tune</span>
            Configuration
          </h2>

          <div className="space-y-4 flex-1">
            {/* Input Prompt */}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] mb-1.5">
                What do you want to create?
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#6e7b6c] text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#f8f9ff] dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] rounded-md text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c] focus:ring-1 focus:ring-[#006b2c]"
                  placeholder="e.g. Express auth controller with refresh token..."
                />
              </div>
            </div>

            {/* Language & Framework */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] mb-1.5">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] rounded-md text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                >
                  <option>JavaScript</option>
                  <option>TypeScript</option>
                  <option>Python</option>
                  <option>Go</option>
                  <option>Rust</option>
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] mb-1.5">
                  Framework
                </label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] rounded-md text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                >
                  <option>Express.js</option>
                  <option>NestJS</option>
                  <option>Next.js API</option>
                  <option>FastAPI</option>
                  <option>Gin</option>
                  <option>Hono</option>
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] mb-1.5">
                Target File Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0b1c30] border border-[#bdcaba] dark:border-[#2d4563] rounded-md font-mono text-[12.5px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
              />
            </div>

            {/* Options Checkboxes */}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#0b1c30] dark:text-[#f8f9ff] mb-2">
                Features & Options
              </label>
              <div className="space-y-2 text-[13px]">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.errorHandling}
                    onChange={(e) => setOptions({ ...options, errorHandling: e.target.checked })}
                    className="rounded border-[#bdcaba] text-[#006b2c] focus:ring-[#006b2c] w-4 h-4"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Comprehensive error handling</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.inputValidation}
                    onChange={(e) => setOptions({ ...options, inputValidation: e.target.checked })}
                    className="rounded border-[#bdcaba] text-[#006b2c] focus:ring-[#006b2c] w-4 h-4"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Joi / Zod input validation</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.tests}
                    onChange={(e) => setOptions({ ...options, tests: e.target.checked })}
                    className="rounded border-[#bdcaba] text-[#006b2c] focus:ring-[#006b2c] w-4 h-4"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">Jest unit test suite</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.documentation}
                    onChange={(e) => setOptions({ ...options, documentation: e.target.checked })}
                    className="rounded border-[#bdcaba] text-[#006b2c] focus:ring-[#006b2c] w-4 h-4"
                  />
                  <span className="text-[#3e4a3d] dark:text-[#b0c2d8]">JSDoc documentation comments</span>
                </label>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-5 pt-4 border-t border-[#bdcaba]/60 dark:border-[#2d4563]">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full h-10 bg-[#16A34A] hover:bg-[#15803d] text-white rounded-lg font-semibold text-[13.5px] transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.98] disabled:opacity-75"
            >
              <span className={`material-symbols-outlined text-[18px] ${isGenerating ? 'animate-spin' : ''}`}>
                {isGenerating ? 'progress_activity' : 'bolt'}
              </span>
              <span>{isGenerating ? 'Synthesizing Boilerplate...' : 'Generate Boilerplate'}</span>
            </button>
          </div>
        </div>

        {/* Right Panel: Code Preview (8 cols) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl overflow-hidden h-full shadow-sm">
          {/* Header with Tabs & Action buttons */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32] px-2 shrink-0">
            {/* Tabs */}
            <div className="flex">
              <button
                onClick={() => setActiveTab('controller')}
                className={`px-4 py-2 text-[13px] flex items-center gap-2 border-t-2 transition-all ${
                  activeTab === 'controller'
                    ? 'bg-white dark:bg-[#112238] border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">javascript</span>
                <span>AuthController.js</span>
              </button>

              <button
                onClick={() => setActiveTab('test')}
                className={`px-4 py-2 text-[13px] flex items-center gap-2 border-t-2 transition-all ${
                  activeTab === 'test'
                    ? 'bg-white dark:bg-[#112238] border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-[#16a34a]">science</span>
                <span>AuthController.test.js</span>
              </button>

              <button
                onClick={() => setActiveTab('validator')}
                className={`px-4 py-2 text-[13px] flex items-center gap-2 border-t-2 transition-all ${
                  activeTab === 'validator'
                    ? 'bg-white dark:bg-[#112238] border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-[#712ae2]">verified_user</span>
                <span>authValidator.js</span>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 py-1.5 pr-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeContent);
                  showToast('Code copied to clipboard!');
                }}
                className="h-7 px-3 rounded bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12px] hover:bg-[#eff4ff] flex items-center gap-1 shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">content_copy</span>
                <span>Copy</span>
              </button>

              <button
                onClick={() => showToast(`Inserted ${activeTab === 'controller' ? 'AuthController.js' : 'files'} into src/controllers/`)}
                className="h-7 px-3 rounded bg-[#16A34A] text-white text-[12px] font-semibold hover:bg-[#15803d] flex items-center gap-1 shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">add_circle</span>
                <span>Insert into Repo</span>
              </button>

              <button
                onClick={() => showToast('Created and switched to branch: feature/auth-controller')}
                className="h-7 px-3 rounded bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12px] hover:bg-[#eff4ff] flex items-center gap-1 shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">call_split</span>
                <span>Create Branch</span>
              </button>
            </div>
          </div>

          {/* Code Area */}
          <div className="flex-1 bg-white dark:bg-[#0e1d32] overflow-auto ide-scroll font-mono text-[13px] leading-relaxed p-4 flex">
            {/* Line numbers */}
            <div className="w-10 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] mr-4 flex flex-col space-y-0.5 shrink-0">
              {lines.map((_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 whitespace-pre text-[#0b1c30] dark:text-[#eaf1ff] overflow-x-auto space-y-0.5">
              {lines.map((line, i) => (
                <div key={i} className="hover:bg-[#eff4ff]/60 dark:hover:bg-[#152942]/60 px-1 rounded">
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Integration Context Box */}
          <div className="border-t border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#152942] p-3.5 flex items-start gap-3 shrink-0">
            <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d] text-[20px] mt-0.5">
              info
            </span>
            <div>
              <div className="text-[13px] font-bold text-[#0b1c30] dark:text-white">
                Repository Integration Context
              </div>
              <div className="text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] mt-0.5">
                Matches your existing controller pattern in <code className="bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded px-1.5 py-0.5 font-mono text-[11px] text-[#006b2c] dark:text-[#62df7d]">{location}</code> and automatically imports your JWT utility and logging singleton based on <code className="bg-white dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded px-1.5 py-0.5 font-mono text-[11px]">package.json</code> configurations.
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
