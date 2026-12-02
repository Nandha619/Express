/* Express Media — protected NVIDIA AI proxy.
   Only the authenticated Express Media owner may call this endpoint.
   NVIDIA_API_KEY stays server-side in Vercel Environment Variables. */

const SUPABASE_URL = 'https://kcygalxhobswvuqfvckv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjeWdhbHhob2Jzd3Z1cWZ2Y2t2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3NDU3NTMsImV4cCI6MjExMDMyMTc1M30.awHaHOUFL7QG8xaB9wAAiX8t747CNYUhqiMmwjt-kuM';
const ADMIN_EMAIL = 'nandhatn24@gmail.com';
const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

const MODELS = Object.freeze({
  nemotron: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
  qwen: 'qwen/qwen2.5-coder-32b-instruct'
});

function send(res, status, body) {
  return res.status(status).json(body);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return send(res, 503, { error: 'NVIDIA API is not configured on the server.' });

  const auth = String(req.headers.authorization || '');
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return send(res, 401, { error: 'Admin sign-in required.' });

  try {
    // Verify the Supabase access token; never trust a client-supplied email.
    const userRes = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + match[1] },
      signal: AbortSignal.timeout(8000)
    });
    if (!userRes.ok) return send(res, 401, { error: 'Admin session is invalid or expired. Sign in again.' });
    const user = await userRes.json();
    if (String(user.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return send(res, 403, { error: 'This AI service is available to the site owner only.' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const modelKey = body.model === 'qwen' ? 'qwen' : body.model === 'nemotron' ? 'nemotron' : '';
    if (!modelKey) return send(res, 400, { error: 'Choose a supported AI model.' });

    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 12) {
      return send(res, 400, { error: 'Send between 1 and 12 messages.' });
    }
    const safeMessages = [];
    for (const item of messages) {
      if (!item || !['system', 'user', 'assistant'].includes(item.role) ||
          typeof item.content !== 'string' || !item.content.trim() || item.content.length > 12000) {
        return send(res, 400, { error: 'Each message must have a valid role and text (maximum 12,000 characters).' });
      }
      safeMessages.push({ role: item.role, content: item.content });
    }

    const upstream = await fetch(NVIDIA_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        model: MODELS[modelKey],
        messages: safeMessages,
        max_tokens: 1200,
        temperature: 0.3,
        stream: false
      }),
      signal: AbortSignal.timeout(60000)
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      // Do not forward upstream headers or secrets to the browser.
      const message = result && result.detail ? String(result.detail) :
        result && result.error && result.error.message ? String(result.error.message) :
        'NVIDIA request failed (' + upstream.status + ').';
      return send(res, upstream.status >= 500 ? 502 : upstream.status, { error: message.slice(0, 500) });
    }

    const answer = result && result.choices && result.choices[0] &&
      result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== 'string') return send(res, 502, { error: 'The AI model returned an empty response.' });

    return send(res, 200, {
      model: MODELS[modelKey],
      answer,
      usage: result.usage || null
    });
  } catch (error) {
    const timedOut = error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return send(res, timedOut ? 504 : 502, {
      error: timedOut ? 'The AI request timed out. Please try again.' : 'Could not reach the AI service. Please try again.'
    });
  }
};
