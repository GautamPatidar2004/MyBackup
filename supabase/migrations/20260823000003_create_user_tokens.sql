-- supabase/migrations/20260823000003_create_user_tokens.sql
-- Create table for storing OAuth provider tokens server-side securely

CREATE TABLE IF NOT EXISTS public.user_tokens (
  user_id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  github_token text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.user_tokens ENABLE ROW LEVEL SECURITY;
