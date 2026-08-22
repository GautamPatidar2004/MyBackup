import { useState, useRef, useEffect } from 'react';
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
      
      const fileMatch = userMsg.match(/(?:show me|give me|what is inside|show)\s+([a-zA-Z0-9_.\-/]+)/i);
      if (fileMatch && fileMatch[1]) {
        filesToFetch.push(fileMatch[1]);
      } else {
        try {
          const reasoningPrompt = `User question: "${userMsg}". Return JSON with keys "searchQuery" and "filesToFetch".`;
          const { data: reasoningData, error: reasoningError } = await supabase.functions.invoke('ai-router', {
            method: 'POST',
            body: {
              prompt: reasoningPrompt,
              schema: ['searchQuery', 'filesToFetch'],
              preferredProvider: 'ollama'
            }
          });
          if (!reasoningError && reasoningData?.success) {
            const { filesToFetch: aiFiles } = reasoningData.data;
            if (Array.isArray(aiFiles)) {
              filesToFetch = aiFiles.slice(0, 3);
            }
          }
        } catch (err) {
          console.error("Failed reasoning for file retrieval:", err);
        }
      }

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
            }
          } catch (err) {
            console.error(`Failed to fetch ${filePath}:`, err);
          }
        }
        retrievedFileContext = fetchedContexts.join('\n');
      }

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
          preferredProvider: 'gemini'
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
    <div className="flex flex-col bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl shadow-sm h-[600px]">
      {/* Header */}
      <div className="p-4 border-b border-[#bdcaba]/40 dark:border-[#2d4563] bg-[#eff4ff] dark:bg-[#0e1d32] flex items-center gap-2 rounded-t-xl">
        <span className="material-symbols-outlined text-[#006b2c] dark:text-[#62df7d]">psychology</span>
        <h3 className="font-bold text-[#0b1c30] dark:text-white text-[14px]">DEVX AI Assistant</h3>
        <span className="ml-auto text-[11px] bg-[#006b2c]/10 text-[#006b2c] dark:text-[#62df7d] px-2.5 py-0.5 rounded-full font-bold">
          PR #{prNumber}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto ide-scroll p-4 space-y-4 bg-[#f8f9ff] dark:bg-[#0b1c30]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-[#006b2c] text-white' : 'bg-[#eff4ff] dark:bg-[#152942] text-[#006b2c] dark:text-[#62df7d] border border-[#bdcaba]'}`}>
              <span className="material-symbols-outlined text-[18px]">{msg.role === 'user' ? 'person' : 'smart_toy'}</span>
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[13px] ${msg.role === 'user' ? 'bg-[#006b2c] text-white rounded-tr-none' : 'bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] text-[#0b1c30] dark:text-white shadow-sm rounded-tl-none'}`}>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 flex-row">
            <div className="shrink-0 h-8 w-8 rounded-full flex items-center justify-center bg-[#eff4ff] dark:bg-[#152942] text-[#006b2c] dark:text-[#62df7d] border border-[#bdcaba]">
              <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            </div>
            <div className="bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-2xl rounded-tl-none px-4 py-2.5 shadow-sm flex items-center gap-2 text-[#6e7b6c] text-[13px]">
              <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
              <span>Synthesizing answer...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#bdcaba]/40 dark:border-[#2d4563] bg-white dark:bg-[#112238] rounded-b-xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask anything about PR #${prNumber}...`}
            className="flex-1 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg px-3 py-2 text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-[#006b2c] hover:bg-[#00873a] text-white px-4 py-2 rounded-lg flex items-center justify-center disabled:opacity-50 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
