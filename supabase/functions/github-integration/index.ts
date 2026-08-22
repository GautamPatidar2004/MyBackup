import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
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

    // Parse requested action and payload
    const body = await req.json().catch(() => ({}));
    const { action, owner, repo, providerToken } = body;

    // If local dev placeholders are active or config is missing, return high-quality mock data
    const isMockMode = !supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('placeholder-url');

    if (isMockMode) {
      return handleMockActions(action, owner, repo);
    }

    // Initialize Supabase Admin Client for Auth schema
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      db: { schema: 'auth' },
      auth: { persistSession: false }
    });

    // Initialize Supabase Admin Client for Public schema
    const supabasePublicAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    // 1. Authenticate User JWT
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid user session' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    // Handle store-token action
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

    // 2. Query public.user_tokens for GitHub OAuth token
    const { data: tokenData, error: tokenError } = await supabasePublicAdmin
      .from('user_tokens')
      .select('github_token')
      .eq('user_id', user.id)
      .maybeSingle();

    if (tokenError || !tokenData || !tokenData.github_token) {
      // If user does not have a stored token, return GITHUB_NOT_CONNECTED
      return new Response(JSON.stringify({
        error: 'GitHub account not connected. Please login via GitHub OAuth.',
        code: 'GITHUB_NOT_CONNECTED'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const githubAccessToken = tokenData.github_token;

    // 3. Perform GitHub API requests
    if (action === 'list-repos') {
      const response = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated', {
        headers: {
          'Authorization': `Bearer ${githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'SentryGuardAI'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API returned status ${response.status}`);
      }

      const repos = await response.json();
      const mappedRepos = repos.map((r: any) => ({
        github_repo_id: r.id,
        name: r.name,
        owner: r.owner.login,
        full_name: r.full_name,
        description: r.description,
        url: r.html_url
      }));

      return new Response(JSON.stringify({ success: true, data: mappedRepos }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    } 
    
    if (action === 'list-prs') {
      if (!owner || !repo) {
        return new Response(JSON.stringify({ error: 'Missing owner or repo parameter' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }

      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls?state=open`, {
        headers: {
          'Authorization': `Bearer ${githubAccessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'SentryGuardAI'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API returned status ${response.status}`);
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

    if (action === 'init-workspace') {
      const { pullNumber } = body;
      if (!owner || !repo || !pullNumber) {
        return new Response(JSON.stringify({ error: 'Missing owner, repo, or pullNumber' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
      }
      
      const workspaceId = `${owner}_${repo}_pr_${pullNumber}`;
      const tempBase = Deno.env.get("TEMP") || Deno.env.get("TMP") || "/tmp";
      const workspaceDir = `${tempBase.replace(/\\/g, '/')}/sentryguard_repos/${workspaceId}`;
      
      let needsClone = true;
      try {
        const stat = await Deno.stat(workspaceDir);
        if (stat.isDirectory) {
          needsClone = false;
        }
      } catch (e) {
        // Does not exist, needs clone
      }

      try {
        await Deno.mkdir(`${tempBase.replace(/\\/g, '/')}/sentryguard_repos`, { recursive: true });
      } catch (e) {}
      
      if (needsClone) {
        const cloneCmd = new Deno.Command("git", {
          args: ["clone", "--no-checkout", `https://x-access-token:${githubAccessToken}@github.com/${owner}/${repo}.git`, workspaceDir]
        });
        const cloneRes = await cloneCmd.output();
        if (!cloneRes.success) {
          // Cleanup failed clone to avoid corrupt state
          try { await Deno.remove(workspaceDir, { recursive: true }); } catch (e) {}
          return new Response(JSON.stringify({ error: 'Git clone failed', details: new TextDecoder().decode(cloneRes.stderr) }), { status: 500, headers: corsHeaders });
        }
      }
      
      // Always fetch latest to ensure it's up to date
      const fetchCmd = new Deno.Command("git", {
        args: ["fetch", "-f", "origin", `pull/${pullNumber}/head:pr-${pullNumber}`],
        cwd: workspaceDir
      });
      const fetchRes = await fetchCmd.output();
      if (!fetchRes.success) {
        return new Response(JSON.stringify({ error: 'Git fetch failed', details: new TextDecoder().decode(fetchRes.stderr) }), { status: 500, headers: corsHeaders });
      }

      const checkoutCmd = new Deno.Command("git", {
        args: ["checkout", "-f", `pr-${pullNumber}`],
        cwd: workspaceDir
      });
      const checkoutRes = await checkoutCmd.output();
      if (!checkoutRes.success) {
        return new Response(JSON.stringify({ error: 'Git checkout failed', details: new TextDecoder().decode(checkoutRes.stderr) }), { status: 500, headers: corsHeaders });
      }

      return new Response(JSON.stringify({ success: true, message: 'Workspace created' }), { status: 200, headers: corsHeaders });
    }

    if (action === 'search-repo') {
      const { pullNumber, query } = body;
      const tempBase = Deno.env.get("TEMP") || Deno.env.get("TMP") || "/tmp";
      const workspaceDir = `${tempBase.replace(/\\/g, '/')}/sentryguard_repos/${owner}_${repo}_pr_${pullNumber}`;
      
      const grepCmd = new Deno.Command("git", {
        args: ["grep", "-i", "-l", query],
        cwd: workspaceDir
      });
      const grepRes = await grepCmd.output();
      
      if (!grepRes.success) {
        return new Response(JSON.stringify({ success: true, data: [] }), { status: 200, headers: corsHeaders });
      }
      
      const output = new TextDecoder().decode(grepRes.stdout).trim();
      const files = output ? output.split('\n') : [];
      return new Response(JSON.stringify({ success: true, data: files }), { status: 200, headers: corsHeaders });
    }

    if (action === 'get-file') {
      const { pullNumber, path: filePath } = body;
      if (!owner || !repo || !pullNumber || !filePath) {
        return new Response(JSON.stringify({ error: 'Missing owner, repo, pullNumber, or path' }), { status: 400, headers: corsHeaders });
      }

      if (filePath.includes('..') || filePath.startsWith('/')) {
        return new Response(JSON.stringify({ error: 'Invalid path: path traversal detected' }), { status: 400, headers: corsHeaders });
      }

      const tempBase = Deno.env.get("TEMP") || Deno.env.get("TMP") || "/tmp";
      const workspaceDir = `${tempBase.replace(/\\/g, '/')}/sentryguard_repos/${owner}_${repo}_pr_${pullNumber}`;
      const fullPath = `${workspaceDir}/${filePath}`;

      try {
        const content = await Deno.readTextFile(fullPath);
        return new Response(JSON.stringify({ success: true, data: content }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      } catch (err) {
        return new Response(JSON.stringify({ success: true, data: null, error: 'File not found' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }
    }

    if (action === 'get-tree') {
      const { pullNumber } = body;
      if (!owner || !repo || !pullNumber) {
        return new Response(JSON.stringify({ error: 'Missing owner, repo or pullNumber' }), { status: 400, headers: corsHeaders });
      }

      const tempBase = Deno.env.get("TEMP") || Deno.env.get("TMP") || "/tmp";
      const workspaceDir = `${tempBase.replace(/\\/g, '/')}/sentryguard_repos/${owner}_${repo}_pr_${pullNumber}`;
      const lsCmd = new Deno.Command("git", {
        args: ["ls-tree", "-r", "--name-only", "HEAD"],
        cwd: workspaceDir
      });
      
      const lsRes = await lsCmd.output();
      if (!lsRes.success) {
        return new Response(JSON.stringify({ error: 'Git ls-tree failed' }), { status: 500, headers: corsHeaders });
      }
      
      const output = new TextDecoder().decode(lsRes.stdout).trim();
      const filePaths = output ? output.split('\n') : [];
      return new Response(JSON.stringify({ success: true, data: filePaths }), { status: 200, headers: corsHeaders });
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

// Helper for Mock Data Fallback when Supabase / GitHub credentials are not configured locally
function handleMockActions(action: string, owner?: string, repo?: string) {
  if (action === 'list-repos') {
    const mockRepos = [
      {
        github_repo_id: 101,
        name: 'sentryguard-agent',
        owner: 'sentryguard-ai',
        full_name: 'sentryguard-ai/sentryguard-agent',
        description: 'Core analysis pipeline for static vulnerability detection.',
        url: 'https://github.com/sentryguard-ai/sentryguard-agent'
      },
      {
        github_repo_id: 102,
        name: 'react-auth-provider',
        owner: 'octocat',
        full_name: 'octocat/react-auth-provider',
        description: 'Simple reusable OAuth provider context for web components.',
        url: 'https://github.com/octocat/react-auth-provider'
      },
      {
        github_repo_id: 103,
        name: 'security-benchmarks',
        owner: 'sentryguard-ai',
        full_name: 'sentryguard-ai/security-benchmarks',
        description: 'Static suites for security check audits.',
        url: 'https://github.com/sentryguard-ai/security-benchmarks'
      }
    ];

    return new Response(JSON.stringify({ success: true, data: mockRepos, isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }

  if (action === 'list-prs') {
    const selectedRepo = repo || 'sentryguard-agent';
    const selectedOwner = owner || 'sentryguard-ai';

    const mockPRs = [
      {
        github_pr_id: 201,
        number: 4,
        title: 'feat: Add AST parsers for TypeScript files',
        state: 'open',
        author: 'developer-jane',
        source_branch: 'feat/ast-parsers',
        target_branch: 'main',
        head_sha: 'a5d3f820c8b66e1c9e4210d3f274a2b9f36c5b9d'
      },
      {
        github_pr_id: 202,
        number: 7,
        title: 'fix: Patch memory leaks in file scanner task',
        state: 'open',
        author: 'bugfixer-bob',
        source_branch: 'fix/scan-leaks',
        target_branch: 'main',
        head_sha: '7f9c2d1b8e0a4f5c6d7e8f9a0b1c2d3e4f5a6b7c'
      }
    ];

    return new Response(JSON.stringify({ success: true, data: mockPRs, isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }

  if (action === 'init-workspace') {
    return new Response(JSON.stringify({ success: true, message: 'Mock Workspace created', isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }

  if (action === 'search-repo') {
    return new Response(JSON.stringify({ success: true, data: ['src/App.tsx', 'src/api/auth.ts'], isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }

  if (action === 'get-file') {
    const { path } = body as any;
    if (path === 'index.html' || path === 'package.json' || (path && path.startsWith('src/'))) {
      return new Response(JSON.stringify({ success: true, data: `// Mock content for ${path}\nconsole.log("Mock");`, isMock: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    } else {
      return new Response(JSON.stringify({ success: true, data: null, error: 'File not found', isMock: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }
  }

  if (action === 'get-tree') {
    const mockPaths = [
      'index.html',
      'package.json',
      'src/App.tsx',
      'src/main.tsx',
      'src/components/Auth.tsx',
      'src/components/AIChat.tsx',
      'src/components/Navbar.tsx',
      'src/api/auth.ts',
      'src/controllers/authController.ts'
    ];
    return new Response(JSON.stringify({ success: true, data: mockPaths, isMock: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }

  return new Response(JSON.stringify({ error: `Mock action not found: ${action}` }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 400,
  });
}
