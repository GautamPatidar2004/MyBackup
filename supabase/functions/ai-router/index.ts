import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AIProvider {
  name: string;
  call(prompt: string, schema: string[] | null, signal: AbortSignal): Promise<string>;
}

// 1. Gemini Provider Implementation
class GeminiProvider implements AIProvider {
  name = 'gemini';

  async call(prompt: string, schema: string[] | null, signal: AbortSignal): Promise<string> {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set');
    }

    const responseMimeType = schema ? "application/json" : "text/plain";
    const body: any = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: responseMimeType
      }
    };

    const requestUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`; const response = await fetch(
      `${requestUrl}?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal
      }
    );

    // Logging only requested non-sensitive values
    console.log(`[Gemini-Request] URL: ${requestUrl}`);
    console.log(`[Gemini-Request] Method: POST`);
    console.log(`[Gemini-Request] Model Name: gemini-2.5-flash`);
    console.log(`[Gemini-Request] HTTP Status: ${response.status}`);

    if (!response.ok) {
      let errorBody = '';
      try {
        errorBody = await response.text();
      } catch (_) { }
      console.log(`[Gemini-Request] Gemini response error body: ${errorBody}`);
      throw new Error(`Gemini API returned status ${response.status}. Body: ${errorBody}`);
    }

    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Gemini returned an empty response');
    }

    return text;
  }
}

// 2. Groq Provider Implementation
class GroqProvider implements AIProvider {
  name = 'groq';

  async call(prompt: string, schema: string[] | null, signal: AbortSignal): Promise<string> {
    const apiKey = Deno.env.get('GROQ_API_KEY');
    if (!apiKey) {
      throw new Error('GROQ_API_KEY is not set');
    }

    const responseFormat = schema ? { type: "json_object" } : undefined;
    const body = {
      model: "mixtral-8x7b-32768",
      messages: [{ role: "user", content: prompt }],
      response_format: responseFormat,
      temperature: 0.1
    };

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(body),
      signal
    });

    if (!response.ok) {
      throw new Error(`Groq API returned status ${response.status}`);
    }

    const result = await response.json();
    const text = result.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error('Groq returned an empty response');
    }

    return text;
  }
}

// 3. Ollama Provider Implementation
class OllamaProvider implements AIProvider {
  name = 'ollama';

  async call(prompt: string, schema: string[] | null, signal: AbortSignal): Promise<string> {
    const apiUrl = Deno.env.get('OLLAMA_API_URL') || 'http://host.docker.internal:11434';
    const model = Deno.env.get('OLLAMA_MODEL') || 'gemma';

    const body = {
      model,
      prompt,
      stream: false,
      format: schema ? "json" : undefined,
      options: {
        temperature: 0.1
      }
    };

    const response = await fetch(`${apiUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal
    });

    if (!response.ok) {
      throw new Error(`Ollama API returned status ${response.status}`);
    }

    const result = await response.json();
    const text = result.response;
    if (!text) {
      throw new Error('Ollama returned an empty response');
    }

    return text;
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { prompt, schema, testMode, preferredProvider } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';

    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Missing prompt parameter' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    let providers: AIProvider[] = [
      new GeminiProvider(),
      new GroqProvider(),
      new OllamaProvider()
    ];

    if (preferredProvider) {
      const preferred = providers.find(p => p.name === preferredProvider);
      if (preferred) {
        providers = [preferred, ...providers.filter(p => p.name !== preferredProvider)];
      }
    }

    let lastError = 'No configured AI providers are available (Gemini/Groq keys are missing)';

    for (const provider of providers) {
      // Handle test failures
      if (shouldForceFail(provider.name, testMode)) {
        console.warn(`[AI-Router] TestMode: Forcing provider failure for ${provider.name}`);
        lastError = `Forced failure by testMode: ${testMode}`;
        continue;
      }

      // Check if credentials are set (except Ollama which defaults to localhost)
      if (provider.name === 'gemini' && !Deno.env.get('GEMINI_API_KEY') && !testMode) {
        lastError = 'GEMINI_API_KEY is not configured';
        continue;
      }
      if (provider.name === 'groq' && !Deno.env.get('GROQ_API_KEY') && !testMode) {
        lastError = 'GROQ_API_KEY is not configured';
        continue;
      }
      if (provider.name === 'ollama' && !testMode) {
        const hasOllamaUrl = !!Deno.env.get('OLLAMA_API_URL');
        if (!hasOllamaUrl) {
          // Ollama is optional: skip silently
          continue;
        }
      }

      // Implement timeout AbortController (8-second timeout per provider)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        console.log(`[AI-Router] Requesting provider: ${provider.name}`);

        let rawResponseText = '';
        if (testMode) {
          // If we are in testMode, simulate a successful provider response to test the routing
          rawResponseText = getMockProviderResponse(provider.name, schema);
        } else {
          rawResponseText = await provider.call(prompt, schema, controller.signal);
        }

        clearTimeout(timeoutId);

        // Validate JSON and schema if schema fields are requested
        let finalData: any = rawResponseText;
        if (schema && schema.length > 0) {
          try {
            const parsed = JSON.parse(rawResponseText);
            // Verify all required fields exist
            const missingFields = schema.filter((field: string) => parsed[field] === undefined || parsed[field] === null);
            if (missingFields.length > 0) {
              throw new Error(`Response missing required fields: ${missingFields.join(', ')}`);
            }
            finalData = parsed;
          } catch (err: any) {
            throw new Error(`Schema validation failed: ${err.message}`);
          }
        }

        // Return successful consistent output structure
        return new Response(JSON.stringify({
          provider: provider.name,
          success: true,
          data: finalData
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });

      } catch (err: any) {
        clearTimeout(timeoutId);
        let errorMsg = err.message;
        if (err.name === 'AbortError') {
          errorMsg = 'Request timed out';
        }
        console.warn(`[AI-Router] Provider ${provider.name} failed: ${errorMsg}`);

        if (provider.name === 'gemini') {
          return new Response(JSON.stringify({
            provider: 'gemini',
            success: false,
            error: `Gemini provider failed: ${errorMsg}`
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
          });
        }
        lastError = errorMsg;
      }
    }

    // All failed: Return consistent error format
    return new Response(JSON.stringify({
      provider: 'error',
      success: false,
      error: `All AI providers failed. Last error: ${lastError}`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Server error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

// Helper to determine if a provider should force-fail in test scenarios
function shouldForceFail(name: string, testMode?: string): boolean {
  if (!testMode) return false;
  if (testMode === 'gemini-fail-groq' && name === 'gemini') return true;
  if (testMode === 'gemini-groq-fail-ollama' && (name === 'gemini' || name === 'groq')) return true;
  if (testMode === 'all-fail') return true;
  return false;
}

// Helper to generate mock JSON / text answers during test runs
function getMockProviderResponse(name: string, schema: string[] | null): string {
  if (schema && schema.length > 0) {
    // Generate JSON containing the requested schema fields
    const mockJson: any = {};
    schema.forEach(field => {
      if (field === 'score') mockJson[field] = 95;
      else if (field === 'status') mockJson[field] = 'completed';
      else if (field === 'summary') mockJson[field] = `Review completed successfully via ${name}`;
      else mockJson[field] = `Mocked ${field} content`;
    });
    return JSON.stringify(mockJson);
  }
  return `Successful mock response from provider: ${name}`;
}
