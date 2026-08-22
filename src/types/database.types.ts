export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedSource: "auth"
          }
        ]
      }
      repositories: {
        Row: {
          id: string
          user_id: string
          github_repo_id: number | null
          owner: string
          name: string
          full_name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          github_repo_id?: number | null
          owner: string
          name: string
          full_name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          github_repo_id?: number | null
          owner?: string
          name?: string
          full_name?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "repositories_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      pull_requests: {
        Row: {
          id: string
          repository_id: string
          github_pr_id: number | null
          number: number
          title: string
          state: string
          head_sha: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          repository_id: string
          github_pr_id?: number | null
          number: number
          title: string
          state: string
          head_sha: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          repository_id?: string
          github_pr_id?: number | null
          number?: number
          title?: string
          state?: string
          head_sha?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pull_requests_repository_id_fkey"
            columns: ["repository_id"]
            referencedRelation: "repositories"
            referencedSource: "public"
          }
        ]
      }
      reviews: {
        Row: {
          id: string
          pull_request_id: string
          provider: string
          status: string
          risk_level: string | null
          summary: string | null
          created_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          pull_request_id: string
          provider: string
          status: string
          risk_level?: string | null
          summary?: string | null
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          pull_request_id?: string
          provider?: string
          status?: string
          risk_level?: string | null
          summary?: string | null
          created_at?: string
          completed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_pull_request_id_fkey"
            columns: ["pull_request_id"]
            referencedRelation: "pull_requests"
            referencedSource: "public"
          }
        ]
      }
      review_comments: {
        Row: {
          id: string
          review_id: string
          path: string
          line: number
          severity: string
          category: string
          message: string
          suggested_fix: string | null
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          path: string
          line: number
          severity: string
          category: string
          message: string
          suggested_fix?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          review_id?: string
          path?: string
          line?: number
          severity?: string
          category?: string
          message?: string
          suggested_fix?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_comments_review_id_fkey"
            columns: ["review_id"]
            referencedRelation: "reviews"
            referencedSource: "public"
          }
        ]
      }
    }
  }
}
