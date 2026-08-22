export interface Repository {
  id: string;
  name: string;
  owner: string;
  description?: string;
  status: 'active' | 'inactive';
  lastReviewAt?: string;
  url?: string;
}

export interface ReviewIssue {
  id: string;
  reviewId: string;
  filePath: string;
  line: number;
  message: string;
  severity: 'info' | 'warning' | 'error';
  category: string;
  suggestion?: string;
}

export interface Review {
  id: string;
  repositoryId: string;
  repositoryName: string;
  branch: string;
  status: 'pending' | 'completed' | 'failed';
  score?: number;
  issuesCount: number;
  createdAt: string;
  issues?: ReviewIssue[];
}

export interface Settings {
  githubToken?: string;
  aiProvider: 'openai' | 'anthropic' | 'gemini';
  customPrompt?: string;
  autoReview: boolean;
}
