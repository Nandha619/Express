/* Express Media — NVIDIA AI News Writer API
   Secrets live only in Vercel Environment Variables. Never expose NVIDIA_API_KEY in browser code.
   Requires a valid Supabase access token for the configured owner account.
*/
const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const TASKS = {
  rewrite: 'கொடுக்கப்பட்ட தகவல்களை மாற்றாமல், தெளிவான செய்தி நடையில் மறுஎழுது.',
  headline: 'கொடுக்கப்பட்ட செய்திக்கு 5 சுருக்கமான, உண்மைக்கு உட்பட்ட தமிழ் தலைப்புகள் கொடு.',
  summary: 'கொடுக்கப்பட்ட செய்தியை முக்கிய தகவல்கள் விடுபடாமல் 3 முதல் 5 வரிகளில் சுருக்கு.',
  social: 'கொடுக்கப்பட்ட செய்திக்கான சமூக ஊடகப் பதிவை தமிழில் உருவாக்கு. உண்மைத் தகவல்களை மட்டும் பயன்படுத்து.'
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'POST மட்டும் அனுமதி.' });
  }

  const origin = String(req.headers.origin || '');
  if (origin && !/^https:\/\/(expressmedia\.vercel\.app|expressmedia24x7-[a-z0-9-]+\.vercel\.app)$/.test(origin)) {
    return res.status(403).json({ error: 'இந்த இணையதளத்திலிருந்து மட்டும் கோரிக்கை அனுமதிக்கப்படும்.' });
  }
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST');
  }

  const apiKey = process.env.NVIDIA_API_KEY;
  const supabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  const adminEmail = String(process.env.ADMIN_EMAIL || '').toLowerCase();
  if (!apiKey || !supabaseUrl || !supabaseKey || !adminEmail) {
    return res.status(503).json({ error: 'AI சேவை இன்னும் அமைக்கப்படவில்லை. Vercel Environment Variables சரிபார்க்கவும்.' });
  }

  const auth = String(req.headers.authorization || '');
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: 'அட்மின் உள்நுழைவு தேவை.' });

  try {
    const userRes = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { apikey: supabaseKey, Authorization: 'Bearer ' + match[1] },
      signal: AbortSignal.timeout(8000)
    });
    if (!userRes.ok) return res.status(401).json({ error: 'உள்நுழைவு காலாவதியானது. மீண்டும் உள்நுழையவும்.' });
    const user = await userRes.json();
    if (!user.email || String(user.email).toLowerCase() !== adminEmail) {
      return res.status(403).json({ error: 'இந்த AI வசதியை இணையதள உரிமையாளர் மட்டுமே பயன்படுத்த முடியும்.' });
    }

    const body = req.body || {};
    const task = String(body.task || 'rewrite');
    const article = String(body.text || '').trim();
    if (!TASKS[task]) return res.status(400).json({ error: 'சரியான பணியைத் தேர்ந்தெடுக்கவும்.' });
    if (!article) return res.status(400).json({ error: 'செய்தி உள்ளடக்கத்தை உள்ளிடவும்.' });
    if (article.length > 12000) return res.status(413).json({ error: 'செய்தி 12,000 எழுத்துகளுக்குள் இருக்க வேண்டும்.' });

    const aiRes = await fetch(NVIDIA_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct',
        messages: [
          { role: 'system', content: 'நீ Express Media-வின் தமிழ் செய்தி உதவியாளர். பயனர் வழங்கிய தகவல்களை மட்டுமே பயன்படுத்து. பெயர், இடம், தேதி, எண், மேற்கோள் அல்லது புதிய உண்மைகளை உருவாக்காதே. தகவல் இல்லை என்றால் ஊகிக்காதே. பதிலை தமிழில் கொடு.' },
          { role: 'user', content: TASKS[task] + '\n\nசெய்தி உள்ளடக்கம்:\n' + article }
        ],
        temperature: 0.3,
        max_tokens: 1400,
        stream: false
      }),
      signal: AbortSignal.timeout(45000)
    });
    const result = await aiRes.json().catch(() => ({}));
    if (!aiRes.ok) {
      console.error('NVIDIA API error:', aiRes.status, result && result.detail ? String(result.detail).slice(0, 300) : 'upstream error');
      return res.status(502).json({ error: 'NVIDIA AI சேவையில் பிழை. API Key, model அல்லது usage limit சரிபார்க்கவும்.' });
    }
    const output = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (!output) return res.status(502).json({ error: 'AI பதில் கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.' });
    return res.status(200).json({ text: String(output).trim(), model: result.model || process.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct' });
  } catch (error) {
    console.error('AI News Writer failed:', error && error.message);
    return res.status(502).json({ error: 'AI சேவையை அணுக முடியவில்லை. சிறிது நேரம் கழித்து முயற்சிக்கவும்.' });
  }
};
