-- supabase/migrations/20260823000001_add_github_comment_id.sql
-- Add github_comment_id column to review_comments

ALTER TABLE public.review_comments 
ADD COLUMN IF NOT EXISTS github_comment_id bigint;
