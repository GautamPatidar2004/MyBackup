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

    const { owner, repo, pullNumber, repositoryId } = await req.json();
    if (!owner || !repo || !pullNumber) {
      return new Response(JSON.stringify({ error: 'Missing owner, repo, or pullNumber parameters' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    const isMockMode = !supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('placeholder-url');

    if (isMockMode) {
      return handleMockDiff(owner, repo, pullNumber);
    }

    // Initialize Admin Clients
    const supabaseAuthAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      db: { schema: 'auth' },
      auth: { persistSession: false }
    });

    const supabasePublicAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    // 1. Authenticate user session
    const { data: { user }, error: userError } = await supabasePublicAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid user session' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    // 2. Query public.user_tokens for GitHub OAuth token
    const { data: tokenData, error: tokenError } = await supabasePublicAdmin
      .from('user_tokens')
      .select('github_token')
      .eq('user_id', user.id)
      .maybeSingle();

    if (tokenError || !tokenData || !tokenData.github_token) {
      return new Response(JSON.stringify({
        error: 'GitHub account not connected.',
        code: 'GITHUB_NOT_CONNECTED'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const githubAccessToken = tokenData.github_token;

    // 3. Fetch PR metadata to get latest head SHA
    const prResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`, {
      headers: {
        'Authorization': `Bearer ${githubAccessToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'SentryGuardAI'
      }
    });

    if (!prResponse.ok) {
      return new Response(JSON.stringify({ error: `GitHub API returned status ${prResponse.status} for PR metadata` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const prDetails = await prResponse.json();
    const headSha = prDetails.head.sha;
    const prState = prDetails.state;

    // 4. Fetch PR changed files and patches
    const filesResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/files?per_page=100`, {
      headers: {
        'Authorization': `Bearer ${githubAccessToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'SentryGuardAI'
      }
    });

    if (!filesResponse.ok) {
      return new Response(JSON.stringify({ error: `GitHub API returned status ${filesResponse.status} for files list` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const files = await filesResponse.json();
    if (!files || files.length === 0) {
      return new Response(JSON.stringify({ success: true, data: [], message: 'Empty diff' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // 5. Normalize files and parse changed lines
    const normalizedFiles = files.map((file: any) => {
      const changedLines: { added: number[]; deleted: number[] } = { added: [], deleted: [] };
      
      if (file.patch) {
        let currentLine = 0;
        let currentOriginalLine = 0;
        const lines = file.patch.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('@@')) {
            const match = line.match(/@@\s+-(\d+),?\d*\s+\+(\d+),?\d*\s+@@/);
            if (match) {
              currentOriginalLine = parseInt(match[1], 10);
              currentLine = parseInt(match[2], 10);
            }
          } else if (line.startsWith('+') && !line.startsWith('+++')) {
            changedLines.added.push(currentLine);
            currentLine++;
          } else if (line.startsWith('-') && !line.startsWith('---')) {
            changedLines.deleted.push(currentOriginalLine);
            currentOriginalLine++;
          } else {
            currentLine++;
            currentOriginalLine++;
          }
        }
      }

      // Truncate extremely large patches to avoid memory exhaustion
      const maxPatchLength = 50000; // 50KB limit per file patch
      let patchContent = file.patch || '';
      if (patchContent.length > maxPatchLength) {
        patchContent = patchContent.substring(0, maxPatchLength) + '\n\n[Diff truncated due to size limit...]';
      }

      return {
        filePath: file.filename,
        status: file.status,
        additions: file.additions,
        deletions: file.deletions,
        patch: patchContent,
        changedLineInfo: changedLines
      };
    });

    // 6. Update database record for the pull request if repositoryId is provided
    if (repositoryId) {
      const { error: dbError } = await supabasePublicAdmin
        .from('pull_requests')
        .update({
          head_sha: headSha,
          state: prState,
          updated_at: new Date().toISOString()
        })
        .eq('repository_id', repositoryId)
        .eq('number', parseInt(pullNumber, 10));

      if (dbError) {
        console.error('Failed to update DB pull request record:', dbError);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      data: normalizedFiles,
      metadata: {
        headSha,
        state: prState,
        filesChanged: files.length,
        additions: prDetails.additions,
        deletions: prDetails.deletions
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Server error occurred' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

// Helper for Mock Diff fallback in Local/Sandbox dev mode
function handleMockDiff(owner: string, repo: string, pullNumber: any) {
  const mockFiles = [
    {
      filePath: 'src/controllers/authController.ts',
      status: 'modified',
      additions: 3,
      deletions: 1,
      patch: `@@ -10,6 +10,8 @@\n export const login = async (req: Request, res: Response) => {\n   const { email, password } = req.body;\n-  const user = await db.query('SELECT * FROM users WHERE email = ' + email);\n+  // Use parameterized query to prevent SQL Injection\n+  const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);\n   if (!user) return res.status(404).send('Not Found');`,
      changedLineInfo: {
        added: [12, 13],
        deleted: [12]
      }
    },
    {
      filePath: 'package.json',
      status: 'modified',
      additions: 1,
      deletions: 1,
      patch: `@@ -15,3 +15,3 @@\n   "dependencies": {\n-    "lodash": "^4.17.15",\n+    "lodash": "^4.17.21",\n     "express": "^4.18.2"`,
      changedLineInfo: {
        added: [16],
        deleted: [16]
      }
    }
  ];

  return new Response(JSON.stringify({
    success: true,
    data: mockFiles,
    metadata: {
      headSha: 'a5d3f820c8b66e1c9e4210d3f274a2b9f36c5b9d',
      state: 'open',
      filesChanged: 2,
      additions: 4,
      deletions: 2
    },
    isMock: true
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 200,
  });
}
