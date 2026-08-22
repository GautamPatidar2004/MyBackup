import { supabase, isSupabaseConfigured } from '../supabase/client';
import type {
  GithubRepo,
  GithubPR,
  NormalizedDiffFile,
  DiffMetadata,
  Review,
  AiRouterResult
} from '../types';

export const backendApi = {
  // 1. Authentication & Identity
  auth: {
    async signInWithGithub() {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin,
          scopes: 'repo read:user user:email workflow'
        }
      });
      if (error) throw error;
      return data;
    },

    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },

    async getSession() {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return session;
    },

    onAuthStateChange(callback: (session: any) => void) {
      return supabase.auth.onAuthStateChange((_event, session) => {
        callback(session);
      });
    }
  },

  // 2. GitHub Integration Edge Function
  github: {
    async listRepos(): Promise<GithubRepo[]> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'list-repos' }
      });

      if (error) throw error;
      if (data?.error) {
        if (data.code === 'GITHUB_NOT_CONNECTED') {
          throw new Error('GITHUB_NOT_CONNECTED');
        }
        throw new Error(data.error);
      }
      return data?.data || [];
    },

    async listPrs(owner: string, repo: string): Promise<GithubPR[]> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'list-prs', owner, repo }
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data?.data || [];
    },

    async getTree(owner: string, repo: string, pullNumber?: number, branch?: string): Promise<string[]> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'get-tree', owner, repo, pullNumber, branch }
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data?.data || [];
    },

    async getFile(owner: string, repo: string, path: string, pullNumber?: number, branch?: string): Promise<string | null> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'get-file', owner, repo, path, pullNumber, branch }
      });

      if (error) throw error;
      return data?.data ?? null;
    },

    async searchRepo(owner: string, repo: string, query: string, pullNumber?: number, branch?: string): Promise<string[]> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'search-repo', owner, repo, query, pullNumber, branch }
      });

      if (error) throw error;
      return data?.data || [];
    },

    async initWorkspace(owner: string, repo: string, pullNumber?: number, branch?: string): Promise<boolean> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'init-workspace', owner, repo, pullNumber, branch }
      });

      if (error) throw error;
      return !!data?.success;
    },

    async storeToken(providerToken: string): Promise<boolean> {
      const { data, error } = await supabase.functions.invoke('github-integration', {
        method: 'POST',
        body: { action: 'store-token', providerToken }
      });

      if (error) throw error;
      return !!data?.success;
    }
  },

  // 3. Pull Request Diff Extraction Edge Function
  diff: {
    async fetchPrDiff(owner: string, repo: string, pullNumber: number, repositoryId?: string): Promise<{
      files: NormalizedDiffFile[];
      metadata: DiffMetadata | null;
    }> {
      const { data, error } = await supabase.functions.invoke('pull-request-diff', {
        method: 'POST',
        body: { owner, repo, pullNumber, repositoryId }
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      return {
        files: data?.data || [],
        metadata: data?.metadata || null
      };
    }
  },

  // 4. AI Code Review & Publishing Edge Function
  review: {
    async triggerReview(params: {
      prDiff: NormalizedDiffFile[];
      pullRequestId: string;
      testMode?: string;
    }): Promise<{
      reviewId: string;
      riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
      issuesCount: number;
      summary: string;
      issues: any[];
    }> {
      const { data, error } = await supabase.functions.invoke('review-code', {
        method: 'POST',
        body: {
          action: 'review',
          prDiff: params.prDiff,
          pullRequestId: params.pullRequestId,
          testMode: params.testMode
        }
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Review generation failed');

      return data.data;
    },

    async publishReview(reviewId: string): Promise<{ publishedCount: number; message: string }> {
      const { data, error } = await supabase.functions.invoke('review-code', {
        method: 'POST',
        body: {
          action: 'publish',
          reviewId
        }
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Publish to GitHub failed');

      return {
        publishedCount: data.publishedCount || 0,
        message: data.message || 'Published successfully'
      };
    }
  },

  // 5. Multi-Model AI Router Edge Function
  aiRouter: {
    async executePrompt<T = any>(params: {
      prompt: string;
      schema?: string[] | null;
      preferredProvider?: 'gemini' | 'groq' | 'ollama';
      testMode?: string;
    }): Promise<AiRouterResult<T>> {
      const { data, error } = await supabase.functions.invoke('ai-router', {
        method: 'POST',
        body: {
          prompt: params.prompt,
          schema: params.schema || null,
          preferredProvider: params.preferredProvider || 'ollama',
          testMode: params.testMode
        }
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'AI Router execution failed');

      return data;
    },

    async testFallback(mode: string): Promise<any> {
      const { data, error } = await supabase.functions.invoke('ai-router', {
        method: 'POST',
        body: {
          prompt: 'Test AI fallback routing capabilities',
          schema: ['score', 'summary'],
          testMode: mode
        }
      });

      if (error) throw error;
      return data;
    }
  },

  // 6. PostgreSQL Database Direct Queries (with RLS)
  database: {
    async getRepositories(userId: string) {
      if (!isSupabaseConfigured) return [];
      const { data, error } = await supabase
        .from('repositories')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },

    async importRepository(params: {
      userId: string;
      githubRepoId: number;
      owner: string;
      name: string;
      fullName: string;
    }) {
      if (!isSupabaseConfigured) return null;
      const { data, error } = await supabase
        .from('repositories')
        .insert({
          user_id: params.userId,
          github_repo_id: params.githubRepoId,
          owner: params.owner,
          name: params.name,
          full_name: params.fullName
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    async upsertPullRequest(params: {
      repositoryId: string;
      githubPrId: number;
      number: number;
      title: string;
      state: string;
      headSha: string;
    }) {
      if (!isSupabaseConfigured) return null;
      const { data, error } = await supabase
        .from('pull_requests')
        .upsert({
          repository_id: params.repositoryId,
          github_pr_id: params.githubPrId,
          number: params.number,
          title: params.title,
          state: params.state,
          head_sha: params.headSha
        }, { onConflict: 'repository_id,number' })
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    async getReviewsForRepo(repositoryId: string): Promise<Review[]> {
      if (!isSupabaseConfigured) return [];
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          pull_requests!inner (
            id,
            number,
            title,
            repository_id
          ),
          review_comments (
            *
          )
        `)
        .eq('pull_requests.repository_id', repositoryId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((rev: any) => ({
        id: rev.id,
        repositoryId: rev.pull_requests.repository_id,
        repositoryName: rev.pull_requests.title,
        branch: `PR #${rev.pull_requests.number}`,
        status: rev.status as any,
        score: rev.risk_level === 'low' ? 95 : (rev.risk_level === 'medium' ? 80 : 55),
        riskLevel: rev.risk_level?.toUpperCase() as any,
        issuesCount: rev.review_comments?.length || 0,
        createdAt: new Date(rev.created_at).toISOString().replace('T', ' ').substring(0, 16),
        summary: rev.summary,
        issues: (rev.review_comments || []).map((c: any) => ({
          id: c.id,
          reviewId: c.review_id,
          filePath: c.path,
          line: c.line,
          severity: c.severity,
          category: c.category,
          message: c.message,
          suggestion: c.suggested_fix,
          suggested_fix: c.suggested_fix
        }))
      }));
    }
  }
};
