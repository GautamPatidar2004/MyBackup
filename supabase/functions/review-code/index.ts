import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    const bodyData = await req.json();
    const action = bodyData.action || 'review'; // 'review' or 'publish'
    const token = authHeader.replace('Bearer ', '');
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    const isMockMode = !supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('placeholder-url');

    // Initialize Supabase Clients
    const supabasePublicAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    const supabaseAuthAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      db: { schema: 'auth' },
      auth: { persistSession: false }
    });

    // Authenticate user session
    const { data: { user }, error: userError } = await supabasePublicAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid user session' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    // -------------------------------------------------------------
    // ACTION: PUBLISH
    // -------------------------------------------------------------
    if (action === 'publish') {
      const { reviewId } = bodyData;
      if (!reviewId) {
        return new Response(JSON.stringify({ error: 'Missing reviewId parameter for publishing' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      // Fetch the review record with nested PR and repository relationship
      const { data: review, error: reviewErr } = await supabasePublicAdmin
        .from('reviews')
        .select(`
          *,
          pull_requests (
            *,
            repositories (
              *
            )
          )
        `)
        .eq('id', reviewId)
        .single();

      if (reviewErr || !review) {
        return new Response(JSON.stringify({ error: `Review not found: ${reviewErr?.message}` }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        });
      }

      // Fetch review comments
      const { data: comments, error: commentsErr } = await supabasePublicAdmin
        .from('review_comments')
        .select('*')
        .eq('review_id', reviewId);

      if (commentsErr || !comments) {
        return new Response(JSON.stringify({ error: `Failed to load review comments: ${commentsErr?.message}` }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }

      if (isMockMode) {
        return new Response(JSON.stringify({
          success: true,
          message: "Mock published to GitHub successfully",
          publishedCount: comments.length
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      // Fetch user's GitHub provider token from public.user_tokens
      const { data: tokenData, error: tokenError } = await supabasePublicAdmin
        .from('user_tokens')
        .select('github_token')
        .eq('user_id', user.id)
        .maybeSingle();

      if (tokenError || !tokenData || !tokenData.github_token) {
        return new Response(JSON.stringify({ error: 'GitHub OAuth credentials not connected' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const githubAccessToken = tokenData.github_token;
      const owner = review.pull_requests.repositories.owner;
      const repo = review.pull_requests.repositories.name;
      const pullNumber = review.pull_requests.number;
      const headSha = review.pull_requests.head_sha;

      // 1. Fetch existing PR review comments to prevent duplicates
      const ghCommentsResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/comments`, {
        headers: {
          'Authorization': `Bearer ${githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'SentryGuardAI'
        }
      });

      let existingComments: any[] = [];
      if (ghCommentsResponse.ok) {
        existingComments = await ghCommentsResponse.json();
      }

      // 2. Fetch PR changed files to validate paths and lines
      const ghFilesResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/files?per_page=100`, {
        headers: {
          'Authorization': `Bearer ${githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'SentryGuardAI'
        }
      });

      if (!ghFilesResponse.ok) {
        return new Response(JSON.stringify({ error: 'Failed to retrieve PR diff files from GitHub' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const ghFiles = await ghFilesResponse.json();
      const validDiffLines = new Map<string, Set<number>>();
      
      ghFiles.forEach((file: any) => {
        const lines = new Set<number>();
        if (file.patch) {
          let currentLine = 0;
          let currentOriginalLine = 0;
          const patchLines = file.patch.split('\n');
          for (const line of patchLines) {
            if (line.startsWith('@@')) {
              const match = line.match(/@@\s+-(\d+),?\d*\s+\+(\d+),?\d*\s+@@/);
              if (match) {
                currentOriginalLine = parseInt(match[1], 10);
                currentLine = parseInt(match[2], 10);
              }
            } else if (line.startsWith('+') && !line.startsWith('+++')) {
              lines.add(currentLine);
              currentLine++;
            } else if (line.startsWith('-') && !line.startsWith('---')) {
              lines.add(currentOriginalLine);
              currentOriginalLine++;
            } else {
              currentLine++;
              currentOriginalLine++;
            }
          }
        }
        validDiffLines.set(file.filename, lines);
      });

      let publishedCount = 0;

      // 3. Post non-duplicate comments
      for (const comment of comments) {
        // Skip already published comment
        if (comment.github_comment_id) {
          continue;
        }

        // Validate path and line exist in current PR diff
        if (!validDiffLines.has(comment.path)) {
          console.warn(`[Publisher] Skipping comment: Path ${comment.path} not in PR diff`);
          continue;
        }
        const lines = validDiffLines.get(comment.path);
        if (lines && !lines.has(comment.line)) {
          console.warn(`[Publisher] Skipping comment: Line ${comment.line} not in PR diff for file ${comment.path}`);
          continue;
        }

        // Validate duplicates: check if there's any existing comment with same path and line
        const isDuplicate = existingComments.some((gc: any) => 
          gc.path === comment.path && 
          gc.line === comment.line &&
          (gc.body || '').includes(comment.message)
        );

        if (isDuplicate) {
          console.log(`[Publisher] Skipping duplicate comment on ${comment.path}:${comment.line}`);
          continue;
        }

        // Format suggestion block correctly
        let bodyContent = `### [SentryGuard AI - ${comment.category}]
**Severity:** ${comment.severity.toUpperCase()}

${comment.message}`;

        if (comment.suggested_fix) {
          let cleanFix = comment.suggested_fix.trim();
          // Remove potential leading/trailing markdown code ticks returned by AI
          cleanFix = cleanFix.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
          
          bodyContent += `\n\n\`\`\`suggestion\n${cleanFix}\n\`\`\``;
        }

        try {
          const createCommentResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/comments`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${githubAccessToken}`,
              'Accept': 'application/vnd.github.v3+json',
              'Content-Type': 'application/json',
              'User-Agent': 'SentryGuardAI'
            },
            body: JSON.stringify({
              body: bodyContent,
              commit_id: headSha,
              path: comment.path,
              line: comment.line,
              side: 'RIGHT'
            })
          });

          if (!createCommentResponse.ok) {
            const errBody = await createCommentResponse.text();
            console.error(`[Publisher] GitHub API post failed: ${createCommentResponse.status} - ${errBody}`);
            continue; // Skip failing comment
          }

          const responseData = await createCommentResponse.json();
          const ghCommentId = responseData.id;

          // Update comment status in database
          await supabasePublicAdmin
            .from('review_comments')
            .update({ github_comment_id: ghCommentId })
            .eq('id', comment.id);

          publishedCount++;

        } catch (postErr: any) {
          console.error(`[Publisher] Failed to post comment on ${comment.path}:${comment.line}: ${postErr.message}`);
          continue; // Keep publishing other comments
        }
      }

      return new Response(JSON.stringify({
        success: true,
        message: `Successfully published comments to GitHub.`,
        publishedCount
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // -------------------------------------------------------------
    // ACTION: REVIEW (Default)
    // -------------------------------------------------------------
    const { prDiff, pullRequestId, testMode } = bodyData;
    if (!prDiff || !pullRequestId) {
      return new Response(JSON.stringify({ error: 'Missing prDiff or pullRequestId parameters' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    if (isMockMode) {
      return handleMockReview(pullRequestId);
    }

    // Insert initial Review record in state 'processing'
    const { data: review, error: reviewErr } = await supabasePublicAdmin
      .from('reviews')
      .insert({
        pull_request_id: pullRequestId,
        provider: 'ai-router',
        status: 'processing'
      })
      .select()
      .single();

    if (reviewErr || !review) {
      throw new Error(`Failed to create review record: ${reviewErr?.message}`);
    }

    const reviewId = review.id;

    try {
      const structuredPrompt = constructReviewPrompt(prDiff);

      // Invoke local AI Router Edge Function
      const aiRouterUrl = `${supabaseUrl}/functions/v1/ai-router`;
      const routerResponse = await fetch(aiRouterUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: structuredPrompt,
          schema: ['summary', 'risk_level', 'issues'],
          testMode
        })
      });

      if (!routerResponse.ok) {
        let errMsg = `AI Router returned status ${routerResponse.status}`;
        try {
          const errData = await routerResponse.json();
          if (errData.error) errMsg = errData.error;
        } catch (_) {}
        throw new Error(errMsg);
      }

      const routerResult = await routerResponse.json();
      if (!routerResult.success || !routerResult.data) {
        throw new Error(routerResult.error || 'AI Router failed to return results');
      }

      const aiResponse = routerResult.data;

      // Strict validation of response schema
      const riskLevel = validateRiskLevel(aiResponse.risk_level);
      const issues = validateIssues(aiResponse.issues, prDiff);

      // Save completed review results in database
      const { error: updateError } = await supabasePublicAdmin
        .from('reviews')
        .update({
          status: 'completed',
          risk_level: riskLevel,
          summary: aiResponse.summary,
          completed_at: new Date().toISOString(),
          provider: routerResult.provider || 'ai-router'
        })
        .eq('id', reviewId);

      if (updateError) throw updateError;

      // Save issues into review_comments table
      if (issues.length > 0) {
        const commentsToInsert = issues.map((iss: any) => ({
          review_id: reviewId,
          path: iss.path,
          line: iss.line,
          severity: iss.severity,
          category: iss.category,
          message: iss.message,
          suggested_fix: iss.suggested_fix
        }));

        const { error: commentsError } = await supabasePublicAdmin
          .from('review_comments')
          .insert(commentsToInsert);

        if (commentsError) throw commentsError;
      }

      return new Response(JSON.stringify({
        success: true,
        data: {
          reviewId,
          status: 'completed',
          riskLevel,
          summary: aiResponse.summary,
          issuesCount: issues.length,
          issues
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });

    } catch (innerErr: any) {
      console.error(`[Review-Code] Inner error: ${innerErr.message}`);
      
      await supabasePublicAdmin
        .from('reviews')
        .update({
          status: 'failed',
          summary: `Review failed: ${innerErr.message}`,
          completed_at: new Date().toISOString()
        })
        .eq('id', reviewId);

      return new Response(JSON.stringify({
        success: false,
        error: innerErr.message || 'Error occurred during review processing'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Server error occurred' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

// Prompt constructor containing git diff changes
function constructReviewPrompt(prDiff: any[]): string {
  const diffString = JSON.stringify(prDiff, null, 2);
  
  return `You are an expert AI code reviewer. Your job is to perform a detailed security, bug, performance, and code-quality review of the git diff changes.

DIFF CONTENT:
${diffString}

INSTRUCTIONS:
1. Review only files, paths, and lines present in the supplied diff.
2. NEVER invent file paths or line numbers.
3. Detect:
   - Security vulnerabilities (SQL Injection, XSS, hardcoded secrets, authentication bugs, insecure functions).
   - Core logical bugs or runtime risks (null/undefined pointers, unhandled promises).
   - Obvious performance issues.
   - Significant quality deviations.
4. Avoid low-confidence warnings.
5. Provide a concrete suggested fix for each issue. If a safe concrete replacement cannot be determined, set suggested_fix to an empty string.
6. For suggested_fix, provide ONLY the replacement code lines to solve the issue, aligned with the original indentation and matching the exact surrounding syntax. Do not include explanations, markdown wrappers, or surrounding code block backticks.

OUTPUT FORMAT:
Your response must be a strict JSON object matches this exact schema:
{
  "summary": "High level description of findings",
  "risk_level": "LOW" | "MEDIUM" | "HIGH",
  "issues": [
    {
      "path": "exact file path from the diff",
      "line": integer line number in the diff where the issue is present,
      "severity": "LOW" | "MEDIUM" | "HIGH",
      "category": "SECURITY" | "BUG" | "PERFORMANCE" | "QUALITY",
      "message": "Clear explanation of findings",
      "suggested_fix": "Exact replacement code string, preserving indentation, or empty string"
    }
  ]
}`;
}

// Validator for Risk Level
function validateRiskLevel(level?: string): string {
  const clean = (level || '').toUpperCase();
  if (clean === 'LOW' || clean === 'MEDIUM' || clean === 'HIGH') {
    return clean;
  }
  return 'MEDIUM';
}

// Validator to verify issues match PR diff
function validateIssues(issues: any[], prDiff: any[]): any[] {
  if (!Array.isArray(issues)) return [];

  const validDiffPaths = new Map<string, Set<number>>();
  prDiff.forEach(file => {
    const lines = new Set<number>();
    if (file.changedLineInfo?.added) {
      file.changedLineInfo.added.forEach((l: number) => lines.add(l));
    }
    if (file.changedLineInfo?.deleted) {
      file.changedLineInfo.deleted.forEach((l: number) => lines.add(l));
    }
    validDiffPaths.set(file.filePath, lines);
  });

  const validated: any[] = [];
  
  issues.forEach(issue => {
    const filePath = issue.path;
    const lineNumber = parseInt(issue.line, 10);

    if (!validDiffPaths.has(filePath)) {
      console.warn(`[Review-Validator] Dropping issue with invalid path: ${filePath}`);
      return;
    }

    const validLines = validDiffPaths.get(filePath);
    if (validLines && !validLines.has(lineNumber)) {
      console.warn(`[Review-Validator] Dropping issue with invalid line ${lineNumber} in file ${filePath}`);
      return;
    }

    const severity = (issue.severity || 'MEDIUM').toUpperCase();
    const category = (issue.category || 'QUALITY').toUpperCase();

    validated.push({
      path: filePath,
      line: lineNumber,
      severity: ['LOW', 'MEDIUM', 'HIGH'].includes(severity) ? severity : 'MEDIUM',
      category: ['SECURITY', 'BUG', 'PERFORMANCE', 'QUALITY'].includes(category) ? category : 'QUALITY',
      message: issue.message || 'Issue found',
      suggested_fix: issue.suggested_fix || ''
    });
  });

  return validated;
}

// Helper for Mock review runs in sandbox mode
function handleMockReview(pullRequestId: string) {
  const mockReviewId = `rev-${Date.now()}`;
  return new Response(JSON.stringify({
    success: true,
    data: {
      reviewId: mockReviewId,
      status: 'completed',
      riskLevel: 'HIGH',
      summary: 'Mock Security Review completed successfully.',
      issuesCount: 2,
      issues: [
        {
          path: 'src/controllers/authController.ts',
          line: 12,
          severity: 'HIGH',
          category: 'SECURITY',
          message: 'SQL Injection vulnerability detected. User input is appended directly into the query string.',
          suggested_fix: 'Use parameterized query placeholders like db.query("SELECT * FROM users WHERE email = $1", [email])'
        },
        {
          path: 'package.json',
          line: 16,
          severity: 'MEDIUM',
          category: 'QUALITY',
          message: 'An outdated lodash dependency version is declared.',
          suggested_fix: 'Upgrade lodash to latest stable version ^4.17.21'
        }
      ]
    },
    isMock: true
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 200,
  });
}
