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

    const token = authHeader.replace('Bearer ', '');
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    const body = await req.json().catch(() => ({}));
    const { action, owner, repo, providerToken } = body;

    const isMockMode = !supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('placeholder-url');
    if (isMockMode) {
      return handleMockActions(action, owner, repo, body);
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      db: { schema: 'auth' },
      auth: { persistSession: false }
    });

    const supabasePublicAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid user session' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    // ── store-token ──────────────────────────────────────────────────────────
    if (action === 'store-token') {
      if (!providerToken) {
        return new Response(JSON.stringify({ error: 'Missing providerToken' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const { error: upsertError } = await supabasePublicAdmin
        .from('user_tokens')
        .upsert({
          user_id: user.id,
          github_token: providerToken,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (upsertError) {
        return new Response(JSON.stringify({ error: `Failed to save token: ${upsertError.message}` }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }

      return new Response(JSON.stringify({ success: true, message: 'Token saved successfully' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── Retrieve stored GitHub token ─────────────────────────────────────────
    const { data: tokenData, error: tokenError } = await supabasePublicAdmin
      .from('user_tokens')
      .select('github_token')
      .eq('user_id', user.id)
      .maybeSingle();

    if (tokenError || !tokenData || !tokenData.github_token) {
      return new Response(JSON.stringify({
        error: 'GitHub account not connected. Please login via GitHub OAuth.',
        code: 'GITHUB_NOT_CONNECTED'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const githubAccessToken = tokenData.github_token;
    const ghHeaders = {
      'Authorization': `Bearer ${githubAccessToken}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'DevX-AI-Copilot'
    };

    // ── list-repos ────────────────────────────────────────────────────────────
    if (action === 'list-repos') {
      const response = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator', {
        headers: ghHeaders
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`GitHub API error ${response.status}: ${errText}`);
      }

      const repos = await response.json();
      const mappedRepos = repos.map((r: any) => ({
        github_repo_id: r.id,
        name: r.name,
        owner: r.owner.login,
        full_name: r.full_name,
        description: r.description || '',
        url: r.html_url
      }));

      return new Response(JSON.stringify({ success: true, data: mappedRepos }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── list-prs ──────────────────────────────────────────────────────────────
    if (action === 'list-prs') {
      if (!owner || !repo) {
        return new Response(JSON.stringify({ error: 'Missing owner or repo' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls?state=open&per_page=50`, {
        headers: ghHeaders
      });

      if (!response.ok) {
        throw new Error(`GitHub API error ${response.status}`);
      }

      const prs = await response.json();
      const mappedPRs = prs.map((p: any) => ({
        github_pr_id: p.id,
        number: p.number,
        title: p.title,
        state: p.state,
        author: p.user.login,
        source_branch: p.head.ref,
        target_branch: p.base.ref,
        head_sha: p.head.sha
      }));

      return new Response(JSON.stringify({ success: true, data: mappedPRs }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── init-workspace ────────────────────────────────────────────────────────
    // Using GitHub API — no git CLI needed.
    // Just verify repository is accessible, return success.
    if (action === 'init-workspace') {
      if (!owner || !repo) {
        return new Response(JSON.stringify({ error: 'Missing owner or repo' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const { branch, pullNumber } = body;
      const ref = pullNumber ? `pull/${pullNumber}/head` : (branch || 'HEAD');

      // Verify repo is accessible
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: ghHeaders
      });

      if (!repoRes.ok) {
        return new Response(JSON.stringify({ error: `Repository ${owner}/${repo} not accessible (${repoRes.status})` }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      return new Response(JSON.stringify({ success: true, message: 'Workspace ready', ref }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── get-tree ──────────────────────────────────────────────────────────────
    // Uses GitHub Git Trees API (recursive) — works on Supabase Edge Functions.
    if (action === 'get-tree') {
      if (!owner || !repo) {
        return new Response(JSON.stringify({ error: 'Missing owner or repo' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const { branch, pullNumber } = body;

      // Determine the ref to use
      let sha = branch || 'HEAD';

      if (pullNumber) {
        // Get PR head SHA
        const prRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`, {
          headers: ghHeaders
        });
        if (prRes.ok) {
          const prData = await prRes.json();
          sha = prData.head.sha;
        }
      } else {
        // Get default branch SHA
        const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
          headers: ghHeaders
        });
        if (repoRes.ok) {
          const repoData = await repoRes.json();
          const defaultBranch = branch || repoData.default_branch || 'main';
          const branchRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/branches/${defaultBranch}`, {
            headers: ghHeaders
          });
          if (branchRes.ok) {
            const branchData = await branchRes.json();
            sha = branchData.commit.sha;
          }
        }
      }

      // Get recursive file tree
      const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${sha}?recursive=1`, {
        headers: ghHeaders
      });

      if (!treeRes.ok) {
        return new Response(JSON.stringify({ error: `Failed to get repository tree (${treeRes.status})` }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }

      const treeData = await treeRes.json();
      // Filter to blobs (files) only, exclude .git internals and binaries
      const filePaths = (treeData.tree || [])
        .filter((item: any) => item.type === 'blob')
        .map((item: any) => item.path)
        .filter((p: string) => !p.startsWith('.git/') && !p.match(/\.(png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|mp4|mp3|pdf|zip|tar|gz|lock)$/i))
        .slice(0, 500); // cap at 500 files

      return new Response(JSON.stringify({ success: true, data: filePaths }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── get-file ──────────────────────────────────────────────────────────────
    // Uses GitHub Contents API — works on Supabase Edge Functions.
    if (action === 'get-file') {
      const { path: filePath, branch, pullNumber } = body;
      if (!owner || !repo || !filePath) {
        return new Response(JSON.stringify({ error: 'Missing owner, repo, or path' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      if (filePath.includes('..') || filePath.startsWith('/')) {
        return new Response(JSON.stringify({ error: 'Invalid path: path traversal detected' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      let ref = branch || 'HEAD';
      if (pullNumber) {
        const prRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`, {
          headers: ghHeaders
        });
        if (prRes.ok) {
          const prData = await prRes.json();
          ref = prData.head.sha;
        }
      }

      const contentsRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}?ref=${ref}`,
        { headers: ghHeaders }
      );

      if (!contentsRes.ok) {
        return new Response(JSON.stringify({ success: true, data: null, error: 'File not found' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      const contentsData = await contentsRes.json();

      // GitHub returns content as base64-encoded string
      if (contentsData.encoding === 'base64' && contentsData.content) {
        // Deno atob handles base64 decoding
        const decoded = atob(contentsData.content.replace(/\n/g, ''));
        return new Response(JSON.stringify({ success: true, data: decoded }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      // Large files: use download_url
      if (contentsData.download_url) {
        const dlRes = await fetch(contentsData.download_url);
        const text = await dlRes.text();
        return new Response(JSON.stringify({ success: true, data: text }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      return new Response(JSON.stringify({ success: true, data: null, error: 'Could not decode file content' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // ── search-repo ────────────────────────────────────────────────────────────
    // Uses GitHub Code Search API.
    if (action === 'search-repo') {
      const { query, branch } = body;
      if (!owner || !repo || !query) {
        return new Response(JSON.stringify({ success: true, data: [] }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      const searchUrl = `https://api.github.com/search/code?q=${encodeURIComponent(query)}+repo:${owner}/${repo}&per_page=10`;
      const searchRes = await fetch(searchUrl, {
        headers: { ...ghHeaders, 'Accept': 'application/vnd.github.v3+json' }
      });

      if (!searchRes.ok) {
        // Fallback: return empty (search API has rate limits)
        return new Response(JSON.stringify({ success: true, data: [] }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }

      const searchData = await searchRes.json();
      const filePaths = (searchData.items || []).map((item: any) => item.path);

      return new Response(JSON.stringify({ success: true, data: filePaths }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Server error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

// ── Mock Data Fallback ─────────────────────────────────────────────────────────
function handleMockActions(action: string, owner?: string, repo?: string, body?: any) {
  if (action === 'list-repos') {
    return new Response(JSON.stringify({
      success: true, isMock: true, data: [
        { github_repo_id: 101, name: 'sentryguard-agent', owner: 'sentryguard-ai', full_name: 'sentryguard-ai/sentryguard-agent', description: 'Core analysis pipeline', url: 'https://github.com/sentryguard-ai/sentryguard-agent' },
        { github_repo_id: 102, name: 'react-auth-provider', owner: 'octocat', full_name: 'octocat/react-auth-provider', description: 'Simple OAuth provider', url: 'https://github.com/octocat/react-auth-provider' },
      ]
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 });
  }

  if (action === 'list-prs') {
    return new Response(JSON.stringify({
      success: true, isMock: true, data: [
        { github_pr_id: 201, number: 4, title: 'feat: Add AST parsers', state: 'open', author: 'developer-jane', source_branch: 'feat/ast-parsers', target_branch: 'main', head_sha: 'abc123' },
      ]
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 });
  }

  if (action === 'init-workspace') {
    return new Response(JSON.stringify({ success: true, message: 'Mock Workspace ready', isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200
    });
  }

  if (action === 'get-tree') {
    return new Response(JSON.stringify({
      success: true, isMock: true, data: [
        'package.json', 'tsconfig.json', 'README.md', 'index.html',
        'src/main.tsx', 'src/App.tsx', 'src/components/Auth.tsx',
        'src/services/UserService.ts', 'src/services/AuthService.ts',
        'src/controllers/paymentController.ts', 'src/controllers/authController.ts',
        'src/models/User.ts', 'src/config/database.ts'
      ]
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 });
  }

  if (action === 'get-file') {
    const filePath = body?.path || '';
    let content = `// Mock content for: ${filePath}\nconsole.log("Mock file loaded");`;
    if (filePath.includes('package.json')) {
      content = JSON.stringify({ name: repo || 'mock-repo', version: '1.0.0', dependencies: { express: '^4.19.2', react: '^18.0.0' } }, null, 2);
    }
    return new Response(JSON.stringify({ success: true, data: content, isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200
    });
  }

  if (action === 'search-repo') {
    return new Response(JSON.stringify({ success: true, data: ['src/App.tsx', 'src/services/AuthService.ts'], isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200
    });
  }

  return new Response(JSON.stringify({ error: `Mock action not found: ${action}` }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400
  });
}
