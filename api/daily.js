/* Today's gold / silver / petrol / diesel for the Mobile TV ticker.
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

/* ---- helpers for dates: a price whose date is old (or in the future) is never shown ---- */
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function ageDays(d, m, y) {
  const mi = MON[String(m).slice(0, 3).toLowerCase()];
  if (mi === undefined) return NaN;
  const ist = new Date(Date.now() + 19800000);
  return Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(+y, mi, +d)) / 864e5);
}
const fresh = (age, max) => age >= 0 && age <= max;
const sgn = (s, v) => (/[-−–]/.test(s) ? -1 : 1) * num(v);

/* gold 22K per gram + silver per kg — goodreturns (Chennai page = Tamil Nadu rate). Price only; the up/down figure comes from livechennai below. */
async function metalsGR(place) {
  const t = text(await get('https://www.goodreturns.in/gold-rates/' + slug(place) + '.html'));
  const g22 = t.match(/22K[^₹\d]{0,40}(?:per gram)?[^₹\d]{0,20}₹\s*([\d,]{4,7})/i);
  const sv = t.match(/Silver[^₹\d]{0,30}₹\s*([\d,]{5,9})\s*\/?\s*kg/i);
  const out = {};
  if (g22 && num(g22[1]) > 1000) out.gold22 = num(g22[1]);
  if (sv && num(sv[1]) > 10000) out.silverKg = num(sv[1]);
  if (!out.gold22) throw new Error('gold not found');
  return out;
}

/* livechennai.com (Chennai rate = Tamil Nadu rate): price AND yesterday's change.
   Real layout:  "(22 K) Silver 1 Gm 18/Dec/2026 11,675 ( -25 ) 165.00 ( 0.00 )"  and a table  "18/Dec/2026 12,736 101,888 11,675 93,400 17/Dec/2026 12,764 102,112 11,700 93,600".
   The change is checked twice (bracket figure vs. difference of the two table rows); if they disagree no change is shown. */
async function metalsLC() {
  const t = text(await get('https://www.livechennai.com/gold_silverrate.asp'));
  const m = t.match(/\(22\s*K\)\s*Silver\s*1\s*Gm\s+(\d{1,2})\/([A-Za-z]{3})\/(20\d\d)\s+([\d,]+)\s*\(\s*([+\-−–]?)\s*([\d,.]+)\s*\)\s+([\d,.]+)\s*\(\s*([+\-−–]?)\s*([\d,.]+)\s*\)/i);
  if (!m) throw new Error('gold not found (backup)');
  if (!fresh(ageDays(m[1], m[2], m[3]), 4)) throw new Error('backup gold is old');
  const out = { gold22: num(m[4]), silverKg: Math.round(num(m[7]) * 1000) };
  let chg = sgn(m[5], m[6]);
  const rows = [...t.matchAll(/(\d{1,2}\/[A-Za-z]{3}\/20\d\d)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)(?=\s)/g)];
  if (rows.length > 1) { const d = num(rows[0][4]) - num(rows[1][4]); if (num(rows[0][4]) !== out.gold22 || d !== chg) chg = undefined; }
  if (chg !== undefined) out.chg22 = chg;
  out.chgSilver = Math.round(sgn(m[8], m[9]) * 1000);
  return out;
}

/* Safety: both sources are read. If they agree the value is "verified"; if they disagree by more than the allowed gap the line is DROPPED
   (a missing line is better than a wrong one); a value outside a believable range is dropped too. One source only = shown, but marked "single".
   An up/down figure is attached only when the source that gave it shows exactly the price we display. */
const RANGE = { gold22: [5000, 30000], silverKg: [50000, 500000], petrol: [80, 130], diesel: [70, 120] };
const GAP = { gold22: .015, silverKg: .03, petrol: .01, diesel: .01 };
const CH = { chg22: 'gold22', chgSilver: 'silverKg', chgPetrol: 'petrol', chgDiesel: 'diesel' };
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
  Object.keys(CH).forEach(k => {
    const pk = CH[k];
    if (out[pk] === undefined) return;
    const x = ok.find(o => typeof o[k] === 'number' && typeof o[pk] === 'number' && Math.abs(o[pk] - out[pk]) < 0.005);
    if (x && Math.abs(x[k]) <= out[pk] * 0.05) out[k] = x[k];
  });
  return out;
}
const settle = async (f, g, name) => {
  const r = await Promise.allSettled([f, g]);
  const d = pick(r[0].status === 'fulfilled' ? Object.assign(r[0].value, { src: name[0] }) : null, r[1].status === 'fulfilled' ? Object.assign(r[1].value, { src: name[1] }) : null);
  r.forEach((x, i) => { if (x.status === 'rejected') (d.failed = d.failed || []).push(name[i] + ': ' + String(x.reason && x.reason.message || x.reason).slice(0, 80)); });
  return d;
};
const metals = async place => { const d = await settle(metalsGR(place), metalsLC(), ['goodreturns', 'livechennai']); if (!d.gold22) throw new Error('gold ' + (d.conflict ? 'sources disagree' : 'not found')); return d; };

/* petrol / diesel — goodreturns: the price is read ONLY from the page title "… Rate Today (date), Rs. 109.45/Ltr".
   (The page header also carries a national ticker "Petrol ₹ 111.21 Diesel ₹ 97.83" — that is NOT Krishnagiri and is never used.) */
const GRFUEL = (t, k) => { const m = t.match(new RegExp(k + ' Rate Today\\s*\\([^)]*\\)[\\s,\\-–]*Rs\\.?\\s*(\\d{2,3}(?:\\.\\d{1,2})?)\\s*/\\s*Ltr', 'i')); return m ? Number(m[1]) : undefined; };
async function petrolGR(place) {
  const s = slug(place);
  const [pp, dd] = await Promise.allSettled([get('https://www.goodreturns.in/petrol-price-in-' + s + '.html'), get('https://www.goodreturns.in/diesel-price-in-' + s + '.html')]);
  const p = pp.status === 'fulfilled' ? GRFUEL(text(pp.value), 'Petrol') : undefined;
  if (!p) throw new Error('petrol not found');
  const out = { petrol: p }, d = dd.status === 'fulfilled' ? GRFUEL(text(dd.value), 'Diesel') : undefined;
  if (d) out.diesel = d;
  return out;
}

/* livechennai.com: "Krishnagiri Diesel Price Date Price (Rs/Ltr) December 17, 2026 101.26 December 16, 2026 101.26 …" — newest row first, so the change = newest − previous */
async function petrolLC(place) {
  const t = text(await get('https://www.livechennai.com/' + slug(place).replace(/-/g, '') + '_petrol_and_diesel_price.asp'));
  const name = String(place).replace(/[^A-Za-z ]/g, '');
  const one = k => {
    const m = t.match(new RegExp(name + ' ' + k + ' Price Date Price \\(Rs/Ltr\\)\\s+([A-Za-z]+) (\\d{1,2}), (20\\d\\d)\\s+(\\d{2,3}(?:\\.\\d+)?)\\s+[A-Za-z]+ \\d{1,2}, 20\\d\\d\\s+(\\d{2,3}(?:\\.\\d+)?)', 'i'));
    if (!m || !fresh(ageDays(m[2], m[1], m[3]), 5)) return null;
    return { v: Number(m[4]), c: Math.round((Number(m[4]) - Number(m[5])) * 100) / 100 };
  };
  const p = one('Petrol'), d = one('Diesel');
  if (!p) throw new Error('petrol not found (backup)');
  const out = { petrol: p.v, chgPetrol: p.c };
  if (d) { out.diesel = d.v; out.chgDiesel = d.c; }
  return out;
}
const petrol = async place => { const d = await settle(petrolGR(place), petrolLC(place), ['goodreturns', 'livechennai']); if (!d.petrol) throw new Error('petrol ' + (d.conflict ? 'sources disagree' : 'not found')); return d; };

/* "அதிகம்" = higher than yesterday, "குறைவு" = lower, with the amount; nothing at all when the change is unknown (never guessed) */
const fmt = n => Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
const move = c => c === undefined ? '' : c > 0 ? '▲ அதிகம் ₹' + fmt(c) : c < 0 ? '▼ குறைவு ₹' + fmt(Math.abs(c)) : '● மாற்றமில்லை';

/* TEMPORARY ?debug=1 — raw page excerpts to fix the parsers; removed before merge */
async function debug(place, city) {
  const out = {}, grab = async (u, res) => { try { const t = text(await get(u)); out[u] = {}; res.forEach(([k, re, a, b]) => { const m = re.exec(t); out[u][k] = m ? t.slice(Math.max(0, m.index - (a || 0)), m.index + (b || 300)) : null; }); } catch (e) { out[u] = { error: String(e.message || e) }; } };
  await Promise.all([
    grab('https://www.goodreturns.in/gold-rates/' + slug(city) + '.html', [['d19', /Dec 19, 2026/, 150, 350], ['d18', /Dec 18, 2026/, 20, 300], ['tile22', /22K Gold \/g/i, 60, 260], ['today', /Today[^₹]{0,30}22/i, 40, 300]]),
    grab('https://www.goodreturns.in/silver-rates/' + slug(city) + '.html', [['perkg', /Per Kg|1 Kg|1,000/i, 150, 400], ['yday', /Yesterday/i, 200, 300], ['d19', /Dec 19, 2026/, 100, 300]]),
    grab('https://www.livechennai.com/gold_silverrate.asp', [['top', /\(22\s*K\)/, 50, 400]]),
    grab('https://www.livechennai.com/' + slug(place).replace(/-/g, '') + '_petrol_and_diesel_price.asp', [['tbl', /Price Date Price/, 40, 300]])
  ]);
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
  if (data.petrol) {
    const p = data.petrol, fuel = c => (c === undefined || c === 0) ? '' : (c > 0 ? ' ▲ அதிகம் ₹' : ' ▼ குறைவு ₹') + Math.abs(c).toFixed(2);
    lines.petrol = 'பெட்ரோல் ₹' + p.petrol.toFixed(2) + fuel(p.chgPetrol) + (p.diesel ? ' · டீசல் ₹' + p.diesel.toFixed(2) + fuel(p.chgDiesel) : '') + '/லிட்டர்';
  }
  if (!missing.includes('gold') && !lines.silver) missing.push('silver');

  res.setHeader('Cache-Control', Object.keys(lines).length ? 'public, s-maxage=600, stale-while-revalidate=3600' : 'no-store');
  res.status(Object.keys(lines).length ? 200 : 502).json({ sources: { gold: data.gold && data.gold.src, petrol: data.petrol && data.petrol.src },
    verified: { gold: !!(data.gold && data.gold.verified.gold22), silver: !!(data.gold && data.gold.verified.silverKg), petrol: !!(data.petrol && data.petrol.verified.petrol) }, date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), place, lines, data, missing });
};
module.exports.parsers = { text, metals, petrol };
