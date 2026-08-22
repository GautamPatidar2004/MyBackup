-- 20260823000000_init_auth_and_schema.sql
-- Create initial schema for SentryGuard AI

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- 2. Repositories Table
create table public.repositories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  github_repo_id bigint,
  owner text not null,
  name text not null,
  full_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, owner, name)
);

-- Enable RLS for repositories
alter table public.repositories enable row level security;

-- 3. Pull Requests Table
create table public.pull_requests (
  id uuid default gen_random_uuid() primary key,
  repository_id uuid references public.repositories(id) on delete cascade not null,
  github_pr_id bigint,
  number integer not null,
  title text not null,
  state text not null,
  head_sha text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(repository_id, number)
);

-- Enable RLS for pull_requests
alter table public.pull_requests enable row level security;

-- 4. Reviews Table
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  pull_request_id uuid references public.pull_requests(id) on delete cascade not null,
  provider text not null, -- e.g., 'gemini', 'openai', 'anthropic'
  status text not null, -- e.g., 'pending', 'completed', 'failed'
  risk_level text, -- e.g., 'low', 'medium', 'high'
  summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone
);

-- Enable RLS for reviews
alter table public.reviews enable row level security;

-- 5. Review Comments Table
create table public.review_comments (
  id uuid default gen_random_uuid() primary key,
  review_id uuid references public.reviews(id) on delete cascade not null,
  path text not null,
  line integer not null,
  severity text not null, -- e.g., 'info', 'warning', 'error'
  category text not null,
  message text not null,
  suggested_fix text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for review_comments
alter table public.review_comments enable row level security;

-- 6. Indexes for Optimized Querying
create index if not exists idx_repositories_user_id on public.repositories(user_id);
create index if not exists idx_pull_requests_repository_id on public.pull_requests(repository_id);
create index if not exists idx_reviews_pull_request_id on public.reviews(pull_request_id);
create index if not exists idx_review_comments_review_id on public.review_comments(review_id);

-- 7. Trigger: Profile Creation on New User Signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 8. Trigger: updated_at Handling
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create or replace trigger update_profiles_updated_at 
  before update on public.profiles 
  for each row execute procedure public.update_updated_at_column();

create or replace trigger update_repositories_updated_at 
  before update on public.repositories 
  for each row execute procedure public.update_updated_at_column();

create or replace trigger update_pull_requests_updated_at 
  before update on public.pull_requests 
  for each row execute procedure public.update_updated_at_column();

-- 9. Row Level Security Policies

-- Profiles Policies
create policy "Allow users to view their own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Allow users to update their own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

-- Repositories Policies
create policy "Allow users to manage their own repositories" 
  on public.repositories for all 
  using (auth.uid() = user_id);

-- Pull Requests Policies
create policy "Allow users to manage PRs of their repositories" 
  on public.pull_requests for all 
  using (
    exists (
      select 1 from public.repositories r 
      where r.id = repository_id and r.user_id = auth.uid()
    )
  );

-- Reviews Policies
create policy "Allow users to manage reviews of their PRs" 
  on public.reviews for all 
  using (
    exists (
      select 1 from public.pull_requests pr
      join public.repositories r on r.id = pr.repository_id
      where pr.id = pull_request_id and r.user_id = auth.uid()
    )
  );

-- Review Comments Policies
create policy "Allow users to manage comments of their reviews" 
  on public.review_comments for all 
  using (
    exists (
      select 1 from public.reviews rev
      join public.pull_requests pr on pr.id = rev.pull_request_id
      join public.repositories r on r.id = pr.repository_id
      where rev.id = review_id and r.user_id = auth.uid()
    )
  );
