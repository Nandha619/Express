/* Daily keep-alive (Vercel cron): touches the database so the free Supabase project never pauses. */
const URL_ = 'https://kcygalxhobswvuqfvckv.supabase.co/rest/v1';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjeWdhbHhob2Jzd3Z1cWZ2Y2t2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3NDU3NTMsImV4cCI6MjExMDMyMTc1M30.awHaHOUFL7QG8xaB9wAAiX8t747CNYUhqiMmwjt-kuM';
module.exports = async (req, res) => {
  const h = { apikey: KEY, Authorization: 'Bearer ' + KEY };
  try {
    const a = await fetch(URL_ + '/kv?select=key&limit=1', { headers: h });
    const b = await fetch(URL_ + '/submissions_list?select=id&limit=1', { headers: h });
    res.status(a.ok && b.ok ? 200 : 502).json({ kv: a.status, submissions: b.status, at: new Date().toISOString() });
  } catch (e) { res.status(500).json({ error: String(e) }); }
};
