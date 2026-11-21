/* Newest videos of a YouTube channel (public RSS feed), cached at the edge.
   Mobile TV asks this first, so the player can open the newest Short directly (one player load instead of two),
   and the poster / PC side panel can show real thumbnails and titles right away. If anything fails the page falls back to the old way. */
const UA = 'Mozilla/5.0 (compatible; ExpressMediaBot/1.0)';
const dec = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

async function feed(query) {
  const r = await fetch('https://www.youtube.com/feeds/videos.xml?' + query, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(4500) });
  if (!r.ok) return [];
  const xml = await r.text(), out = [];
  (xml.match(/<entry>[\s\S]*?<\/entry>/g) || []).forEach(en => {
    const id = (en.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
    if (!id) return;
    out.push({
      id,
      title: dec((en.match(/<title>([^<]*)<\/title>/) || [])[1]).slice(0, 200),
      at: ((en.match(/<published>([^<]+)<\/published>/) || [])[1] || '')
    });
  });
  return out.slice(0, 8);
}

module.exports = async (req, res) => {
  const c = String((req.query && req.query.c) || '');
  if (!/^UC[\w-]{22}$/.test(c)) return res.status(400).json({ error: 'bad channel' });
  try {
    /* Shorts only (UUSH playlist) — the same list Mobile TV used to read through the player; every upload if the channel has no Shorts */
    let items = await feed('playlist_id=UUSH' + c.slice(2)), src = 'shorts';
    if (!items.length) { items = await feed('channel_id=' + c); src = 'all'; }
    res.setHeader('Cache-Control', items.length ? 'public, s-maxage=120, stale-while-revalidate=900' : 'public, s-maxage=20');
    res.status(200).json({ src, items });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: String(e && e.message || e), items: [] });
  }
};
