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

  return (
    <div className="flex items-center justify-center min-h-[400px] p-6">
      <div className="w-full max-w-md bg-white dark:bg-[#112238] border border-[#bdcaba] dark:border-[#2d4563] rounded-xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-[#006b2c] text-[24px]">terminal</span>
          <h2 className="text-[18px] font-bold text-[#0b1c30] dark:text-white">
            {isSignUp ? 'Create DEVX Account' : 'Sign in to DEVX'}
          </h2>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-[12px] rounded-lg border border-red-200">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-[12px] rounded-lg border border-emerald-200">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-[12px] font-semibold mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] rounded-lg text-[13px]"
                placeholder="Alex Morgan"
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] rounded-lg text-[13px]"
              placeholder="alex@ecommerce.com"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9ff] dark:bg-[#0e1d32] border border-[#bdcaba] rounded-lg text-[13px]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-[#006b2c] hover:bg-[#00873a] text-white font-semibold rounded-lg text-[13px] transition-colors"
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center text-[12px]">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#006b2c] dark:text-[#62df7d] hover:underline"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
}
