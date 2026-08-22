import { useState, useRef, useEffect } from 'react';
import { Send, User as UserIcon, Shield, RefreshCw } from 'lucide-react';
import { supabase } from '../supabase/client';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

interface AIChatProps {
  prNumber: number;
  prTitle: string;
  diffContext: string;
  repoOwner: string;
  repoName: string;
}

export default function AIChat({ prNumber, prTitle, diffContext, repoOwner, repoName }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: `Hello! I am ready to answer your questions about PR #${prNumber} ("${prTitle}"). What would you like to know?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchTree = async () => {
      try {
        // Initialize local workspace
        await supabase.functions.invoke('github-integration', {
          method: 'POST',
          body: { action: 'init-workspace', owner: repoOwner, repo: repoName, pullNumber: prNumber }
        });
      } catch (err) {
        console.error('Failed to init workspace:', err);
      }
    };
    fetchTree();
  }, [repoOwner, repoName, prNumber]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      let retrievedFileContext = '';
      let filesToFetch: string[] = [];
      
      // Detect file requests via explicit regex match
      const fileMatch = userMsg.match(/(?:show me|give me|what is inside|show)\s+([a-zA-Z0-9_.\-/]+)/i);
      if (fileMatch && fileMatch[1]) {
        filesToFetch.push(fileMatch[1]);
      } else {
        // Use AI to determine relevant search query or files
        try {
          const reasoningPrompt = `User question: "${userMsg}". To answer this about the repository, we can either search file contents or fetch known file paths. Return JSON with keys "searchQuery" (a brief string for 'git grep', or null if not searching) and "filesToFetch" (array of strings, max 3 paths, or empty array).`;
          const { data: reasoningData, error: reasoningError } = await supabase.functions.invoke('ai-router', {
            method: 'POST',
            body: {
              prompt: reasoningPrompt,
              schema: ['searchQuery', 'filesToFetch'],
              preferredProvider: 'ollama'
            }
          });
          if (!reasoningError && reasoningData?.success) {
            const { searchQuery, filesToFetch: aiFiles } = reasoningData.data;
            if (searchQuery) {
              const { data: searchRes } = await supabase.functions.invoke('github-integration', {
                method: 'POST',
                body: { action: 'search-repo', owner: repoOwner, repo: repoName, pullNumber: prNumber, query: searchQuery }
              });
              if (searchRes?.success && Array.isArray(searchRes.data) && searchRes.data.length > 0) {
                filesToFetch = searchRes.data.slice(0, 3);
              } else if (Array.isArray(aiFiles)) {
                filesToFetch = aiFiles.slice(0, 3);
              }
            } else if (Array.isArray(aiFiles)) {
              filesToFetch = aiFiles.slice(0, 3);
            }
          }
        } catch (err) {
          console.error("Failed reasoning for file retrieval:", err);
        }
      }

      // Fetch all determined files
      if (filesToFetch.length > 0) {
        let fetchedContexts = [];
        for (const filePath of filesToFetch) {
          try {
            const { data: fileData, error: fileError } = await supabase.functions.invoke('github-integration', {
              method: 'POST',
              body: { action: 'get-file', owner: repoOwner, repo: repoName, pullNumber: prNumber, path: filePath }
            });
            if (!fileError && fileData.success && fileData.data) {
              fetchedContexts.push(`\n[System: Successfully retrieved ${filePath}]\n\`\`\`\n${fileData.data}\n\`\`\``);
            } else {
              fetchedContexts.push(`\n[System: The file ${filePath} was not found]`);
            }
          } catch (err) {
            console.error(`Failed to fetch ${filePath}:`, err);
          }
        }
        retrievedFileContext = fetchedContexts.join('\n');
      }

      // Build the prompt context
      let systemContext = `You are a helpful repository-aware AI assistant. The user is asking about Pull Request #${prNumber} titled "${prTitle}".\n\nContext regarding changed files:\n${diffContext}\n\n`;
      if (retrievedFileContext) {
        systemContext += `Repository File Context:\n${retrievedFileContext}\n\n`;
      }
      const chatHistoryStr = newMessages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
      const fullPrompt = `${systemContext}Chat History:\n${chatHistoryStr}\nAssistant:`;

      const { data, error } = await supabase.functions.invoke('ai-router', {
        method: 'POST',
        body: {
          prompt: fullPrompt,
          schema: null,
          preferredProvider: 'ollama'
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to get response');

      setMessages([...newMessages, { role: 'ai', content: data.data }]);
    } catch (err: any) {
      setMessages([...newMessages, { role: 'ai', content: `**Error**: ${err.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl shadow-sm h-[600px]">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2 rounded-t-xl">
        <Shield className="h-5 w-5 text-indigo-600" />
        <h3 className="font-bold text-slate-800">SentryGuard AI Assistant</h3>
        <span className="ml-auto text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Ollama Backend</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-indigo-600 text-white shadow-md'}`}>
              {msg.role === 'user' ? <UserIcon className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-tl-none'}`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 flex-row">
            <div className="shrink-0 h-8 w-8 rounded-full flex items-center justify-center bg-indigo-600 text-white shadow-md">
              <Shield className="h-4 w-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-2 text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span className="text-xs font-semibold">Generating response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-100 bg-white rounded-b-xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about PR #${prNumber}...`}
            className="flex-1 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center disabled:opacity-50 transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
