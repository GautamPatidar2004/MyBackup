-- supabase/migrations/20260823000002_add_reviews_summary_and_tests.sql
-- Add columns to public.reviews for storing category counts and generated tests

ALTER TABLE public.reviews 
ADD COLUMN IF NOT EXISTS security_issues_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS bug_issues_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS performance_issues_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS quality_issues_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS generated_tests text;
