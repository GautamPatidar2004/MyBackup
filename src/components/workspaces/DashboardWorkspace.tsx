import React, { useState } from 'react';

interface FileItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  iconColor?: string;
  content: string;
  language: string;
}

const mockFiles: Record<string, FileItem> = {
  'UserService.js': {
    id: 'UserService.js',
    name: 'UserService.js',
    path: 'src/services/UserService.js',
    icon: 'javascript',
    iconColor: 'text-[#0051d5]',
    language: 'JavaScript',
    content: `import { db } from '../config/database';
import { Logger } from '../utils/logger';

class UserService {
  // Initializes the user service with default caching
  constructor() {
    this.logger = new Logger('UserService');
  }

  async getUserById(userId) {
    try {
      const user = await db.users.findUnique({
        where: { id: userId }
      });
      return user;
    } catch (error) {
      this.logger.error(\`Failed to fetch user: \${error.message}\`);
      throw new Error('User not found');
    }
  }

  async updateUserProfile(userId, data) {
    const existing = await this.getUserById(userId);
    if (!existing) throw new Error('User not found');

    return await db.users.update({
      where: { id: userId },
      data: { ...data, updatedAt: new Date() }
    });
  }
}

export default new UserService();`,
  },
  'AuthService.js': {
    id: 'AuthService.js',
    name: 'AuthService.js',
    path: 'src/services/AuthService.js',
    icon: 'javascript',
    iconColor: 'text-[#0051d5]',
    language: 'JavaScript',
    content: `import jwt from 'jsonwebtoken';
import { db } from '../config/database';

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      clockTolerance: 30 // 30 seconds grace period
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Session expired');
    }
    throw new Error('Invalid authentication token');
  }
};

export const createSession = async (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};`,
  },
  'PaymentService.js': {
    id: 'PaymentService.js',
    name: 'PaymentService.js',
    path: 'src/services/PaymentService.js',
    icon: 'javascript',
    iconColor: 'text-[#0051d5]',
    language: 'JavaScript',
    content: `import Stripe from 'stripe';
import { db } from '../config/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function processPayment(orderId, amount) {
  const order = await db.orders.findById(orderId);
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd'
  }, { idempotencyKey: orderId });

  await db.orders.update(orderId, { status: 'processing', intentId: paymentIntent.id });
  return paymentIntent.client_secret;
}`,
  },
  'package.json': {
    id: 'package.json',
    name: 'package.json',
    path: '/package.json',
    icon: 'description',
    iconColor: 'text-[#ba1a1a]',
    language: 'JSON',
    content: `{
  "name": "ecommerce-platform",
  "version": "2.4.0",
  "private": true,
  "scripts": {
    "dev": "node server.js",
    "test": "jest --coverage",
    "lint": "eslint ."
  },
  "dependencies": {
    "@prisma/client": "^5.9.0",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "stripe": "^14.14.0",
    "winston": "^3.11.0"
  }
}`,
  },
  'README.md': {
    id: 'README.md',
    name: 'README.md',
    path: '/README.md',
    icon: 'markdown',
    iconColor: 'text-[#6e7b6c]',
    language: 'Markdown',
    content: `# Ecommerce Platform Core Services

Production backend services for inventory, payments, user authentication and analytics.

## Architecture
- **Framework**: Express.js with Prisma ORM
- **Database**: PostgreSQL with connection pooling
- **Caching**: Redis cluster
- **AI Tooling**: DEVX Copilot integration`,
  }
};

export const DashboardWorkspace: React.FC = () => {
  const [openTabs, setOpenTabs] = useState<string[]>(['UserService.js', 'AuthService.js']);
  const [activeTab, setActiveTab] = useState<string>('UserService.js');
  const [activeLine, setActiveLine] = useState<number>(6);
  const [copySuccess, setCopySuccess] = useState(false);

  const activeFile = mockFiles[activeTab] || mockFiles['UserService.js'];
  const lines = activeFile.content.split('\n');

  const handleOpenFile = (fileName: string) => {
    if (!openTabs.includes(fileName)) {
      setOpenTabs([...openTabs, fileName]);
    }
    setActiveTab(fileName);
  };

  const handleCloseTab = (e: React.MouseEvent, fileName: string) => {
    e.stopPropagation();
    const filtered = openTabs.filter((t) => t !== fileName);
    setOpenTabs(filtered);
    if (activeTab === fileName && filtered.length > 0) {
      setActiveTab(filtered[0]);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className="flex-1 flex overflow-hidden h-full bg-[#f8f9ff] dark:bg-[#0b1c30]">
      {/* LEFT PANE: File Tree Explorer */}
      <aside className="w-64 bg-[#f8f9ff] dark:bg-[#112238] border-r border-[#bdcaba] dark:border-[#2d4563] flex flex-col shrink-0">
        <div className="p-3 border-b border-[#bdcaba] dark:border-[#2d4563] flex items-center justify-between text-[#3e4a3d] dark:text-[#b0c2d8]">
          <span className="text-[11px] font-bold uppercase tracking-wider">Explorer</span>
          <span className="material-symbols-outlined text-[18px] cursor-pointer hover:text-[#0b1c30] dark:hover:text-white">
            more_horiz
          </span>
        </div>

        <div className="flex-1 overflow-y-auto ide-scroll p-2 text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8] font-mono">
          {/* Root Project */}
          <div className="flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
            <span className="material-symbols-outlined text-[16px] text-[#006b2c] dark:text-[#62df7d]">folder_open</span>
            <span className="font-bold text-[#0b1c30] dark:text-white">ecommerce-platform</span>
          </div>

          <div className="pl-4 space-y-0.5 mt-0.5">
            {/* src folder */}
            <div className="flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
              <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder_open</span>
              <span className="font-medium text-[#0b1c30] dark:text-[#f8f9ff]">src</span>
            </div>

            <div className="pl-4 space-y-0.5">
              {/* components folder */}
              <div className="flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
                <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">folder</span>
                <span>components</span>
              </div>

              {/* services folder */}
              <div className="flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
                <span className="material-symbols-outlined text-[16px] text-[#0051d5]">folder_open</span>
                <span className="font-semibold text-[#0b1c30] dark:text-[#f8f9ff]">services</span>
              </div>

              {/* services files */}
              <div className="pl-4 space-y-0.5">
                <div
                  onClick={() => handleOpenFile('AuthService.js')}
                  className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition-colors ${
                    activeTab === 'AuthService.js'
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 border-l-2 border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-semibold'
                      : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942] text-[#0b1c30] dark:text-[#f8f9ff]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#0051d5]">javascript</span>
                  <span>AuthService.js</span>
                </div>

                <div
                  onClick={() => handleOpenFile('UserService.js')}
                  className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition-colors ${
                    activeTab === 'UserService.js'
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 border-l-2 border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-semibold'
                      : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942] text-[#0b1c30] dark:text-[#f8f9ff]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#006b2c] dark:text-[#62df7d]">javascript</span>
                  <span>UserService.js</span>
                </div>

                <div
                  onClick={() => handleOpenFile('PaymentService.js')}
                  className={`flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer transition-colors ${
                    activeTab === 'PaymentService.js'
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 border-l-2 border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d] font-semibold'
                      : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942] text-[#0b1c30] dark:text-[#f8f9ff]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#0051d5]">javascript</span>
                  <span>PaymentService.js</span>
                </div>
              </div>
            </div>

            {/* tests folder */}
            <div className="flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded">
              <span className="material-symbols-outlined text-[16px] text-[#6e7b6c]">folder</span>
              <span>tests</span>
            </div>
          </div>

          {/* Root config files */}
          <div
            onClick={() => handleOpenFile('package.json')}
            className={`flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded mt-2 ${
              activeTab === 'package.json' ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold' : 'text-[#0b1c30] dark:text-[#f8f9ff]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px] text-[#ba1a1a]">description</span>
            <span>package.json</span>
          </div>

          <div
            onClick={() => handleOpenFile('README.md')}
            className={`flex items-center gap-1.5 py-1 px-2 hover:bg-[#eff4ff] dark:hover:bg-[#152942] cursor-pointer rounded ${
              activeTab === 'README.md' ? 'bg-[#006b2c]/10 text-[#006b2c] font-bold' : 'text-[#0b1c30] dark:text-[#f8f9ff]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px] text-[#6e7b6c]">markdown</span>
            <span>README.md</span>
          </div>
        </div>
      </aside>

      {/* CENTER PANE: Code Editor */}
      <section className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#0e1d32] border-r border-[#bdcaba] dark:border-[#2d4563] shadow-inner overflow-hidden">
        {/* Breadcrumbs/Tabs Header */}
        <div className="h-10 bg-[#f8f9ff] dark:bg-[#112238] border-b border-[#bdcaba] dark:border-[#2d4563] flex items-center justify-between px-2 text-[12px] font-mono shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto h-full pt-1">
            {openTabs.map((fileName) => {
              const file = mockFiles[fileName];
              const isActive = activeTab === fileName;
              return (
                <div
                  key={fileName}
                  onClick={() => setActiveTab(fileName)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-t-md border-t border-l border-r border-[#bdcaba] dark:border-[#2d4563] cursor-pointer transition-all ${
                    isActive
                      ? 'bg-white dark:bg-[#0e1d32] text-[#006b2c] dark:text-[#62df7d] font-bold border-t-2 border-t-[#006b2c] dark:border-t-[#62df7d]'
                      : 'bg-[#eff4ff] dark:bg-[#152942] text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30]'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[15px] ${file?.iconColor || 'text-[#0051d5]'}`}>
                    {file?.icon || 'description'}
                  </span>
                  <span>{fileName}</span>
                  {openTabs.length > 1 && (
                    <button
                      onClick={(e) => handleCloseTab(e, fileName)}
                      className="hover:text-red-500 rounded p-0.5 ml-1"
                    >
                      <span className="material-symbols-outlined text-[13px]">close</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1 pr-2">
            <button
              onClick={handleCopyCode}
              className="px-2.5 py-1 rounded bg-white dark:bg-[#152942] border border-[#bdcaba] dark:border-[#2d4563] text-[11px] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">
                {copySuccess ? 'check' : 'content_copy'}
              </span>
              <span>{copySuccess ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Breadcrumb path */}
        <div className="h-7 bg-[#ffffff] dark:bg-[#0e1d32] border-b border-[#bdcaba]/50 dark:border-[#2d4563] flex items-center px-4 text-[11px] font-mono text-[#6e7b6c] dark:text-[#b0c2d8] gap-1 shrink-0">
          <span>ecommerce-platform</span>
          <span className="material-symbols-outlined text-[13px]">chevron_right</span>
          {activeFile.path.split('/').map((seg, idx, arr) => (
            <React.Fragment key={idx}>
              <span className={idx === arr.length - 1 ? 'text-[#0b1c30] dark:text-white font-semibold' : ''}>
                {seg}
              </span>
              {idx < arr.length - 1 && (
                <span className="material-symbols-outlined text-[13px]">chevron_right</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Editor Area with Monaco Style */}
        <div className="flex-1 overflow-auto ide-scroll flex bg-white dark:bg-[#0e1d32] font-mono text-[13px] leading-relaxed p-4 monaco-editor">
          {/* Line Numbers */}
          <div className="w-10 shrink-0 text-right pr-3 text-[#94a3b8] dark:text-[#5c7490] select-none border-r border-[#bdcaba]/40 dark:border-[#2d4563] mr-4 flex flex-col space-y-0.5">
            {lines.map((_, i) => (
              <span
                key={i}
                onClick={() => setActiveLine(i + 1)}
                className={`cursor-pointer hover:text-[#0b1c30] dark:hover:text-white ${
                  activeLine === i + 1 ? 'text-[#006b2c] dark:text-[#62df7d] font-bold' : ''
                }`}
              >
                {i + 1}
              </span>
            ))}
          </div>

          {/* Code display with simulated syntax highlighting */}
          <div className="flex-1 whitespace-pre text-[#0b1c30] dark:text-[#eaf1ff] overflow-x-auto space-y-0.5">
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlight = lineNum === activeLine;

              return (
                <div
                  key={idx}
                  onClick={() => setActiveLine(lineNum)}
                  className={`px-2 py-0.5 rounded cursor-text transition-colors ${
                    isHighlight
                      ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 border-l-2 border-[#006b2c] dark:border-[#62df7d]'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                  }`}
                >
                  {line.startsWith('//') ? (
                    <span className="comment">{line}</span>
                  ) : line.includes('import') || line.includes('export') || line.includes('class') || line.includes('const') || line.includes('async') || line.includes('await') || line.includes('return') ? (
                    <span>
                      {line.split(/(\b(?:import|from|export|default|class|constructor|async|await|const|new|try|catch|throw)\b)/g).map((chunk, ci) => {
                        if (['import', 'from', 'export', 'default', 'class', 'constructor', 'async', 'await', 'const', 'new', 'try', 'catch', 'throw'].includes(chunk)) {
                          return <span key={ci} className="keyword">{chunk}</span>;
                        }
                        if (chunk.includes("'") || chunk.includes('"') || chunk.includes('`')) {
                          return <span key={ci} className="string">{chunk}</span>;
                        }
                        return <span key={ci}>{chunk}</span>;
                      })}
                    </span>
                  ) : (
                    <span>{line}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT PANE: Metadata */}
      <aside className="w-72 bg-[#f8f9ff] dark:bg-[#112238] flex flex-col shrink-0 border-l border-[#bdcaba] dark:border-[#2d4563]">
        <div className="p-4 border-b border-[#bdcaba] dark:border-[#2d4563]">
          <h3 className="text-[14px] font-bold mb-4 flex items-center gap-2 text-[#0b1c30] dark:text-white">
            <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d]">info</span>
            Repository Info
          </h3>

          <div className="space-y-3 text-[13px]">
            <div className="flex justify-between items-center pb-2 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
              <span className="text-[#6e7b6c] dark:text-[#b0c2d8] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">code</span> Language
              </span>
              <span className="font-semibold text-[#0b1c30] dark:text-white bg-[#dce9ff] dark:bg-[#152942] px-2 py-0.5 rounded text-xs">
                {activeFile.language}
              </span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
              <span className="text-[#6e7b6c] dark:text-[#b0c2d8] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">description</span> Files
              </span>
              <span className="font-mono text-[#0b1c30] dark:text-white font-medium">1,284</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-[#bdcaba]/40 dark:border-[#2d4563]">
              <span className="text-[#6e7b6c] dark:text-[#b0c2d8] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">group</span> Contributors
              </span>
              <span className="font-mono text-[#0b1c30] dark:text-white font-medium">42</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#6e7b6c] dark:text-[#b0c2d8] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">update</span> Last Commit
              </span>
              <span className="text-[#0b1c30] dark:text-white">2h ago</span>
            </div>
          </div>
        </div>

        {/* Recently Opened Files */}
        <div className="p-4 flex-1 overflow-y-auto ide-scroll">
          <h3 className="text-[11px] font-bold uppercase text-[#6e7b6c] dark:text-[#b0c2d8] tracking-wider mb-3">
            Recently Opened Files
          </h3>
          <ul className="space-y-1 font-mono text-[12px]">
            {Object.values(mockFiles).map((file) => (
              <li
                key={file.id}
                onClick={() => handleOpenFile(file.id)}
                className={`flex items-center justify-between py-1.5 px-2 rounded cursor-pointer group transition-colors ${
                  activeTab === file.id
                    ? 'bg-[#006b2c]/10 dark:bg-[#62df7d]/15 text-[#006b2c] dark:text-[#62df7d] font-bold'
                    : 'hover:bg-[#eff4ff] dark:hover:bg-[#152942] text-[#0b1c30] dark:text-[#f8f9ff]'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`material-symbols-outlined text-[16px] ${file.iconColor || 'text-[#0051d5]'}`}>
                    {file.icon}
                  </span>
                  <span className="truncate">{file.name}</span>
                </div>
                <span className="text-[#6e7b6c] text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                  {file.path.split('/')[1] || '/'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};
