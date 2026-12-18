/* Today's gold / silver / petrol for the Mobile TV ticker.
   One call returns ready-made Tamil ticker lines. Every part is optional: if one source fails the others still come back
   (see "missing"). Cached at the edge for 10 minutes. No API key needed. */
const UA = 'Mozilla/5.0 (compatible; ExpressMediaBot/1.0)';
const T = 6000;

const slug = s => String(s || '').toLowerCase().replace(/[^a-z\s-]/g, '').trim().replace(/\s+/g, '-');
const num = s => Number(String(s).replace(/[^\d.]/g, ''));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const text = html => String(html || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8377;|&rupee;/g, '₹').replace(/\s+/g, ' ');

async function get(url, json) {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept: json ? 'application/json' : 'text/html' }, signal: AbortSignal.timeout(T) });
  if (!r.ok) throw new Error(url.split('/')[2] + ' ' + r.status);
  return json ? r.json() : r.text();
}

/* gold: 22K / 24K per gram, silver per kg (goodreturns, Tamil Nadu city page) */
async function metalsGR(place) {
  const t = text(await get('https://www.goodreturns.in/gold-rates/' + slug(place) + '.html'));
  const g22 = t.match(/22K[^₹\d]{0,40}(?:per gram)?[^₹\d]{0,20}₹\s*([\d,]{4,7})/i) || t.match(/22\s*(?:Carat|K)[\s\S]{0,80}?₹\s*([\d,]{4,7})/i);
  const g24 = t.match(/24K[^₹\d]{0,40}(?:per gram)?[^₹\d]{0,20}₹\s*([\d,]{4,7})/i) || t.match(/24\s*(?:Carat|K)[\s\S]{0,80}?₹\s*([\d,]{4,7})/i);
  const sv = t.match(/Silver[^₹\d]{0,30}₹\s*([\d,]{5,9})\s*\/?\s*kg/i);
  const ch = k => { const m = t.match(new RegExp(k + 'K[^₹\\d]{0,40}(?:per gram)?[^₹\\d]{0,20}₹\\s*[\\d,]{4,7}\\s*\\(\\s*([+\\-−–]?)\\s*([\\d,]+)\\s*\\)', 'i')); return m ? (/[-−–]/.test(m[1]) ? -1 : 1) * num(m[2]) : undefined; };
  const out = {};
  if (g22 && num(g22[1]) > 1000) { out.gold22 = num(g22[1]); out.chg22 = ch(22); }
  if (g24 && num(g24[1]) > 1000) { out.gold24 = num(g24[1]); out.chg24 = ch(24); }
  if (sv && num(sv[1]) > 10000) out.silverKg = num(sv[1]);
  if (!out.gold22 && !out.gold24) throw new Error('gold not found');
  /* silver change: today vs yesterday from the silver page (optional — price is still shown without it) */
  try {
    const st = text(await get('https://www.goodreturns.in/silver-rates/' + slug(place) + '.html'));
    const m = st.match(/(?:1\s*Kg|Per\s*Kg)[^₹\d]{0,30}₹\s*([\d,]{5,9})[^₹\d]{0,30}₹\s*([\d,]{5,9})/i);
    if (m) { out.silverKg = out.silverKg || num(m[1]); if (num(m[1]) === out.silverKg) out.chgSilver = num(m[1]) - num(m[2]); }
  } catch (e) { /* no silver change */ }
  return out;
}

/* backup: livechennai.com (Chennai rate = Tamil Nadu rate) */
async function metalsLC() {
  const t = text(await get('https://www.livechennai.com/gold_silverrate.asp'));
  const g22 = t.match(/22\s*K[^\d]{0,60}?([\d]{1,2},\d{3})/i), g24 = t.match(/24\s*K[^\d]{0,60}?([\d]{1,2},\d{3})/i), sv = t.match(/(?:1\s*Kg|Ready Silver)[^\d]{0,40}?([\d]{2,3},\d{3}(?:\.\d+)?)/i);
  const out = {};
  if (g22 && num(g22[1]) > 1000) out.gold22 = num(g22[1]);
  if (g24 && num(g24[1]) > 1000) out.gold24 = num(g24[1]);
  if (sv && num(sv[1]) > 10000) out.silverKg = Math.round(num(sv[1]));
  if (!out.gold22 && !out.gold24) throw new Error('gold not found (backup)');
  return out;
}
/* Safety: both sources are read. If they agree the value is "verified"; if they disagree by more than the allowed gap the line is DROPPED
   (a missing line is better than a wrong one); a value outside a believable range is dropped too. One source only = shown, but marked "single". */
const RANGE = { gold22: [5000, 30000], gold24: [5000, 33000], silverKg: [50000, 500000], petrol: [80, 130], diesel: [70, 120] };
const GAP = { gold22: .015, gold24: .015, silverKg: .03, petrol: .01, diesel: .01 };
function pick(a, b) {
  const out = { verified: {}, src: [] }, ok = [a, b].filter(Boolean);
  if (!ok.length) throw new Error('no source');
  ok.forEach(x => out.src.push(x.src));
  Object.keys(RANGE).forEach(k => {
    const v = ok.map(x => x[k]).filter(n => typeof n === 'number' && n >= RANGE[k][0] && n <= RANGE[k][1]);
    if (!v.length) return;
    if (v.length > 1 && Math.abs(v[0] - v[1]) / Math.max(v[0], v[1]) > GAP[k]) { out.conflict = (out.conflict || []).concat(k); return; }
    out[k] = v[0]; out.verified[k] = v.length > 1;
  });
  const CH = { chg22: 'gold22', chg24: 'gold24', chgSilver: 'silverKg' };
  Object.keys(CH).forEach(k => { const c = ok.map(x => x[k]).find(n => typeof n === 'number'); if (c !== undefined && out[CH[k]] && Math.abs(c) <= out[CH[k]] * 0.05) out[k] = c; });
  if (out.gold22 && out.gold24 && (out.gold24 / out.gold22 < 1.05 || out.gold24 / out.gold22 > 1.12)) { delete out.gold22; delete out.gold24; out.conflict = (out.conflict || []).concat('gold22/24'); }
  return out;
}
const settle = async (f, g, name) => { const r = await Promise.allSettled([f, g]); return pick(r[0].status === 'fulfilled' ? Object.assign(r[0].value, { src: name[0] }) : null, r[1].status === 'fulfilled' ? Object.assign(r[1].value, { src: name[1] }) : null); };
const metals = async place => { const d = await settle(metalsGR(place), metalsLC(), ['goodreturns', 'livechennai']); if (!d.gold22 && !d.gold24) throw new Error('gold ' + (d.conflict ? 'sources disagree' : 'not found')); return d; };

async function petrolGR(place) {
  const t = text(await get('https://www.goodreturns.in/petrol-price-in-' + slug(place) + '.html'));
  const m = t.match(/petrol price in [A-Za-z\s]+ stands at\s*₹\s*([\d.]+)/i) || t.match(/petrol[^₹]{0,60}₹\s*([\d]{2,3}\.\d{1,2})/i);
  if (!m) throw new Error('petrol not found');
  const out = { petrol: Number(m[1]) };
  try { /* diesel is a separate page — optional */
    const d = text(await get('https://www.goodreturns.in/diesel-price-in-' + slug(place) + '.html'));
    const dm = d.match(/diesel price in [A-Za-z\s]+ stands at\s*₹\s*([\d.]+)/i) || d.match(/diesel[^₹]{0,60}₹\s*([\d]{2,3}\.\d{1,2})/i);
    if (dm) out.diesel = Number(dm[1]);
  } catch (e) { /* ignore */ }
  return out;
}

async function petrolLC(place) {
  const one = async k => {
    const t = text(await get('https://www.livechennai.com/' + slug(place).replace(/-/g, '') + '_petrol_and_diesel_price.asp'));
    const m = t.match(new RegExp(k + ' Price[\\s\\S]{0,200}?[A-Z][a-z]+ \\d{1,2}, 20\\d\\d\\s*([\\d]{2,3}\\.\\d{1,2})', 'i'));
    return m && Number(m[1]);
  };
  const p = await one('Petrol'); if (!p) throw new Error('petrol not found (backup)');
  const d = await one('Diesel').catch(() => null);
  return d ? { petrol: p, diesel: d } : { petrol: p };
}
const petrol = async place => { const d = await settle(petrolGR(place), petrolLC(place), ['goodreturns', 'livechennai']); if (!d.petrol) throw new Error('petrol ' + (d.conflict ? 'sources disagree' : 'not found')); return d; };

/* ▲ ஏற்றம் / ▼ இறக்கம் with the amount; nothing at all when the change is unknown (never guessed) */
/* "அதிகம்" = higher than yesterday, "குறைவு" = lower, with the amount; nothing at all when the change is unknown (never guessed) */
const fmt = n => Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
const move = c => c === undefined ? '' : c > 0 ? '▲ அதிகம் ₹' + fmt(c) : c < 0 ? '▼ குறைவு ₹' + fmt(Math.abs(c)) : '● மாற்றமில்லை';

/* ?debug=1 → shows short text excerpts of what each source page really contains (for fixing the parsers); public page text only */
async function debug(place, city) {
  const urls = ['https://www.goodreturns.in/gold-rates/' + slug(city) + '.html', 'https://www.goodreturns.in/silver-rates/' + slug(city) + '.html',
    'https://www.goodreturns.in/petrol-price-in-' + slug(place) + '.html', 'https://www.livechennai.com/' + slug(place).replace(/-/g, '') + '_petrol_and_diesel_price.asp', 'https://www.livechennai.com/gold_silverrate.asp'];
  const out = {};
  await Promise.all(urls.map(async u => {
    try {
      const t = text(await get(u)), sn = [];
      [/22\s*K/i, /Silver/i, /petrol/i, /diesel/i].forEach(re => { const m = re.exec(t); if (m) sn.push(t.slice(Math.max(0, m.index - 30), m.index + 260)); });
      out[u] = { len: t.length, rupee: (t.match(/₹/g) || []).length, snippets: sn };
      if (/livechennai\.com\/krishnagiri/.test(u)) out[u].full = t.slice(t.search(/Krishnagiri Petrol and Diesel/i) > 0 ? 0 : 0, 3600);
      if (/goodreturns\.in\/petrol/.test(u)) out[u].title = (t.match(/Petrol Price in [A-Za-z ]+, Petrol Rate Today[^-]{0,80}/) || [''])[0] + ' || ' + (t.match(/(?:stands at|today[^₹]{0,40})[^.]{0,80}/i) || [''])[0];
    } catch (e) { out[u] = { error: String(e.message || e) }; }
  }));
  return out;
}

module.exports = async (req, res) => {
  const place = String((req.query && req.query.place) || 'Krishnagiri').slice(0, 40).trim() || 'Krishnagiri';
  const city = String((req.query && req.query.gold) || 'Chennai').slice(0, 40).trim() || 'Chennai';
  if (req.query && req.query.debug) { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json(await debug(place, city)); }
  const jobs = { gold: metals(city), petrol: petrol(place) };
  const keys = Object.keys(jobs), done = await Promise.allSettled(keys.map(k => jobs[k]));
  const data = {}, missing = [];
  keys.forEach((k, i) => { if (done[i].status === 'fulfilled') data[k] = done[i].value; else missing.push(k); });

  const lines = {};
  if (data.gold) {
    const g = data.gold;
    if (g.gold22) lines.gold = ('தங்கம் 22K ₹' + fmt(g.gold22) + '/கிராம் ' + move(g.chg22)).trim();
    else missing.push('gold');
    if (g.silverKg) lines.silver = ('வெள்ளி ₹' + fmt(g.silverKg / 1000) + '/கிராம் ' + move(g.chgSilver === undefined ? undefined : g.chgSilver / 1000)).trim();
  }
  if (data.petrol) lines.petrol = 'பெட்ரோல் ₹' + data.petrol.petrol.toFixed(2) + (data.petrol.diesel ? ' · டீசல் ₹' + data.petrol.diesel.toFixed(2) : '') + '/லிட்டர்';
  if (!missing.includes('gold') && !lines.silver) missing.push('silver');

  res.setHeader('Cache-Control', Object.keys(lines).length ? 'public, s-maxage=600, stale-while-revalidate=3600' : 'no-store');
  res.status(Object.keys(lines).length ? 200 : 502).json({ sources: { gold: data.gold && data.gold.src, petrol: data.petrol && data.petrol.src },
    verified: { gold: !!(data.gold && data.gold.verified.gold22), silver: !!(data.gold && data.gold.verified.silverKg), petrol: !!(data.petrol && data.petrol.verified.petrol) }, date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), place, lines, data, missing });
};
module.exports.parsers = { text, metals, petrol };
