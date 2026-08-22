import React, { useState } from 'react';
import { supabase } from '../supabase/client';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName }
          }
        });
        if (error) throw error;
        setSuccessMessage('Registration successful! Please check your email.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubOAuth = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin,
          scopes: 'repo read:user user:email workflow'
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setErrorMessage(err.message || 'GitHub OAuth failed');
    }
  };

  return (
    <div className="flex items-center justify-center p-2">
      <div className="w-full bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-2.5 mb-5 border-b border-[#bdcaba]/30 dark:border-[#2d4563] pb-4">
          <div className="w-9 h-9 rounded-xl bg-[#006b2c] text-white flex items-center justify-center shadow-xs">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
          </div>
          <div>
            <h2 className="text-[17px] font-bold text-[#0b1c30] dark:text-white">
              {isSignUp ? 'Create DEVX Account' : 'Sign in to DEVX Copilot'}
            </h2>
            <p className="text-[11.5px] text-[#6e7b6c] dark:text-[#b0c2d8]">Access AI code reviews, diff scanning, and AST indexing.</p>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-[12px] rounded-lg border border-red-200 dark:border-red-800">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[12px] rounded-lg border border-emerald-200 dark:border-emerald-800">
            {successMessage}
          </div>
        )}

        {/* GitHub OAuth Button */}
        <button
          onClick={handleGithubOAuth}
          type="button"
          className="w-full py-2.5 px-4 bg-[#0b1c30] dark:bg-[#0e1d32] hover:bg-[#1b324f] border border-[#bdcaba] dark:border-[#2d4563] text-white font-semibold rounded-lg text-[13px] flex items-center justify-center gap-2 transition-all shadow-xs mb-4"
        >
          <span className="material-symbols-outlined text-[18px]">code</span>
          <span>Continue with GitHub</span>
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-[#bdcaba]/40 dark:bg-[#2d4563]" />
          <span className="text-[11px] text-[#6e7b6c] uppercase font-bold tracking-wider">or with email</span>
          <div className="flex-1 h-px bg-[#bdcaba]/40 dark:bg-[#2d4563]" />
        </div>

        <form onSubmit={handleAuth} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
                placeholder="Alex Morgan"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
              placeholder="alex@ecommerce.com"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6e7b6c] uppercase tracking-wider mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] dark:border-[#2d4563] rounded-lg text-[13px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#006b2c]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#006b2c] hover:bg-[#00873a] text-white font-semibold rounded-lg text-[13px] transition-colors shadow-sm mt-2"
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center text-[12px]">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#006b2c] dark:text-[#62df7d] font-semibold hover:underline"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
}
