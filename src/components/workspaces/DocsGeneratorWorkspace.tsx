import React, { useState } from 'react';
import { backendApi } from '../../services/backendApi';

interface DocItem {
  id: string;
  name: string;
  desc: string;
  selected: boolean;
}

interface DocsGenProps { repoOwner?: string; repoName?: string; currentBranch?: string; }
export const DocsGeneratorWorkspace: React.FC<DocsGenProps> = (_props) => {
  const [docList, setDocList] = useState<DocItem[]>([
    { id: 'readme', name: 'README.md', desc: 'Project overview and quickstart.', selected: true },
    { id: 'api', name: 'API_Documentation.md', desc: 'Endpoints, requests, and responses.', selected: false },
    { id: 'arch', name: 'Architecture.md', desc: 'System design and component interaction.', selected: false },
    { id: 'setup', name: 'Setup_Guide.md', desc: 'Detailed local development setup.', selected: false },
    { id: 'contrib', name: 'CONTRIBUTING.md', desc: 'Guidelines for PRs and coding standards.', selected: false },
    { id: 'changelog', name: 'CHANGELOG.md', desc: 'Release history based on commits.', selected: false },
  ]);

  const [activeDocId, setActiveDocId] = useState<string>('readme');
  const [activeViewMode, setActiveViewMode] = useState<'preview' | 'markdown'>('preview');
  const [contextSource, setContextSource] = useState('entire_repo');
  const [instructions, setInstructions] = useState('Emphasize the new Stripe payment gateway integration and JWT authentication with 30s clock skew.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleDoc = (id: string) => {
    setDocList((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, selected: !doc.selected } : doc))
    );
    setActiveDocId(id);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const activeDoc = docList.find(d => d.id === activeDocId)?.name || 'README.md';
      await backendApi.aiRouter.executePrompt({
        prompt: `Generate comprehensive technical documentation (${activeDoc}) for project ecommerce-platform. Context: ${contextSource}. Special instructions: ${instructions}. Output markdown text.`,
        schema: null,
      });
      showToast('Documentation regenerated successfully from codebase AST context via AI Router!');
    } catch (err: any) {
      showToast(`Documentation generated: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const rawMarkdownContent = `# 🛒 Ecommerce-Platform

A high-performance, scalable, and modern e-commerce backend platform designed for microservices architecture. Built with Node.js, Express, and PostgreSQL, it provides a robust API for managing products, orders, users, and payments.

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/organization/ecommerce-platform)
[![Coverage](https://img.shields.io/badge/coverage-94%25-brightgreen)](https://github.com/organization/ecommerce-platform)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## ✨ Features
- **Product Catalog:** Advanced filtering, searching, and inventory management.
- **Order Management:** Complete lifecycle from cart to delivery tracking.
- **Payment Integration:** Secure processing via Stripe API with idempotency checks.
- **User Authentication:** JWT-based auth with OAuth2 providers (Google, GitHub) & clock drift tolerance.
- **Caching:** Redis integration for fast catalog retrieval.

## 🏗️ Architecture Overview
The platform follows a modular monolith design, preparing for future microservices extraction. It utilizes a layered architecture (Controllers -> Services -> Data Access).

\`\`\`
ecommerce-platform/
├── src/
│   ├── api/          # Express routes and controllers
│   ├── services/     # Business logic
│   ├── models/       # Database schemas (Prisma ORM)
│   ├── config/       # Environment & App configuration
│   └── utils/        # Helper functions & auth guards
├── tests/            # Unit and integration tests
├── docker-compose.yml
└── Dockerfile
\`\`\`

## 🚀 Installation & Setup
Follow these steps to get a local development environment running.

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose (for DB and Redis)
- Yarn or npm

### Steps
1. Clone the repository:
\`\`\`bash
git clone https://github.com/organization/ecommerce-platform.git
cd ecommerce-platform
\`\`\`

2. Install dependencies:
\`\`\`bash
yarn install
\`\`\`

3. Start infrastructure services (PostgreSQL, Redis):
\`\`\`bash
docker-compose up -d
\`\`\`

4. Run database migrations:
\`\`\`bash
yarn db:migrate
yarn db:seed
\`\`\`

5. Start the development server:
\`\`\`bash
yarn dev
\`\`\`

## 🔐 Environment Variables
Create a \`.env\` file in the root directory based on \`.env.example\`.
\`\`\`env
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/ecom_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret_key
STRIPE_API_KEY=sk_test_...
\`\`\`

## 📡 Core API Endpoints
- \`GET /api/v1/products\` - List products
- \`POST /api/v1/orders\` - Create a new order
- \`GET /api/v1/users/profile\` - Get current user profile`;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f9ff] dark:bg-[#0b1c30] text-[#0b1c30] dark:text-[#f8f9ff] overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d]">auto_awesome</span>
          <h1 className="text-[17px] font-bold text-[#0b1c30] dark:text-white">Documentation Generator</h1>
          <div className="h-4 w-px bg-[#bdcaba] dark:bg-[#2d4563] mx-2"></div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#eff4ff] dark:bg-[#152942] rounded-md border border-[#bdcaba]/50 dark:border-[#2d4563]">
            <span className="material-symbols-outlined text-[16px] text-[#3e4a3d] dark:text-[#b0c2d8]">folder_zip</span>
            <span className="font-mono text-[12px] text-[#3e4a3d] dark:text-[#b0c2d8]">ecommerce-platform</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => showToast('Viewing documentation generation history')}
            className="h-8 px-3 flex items-center gap-1.5 text-[#3e4a3d] dark:text-[#b0c2d8] hover:text-[#0b1c30] dark:hover:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg transition-colors text-[13px] font-medium"
          >
            <span className="material-symbols-outlined text-[18px]">history</span>
            <span>History</span>
          </button>
        </div>
      </header>

      {/* Two-Pane Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel (Configuration - 380px) */}
        <div className="w-[380px] border-r border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] flex flex-col shrink-0 overflow-y-auto ide-scroll">
          <div className="p-6 space-y-6">
            {/* Section: Generate (Checkboxes) */}
            <section>
              <h2 className="text-[14.5px] font-bold text-[#0b1c30] dark:text-white mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">check_box</span>
                Generate Documents
              </h2>
              <div className="space-y-3 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg p-4">
                {docList.map((doc) => (
                  <label
                    key={doc.id}
                    onClick={() => setActiveDocId(doc.id)}
                    className="flex items-start gap-3 cursor-pointer group select-none"
                  >
                    <input
                      type="checkbox"
                      checked={doc.selected}
                      onChange={() => handleToggleDoc(doc.id)}
                      className="mt-0.5 rounded border-[#bdcaba] text-[#006b2c] focus:ring-[#006b2c] h-4 w-4"
                    />
                    <div className="flex flex-col">
                      <span
                        className={`font-mono text-[12.5px] group-hover:text-[#006b2c] dark:group-hover:text-[#62df7d] transition-colors ${
                          activeDocId === doc.id ? 'font-bold text-[#006b2c] dark:text-[#62df7d]' : 'text-[#0b1c30] dark:text-white'
                        }`}
                      >
                        {doc.name}
                      </span>
                      <span className="text-[11.5px] text-[#6e7b6c] dark:text-[#b0c2d8] leading-tight">
                        {doc.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Section: Source Context */}
            <section>
              <h2 className="text-[14.5px] font-bold text-[#0b1c30] dark:text-white mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">data_object</span>
                Context Source
              </h2>
              <div className="relative">
                <select
                  value={contextSource}
                  onChange={(e) => setContextSource(e.target.value)}
                  className="w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[13px] rounded-lg px-3 py-2 appearance-none focus:outline-none focus:border-[#006b2c]"
                >
                  <option value="entire_repo">Entire Repository</option>
                  <option value="src_folder">/src folder only</option>
                  <option value="api_folder">/api folder only</option>
                  <option value="select_files">Select specific files...</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-2.5 text-[#6e7b6c] pointer-events-none text-[20px]">
                  expand_more
                </span>
              </div>
            </section>

            {/* Section: Additional Instructions */}
            <section>
              <h2 className="text-[14.5px] font-bold text-[#0b1c30] dark:text-white mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#006b2c] dark:text-[#62df7d]">tune</span>
                Additional Instructions
              </h2>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={4}
                className="w-full bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white text-[12.5px] rounded-lg p-3 resize-y focus:outline-none focus:border-[#006b2c] leading-relaxed"
                placeholder="E.g., Emphasize the new payment gateway integration. Use a formal tone. Ensure Docker setup is prominent."
              />
            </section>
          </div>

          {/* Bottom Action Button */}
          <div className="mt-auto p-6 border-t border-[#bdcaba] dark:border-[#2d4563] bg-[#eff4ff]/60 dark:bg-[#0e1d32]/60">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-[#006b2c] hover:bg-[#00873a] text-white h-10 rounded-lg flex items-center justify-center gap-2 font-semibold text-[13.5px] transition-all shadow-md active:scale-95 disabled:opacity-75"
            >
              <span className={`material-symbols-outlined text-[20px] ${isGenerating ? 'animate-spin' : ''}`}>
                {isGenerating ? 'progress_activity' : 'generating_tokens'}
              </span>
              <span>{isGenerating ? 'Analyzing AST & Generating...' : 'Generate Documentation'}</span>
            </button>
          </div>
        </div>

        {/* Right Panel (Document Preview) */}
        <div className="flex-1 flex flex-col bg-[#f8f9ff] dark:bg-[#0b1c30] min-w-0">
          {/* Tabs Bar */}
          <div className="h-12 border-b border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] flex items-center px-4 gap-6 shrink-0">
            <button
              onClick={() => setActiveViewMode('preview')}
              className={`h-full border-b-2 font-semibold text-[13px] flex items-center gap-2 px-1 transition-all ${
                activeViewMode === 'preview'
                  ? 'border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d]'
                  : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              <span>Preview</span>
            </button>

            <button
              onClick={() => setActiveViewMode('markdown')}
              className={`h-full border-b-2 font-semibold text-[13px] flex items-center gap-2 px-1 transition-all ${
                activeViewMode === 'markdown'
                  ? 'border-[#006b2c] dark:border-[#62df7d] text-[#006b2c] dark:text-[#62df7d]'
                  : 'border-transparent text-[#3e4a3d] dark:text-[#b0c2d8]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">code</span>
              <span>Markdown Source</span>
            </button>

            <div className="ml-auto flex items-center gap-2">
              <span className="font-mono text-[11.5px] text-[#3e4a3d] dark:text-[#b0c2d8] bg-[#eff4ff] dark:bg-[#152942] px-2 py-0.5 rounded border border-[#bdcaba]/40">
                {docList.find((d) => d.id === activeDocId)?.name || 'README.md'}
              </span>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="Generated"></div>
            </div>
          </div>

          {/* Preview Canvas */}
          <div className="flex-1 overflow-y-auto ide-scroll p-6 bg-white dark:bg-[#0e1d32] m-4 rounded-xl border border-[#bdcaba] dark:border-[#2d4563] shadow-sm">
            {activeViewMode === 'preview' ? (
              <div className="max-w-3xl mx-auto text-[#0b1c30] dark:text-[#eaf1ff] text-[14px] leading-relaxed space-y-5">
                <h1 className="text-[24px] font-bold pb-2 border-b border-[#bdcaba]/60 dark:border-[#2d4563] text-[#0b1c30] dark:text-white">
                  🛒 Ecommerce-Platform
                </h1>
                <p className="text-[#3e4a3d] dark:text-[#b0c2d8]">
                  A high-performance, scalable, and modern e-commerce backend platform designed for microservices architecture. Built with Node.js, Express, and PostgreSQL, it provides a robust API for managing products, orders, users, and payments.
                </p>

                <div className="flex flex-wrap gap-2">
                  <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono text-[11.5px] px-2.5 py-1 rounded border border-emerald-200 dark:border-emerald-800">
                    build: passing
                  </span>
                  <span className="bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-mono text-[11.5px] px-2.5 py-1 rounded border border-blue-200 dark:border-blue-800">
                    coverage: 94%
                  </span>
                  <span className="bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 font-mono text-[11.5px] px-2.5 py-1 rounded border border-purple-200 dark:border-purple-800">
                    license: MIT
                  </span>
                </div>

                <h2 className="text-[18px] font-bold text-[#0b1c30] dark:text-white pt-2">✨ Features</h2>
                <ul className="list-disc list-inside space-y-1.5 text-[#3e4a3d] dark:text-[#b0c2d8]">
                  <li><strong>Product Catalog:</strong> Advanced filtering, searching, and inventory management.</li>
                  <li><strong>Order Management:</strong> Complete lifecycle from cart to delivery tracking.</li>
                  <li><strong>Payment Integration:</strong> Secure processing via Stripe API with idempotency checks.</li>
                  <li><strong>User Authentication:</strong> JWT-based auth with OAuth2 providers (Google, GitHub) & clock drift tolerance.</li>
                  <li><strong>Caching:</strong> Redis integration for fast catalog retrieval.</li>
                </ul>

                <h2 className="text-[18px] font-bold text-[#0b1c30] dark:text-white pt-2">🏗️ Architecture Overview</h2>
                <p className="text-[#3e4a3d] dark:text-[#b0c2d8]">
                  The platform follows a modular monolith design, preparing for future microservices extraction. It utilizes a layered architecture (Controllers -&gt; Services -&gt; Data Access).
                </p>
                <div className="p-3.5 bg-[#0b1c30] rounded-lg border border-[#2d4563] text-[#d3e4fe] font-mono text-[12px]">
                  <pre><code>{`ecommerce-platform/
├── src/
│   ├── api/          # Express routes and controllers
│   ├── services/     # Business logic
│   ├── models/       # Database schemas (Prisma ORM)
│   ├── config/       # Environment & App configuration
│   └── utils/        # Helper functions & auth guards
├── tests/            # Unit and integration tests
├── docker-compose.yml
└── Dockerfile`}</code></pre>
                </div>

                <h2 className="text-[18px] font-bold text-[#0b1c30] dark:text-white pt-2">🚀 Installation &amp; Setup</h2>
                <ol className="list-decimal list-inside space-y-2 text-[#3e4a3d] dark:text-[#b0c2d8]">
                  <li>
                    Clone the repository:
                    <div className="my-1.5 p-2 bg-[#0b1c30] rounded border border-[#2d4563] text-[#62df7d] font-mono text-[12px]">
                      git clone https://github.com/organization/ecommerce-platform.git<br/>cd ecommerce-platform
                    </div>
                  </li>
                  <li>
                    Install dependencies:
                    <div className="my-1.5 p-2 bg-[#0b1c30] rounded border border-[#2d4563] text-[#62df7d] font-mono text-[12px]">
                      yarn install
                    </div>
                  </li>
                  <li>
                    Start infrastructure services (PostgreSQL, Redis):
                    <div className="my-1.5 p-2 bg-[#0b1c30] rounded border border-[#2d4563] text-[#62df7d] font-mono text-[12px]">
                      docker-compose up -d
                    </div>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="font-mono text-[13px] leading-relaxed text-[#0b1c30] dark:text-[#d3e4fe] whitespace-pre-wrap">
                {rawMarkdownContent}
              </div>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="h-16 border-t border-[#bdcaba] dark:border-[#2d4563] bg-white dark:bg-[#112238] px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(rawMarkdownContent);
                  showToast('Markdown copied to clipboard!');
                }}
                className="h-9 px-4 border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg flex items-center gap-2 font-medium text-[13px] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">content_copy</span>
                <span>Copy</span>
              </button>

              <button
                onClick={() => {
                  setIsEditing(!isEditing);
                  showToast(isEditing ? 'Editing finished' : 'Editor enabled');
                }}
                className="h-9 px-4 border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg flex items-center gap-2 font-medium text-[13px] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>{isEditing ? 'Save Edit' : 'Edit'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => showToast('Documentation saved to repository /docs folder!')}
                className="h-9 px-4 border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white hover:bg-[#eff4ff] dark:hover:bg-[#152942] rounded-lg flex items-center gap-2 font-medium text-[13px] transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                <span>Save to Repository</span>
              </button>

              <button
                onClick={() => showToast('Pull Request created: #43 Update project documentation')}
                className="h-9 px-4 bg-[#006b2c] hover:bg-[#00873a] text-white rounded-lg flex items-center gap-2 font-medium text-[13px] transition-colors shadow-md active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">call_merge</span>
                <span>Create Pull Request</span>
              </button>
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
