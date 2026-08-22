export interface Repository {
  id: string;
  name: string;
  owner: string;
  description?: string;
  status: 'active' | 'inactive';
  lastReviewAt?: string;
  url?: string;
  dbId?: string;
  github_repo_id?: number;
}

export interface ReviewIssue {
  id: string;
  reviewId: string;
  filePath: string;
  line: number;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'critical' | 'suggestion';
  category: string;
  suggestion?: string;
  suggested_fix?: string;
}

export interface Review {
  id: string;
  repositoryId: string;
  repositoryName: string;
  branch: string;
  status: 'pending' | 'completed' | 'failed';
  score?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  issuesCount: number;
  createdAt: string;
  issues?: ReviewIssue[];
  summary?: string;
}

export interface Settings {
  githubToken?: string;
  aiProvider: 'gemini' | 'groq' | 'ollama' | 'openai' | 'anthropic';
  customPrompt?: string;
  autoReview: boolean;
}

export interface GithubRepo {
  github_repo_id: number;
  name: string;
  owner: string;
  full_name: string;
  description: string;
  url: string;
}

export interface GithubPR {
  github_pr_id: number;
  number: number;
  title: string;
  state: string;
  author: string;
  source_branch: string;
  target_branch: string;
  head_sha: string;
}

export interface NormalizedDiffFile {
  filePath: string;
  status: string;
  additions: number;
  deletions: number;
  patch: string;
  changedLineInfo: {
    added: number[];
    deleted: number[];
  };
}

export interface DiffMetadata {
  headSha: string;
  state: string;
  filesChanged: number;
  additions: number;
  deletions: number;
}

export interface AiRouterResult<T = any> {
  provider: string;
  success: boolean;
  data: T;
  error?: string;
}
