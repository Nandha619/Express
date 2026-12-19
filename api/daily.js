/* Today's gold / silver / petrol / diesel for the Mobile TV ticker.
   One call returns ready-made Tamil ticker lines.

   Rules (the owner's main goal: never show a wrong number):
   1. Every price comes with its DATE. A price older than a few days, or dated in the future, is dropped.
   2. Prices are read from dated tables ("Dec 19, 2026 ₹11,685 (+10)"), never from the page-header ticker (that one is a national figure).
   3. Two sources are read. On every date that both publish, the values must match; if they do not, that line is DROPPED
      (a missing line is better than a wrong one).
   4. Each table row is self-checked (22K/24K ratio, 8 g = 8 × 1 g, 10 g × 100 = 1 kg …); a row that fails is ignored.
   5. Up / down is shown only when it is published AND equals today's price minus yesterday's price in the same table.
   Cached at the edge for 10 minutes. No API key needed. */
const UA = 'Mozilla/5.0 (compatible; ExpressMediaBot/1.0)';

const slug = s => String(s || '').toLowerCase().replace(/[^a-z\s-]/g, '').trim().replace(/\s+/g, '-');
const num = s => Number(String(s).replace(/[^\d.]/g, ''));
const sgn = (s, v) => (/[-−–]/.test(s) ? -1 : 1) * num(v);
const text = html => String(html || '')
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&rupee;/gi, '₹').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ');

async function get(url, ms) {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html' }, signal: AbortSignal.timeout(ms || 6000) });
  if (!r.ok) throw new Error(url.split('/')[2] + ' ' + r.status);
  return r.text();
}

/* ---- dates (India time) ---- */
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const iso = (d, m, y) => { const mi = MON[String(m).slice(0, 3).toLowerCase()]; return mi ? y + '-' + String(mi).padStart(2, '0') + '-' + String(d).padStart(2, '0') : null; };
const todayIST = () => { const t = new Date(Date.now() + 19800000); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); };
const age = d => Math.floor((todayIST() - Date.parse(d + 'T00:00:00Z')) / 864e5);

/* ===================== sources =====================
   Every source returns series, newest first:  { gold22|silverKg|petrol|diesel: [{ d: 'YYYY-MM-DD', v: number, c?: published change }] } */

/* goodreturns — gold. Table:  "Last 10 Days (1 gram) Date 24K 22K Dec 19, 2026 ₹12,748 (+11) ₹11,685 (+10) Dec 18, 2026 …" */
async function grGold(city) {
  const t = text(await get('https://www.goodreturns.in/gold-rates/' + slug(city) + '.html'));
  const i = t.search(/Last 10 Days\s*\(1 gram\)\s*Date\s*24K\s*22K/i);
  if (i < 0) throw new Error('goodreturns gold table not found');
  const re = /([A-Za-z]{3}) (\d{1,2}), (20\d\d)\s*₹\s*([\d,]+)\s*\(\s*([+\-−–]?)\s*([\d,]+)\s*\)\s*₹\s*([\d,]+)\s*\(\s*([+\-−–]?)\s*([\d,]+)\s*\)/g;
  const pts = [];
  for (const m of t.slice(i, i + 1200).matchAll(re)) {
    const p24 = num(m[4]), p22 = num(m[7]), r = p22 / p24;
    if (!iso(m[2], m[1], m[3]) || !(r > 0.9 && r < 0.93)) continue; /* row self-check: 22K is 22/24 of 24K */
    pts.push({ d: iso(m[2], m[1], m[3]), v: p22, c: sgn(m[8], m[9]) });
  }
  if (!pts.length) throw new Error('goodreturns gold rows not read');
  return { gold22: pts.slice(0, 6) };
}

/* goodreturns — silver. Table:  "Last 10 Days Date 10 gram 100 gram 1 Kg Dec 19, 2026 ₹1,650 ₹16,500 ₹1,65,000 (0) …" */
async function grSilver(city) {
  const t = text(await get('https://www.goodreturns.in/silver-rates/' + slug(city) + '.html'));
  const i = t.search(/Silver Rate in [A-Za-z ]+ for Last 10 Days\s*Date\s*10 gram\s*100 gram\s*1 Kg/i);
  if (i < 0) throw new Error('goodreturns silver table not found');
  const re = /([A-Za-z]{3}) (\d{1,2}), (20\d\d)\s*₹\s*([\d,]+)\s*₹\s*([\d,]+)\s*₹\s*([\d,]+)\s*\(\s*([+\-−–]?)\s*([\d,]+)\s*\)/g;
  const pts = [];
  for (const m of t.slice(i, i + 1200).matchAll(re)) {
    if (!iso(m[2], m[1], m[3]) || num(m[4]) * 100 !== num(m[6])) continue; /* row self-check: 10 g × 100 = 1 kg */
    pts.push({ d: iso(m[2], m[1], m[3]), v: num(m[6]), c: sgn(m[7], m[8]) });
  }
  if (!pts.length) throw new Error('goodreturns silver rows not read');
  return { silverKg: pts.slice(0, 6) };
}

/* livechennai — gold + silver.
   Top row:  "(22 K) Silver 1 Gm 18/Dec/2026 11,675 ( -25 ) 165.00 ( 0.00 )"
   Table:    "18/Dec/2026 12,736 101,888 11,675 93,400 17/Dec/2026 12,764 102,112 11,700 93,600 …"  (24K 1 g, 24K 8 g, 22K 1 g, 22K 8 g) */
async function lcGold() {
  const t = text(await get('https://www.livechennai.com/gold_silverrate.asp', 8000));
  const out = {}, gold = [], seen = {};
  for (const m of t.matchAll(/(\d{1,2})\/([A-Za-z]{3})\/(20\d\d)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)(?=\s)/g)) {
    const d = iso(m[1], m[2], m[3]);
    if (!d || seen[d] || num(m[5]) !== num(m[4]) * 8 || num(m[7]) !== num(m[6]) * 8) continue; /* row self-check: 8 g = 8 × 1 g */
    seen[d] = 1; gold.push({ d, v: num(m[6]) });
  }
  const top = t.match(/\(22\s*K\)\s*Silver\s*1\s*Gm\s+(\d{1,2})\/([A-Za-z]{3})\/(20\d\d)\s+([\d,]+)\s*\(\s*([+\-−–]?)\s*([\d,.]+)\s*\)\s+([\d,.]+)\s*\(\s*([+\-−–]?)\s*([\d,.]+)\s*\)/i);
  if (top) {
    const d = iso(top[1], top[2], top[3]);
    if (d) {
      const g = gold.find(x => x.d === d);
      if (g && g.v === num(top[4])) g.c = sgn(top[5], top[6]);
      out.silverKg = [{ d, v: Math.round(num(top[7]) * 1000), c: Math.round(sgn(top[8], top[9]) * 1000) }];
    }
  }
  if (!gold.length) throw new Error('livechennai gold rows not read');
  out.gold22 = gold.sort((a, b) => b.d.localeCompare(a.d)).slice(0, 6);
  return out;
}

/* goodreturns — fuel. Price is read ONLY from the page title "Petrol Rate Today (19th Dec, 2026), Rs. 109.45/Ltr". */
const grFuelPt = (t, k) => {
  const m = t.match(new RegExp(k + ' Rate Today\\s*\\(\\s*(\\d{1,2})\\w*\\s+([A-Za-z]{3,9}),?\\s+(20\\d\\d)\\s*\\)[\\s,\\-–]*Rs\\.?\\s*(\\d{2,3}(?:\\.\\d{1,2})?)\\s*/\\s*Ltr', 'i'));
  return m && iso(m[1], m[2], m[3]) ? [{ d: iso(m[1], m[2], m[3]), v: Number(m[4]) }] : null;
};
async function grFuel(place) {
  const s = slug(place);
  const [pp, dd] = await Promise.allSettled([get('https://www.goodreturns.in/petrol-price-in-' + s + '.html'), get('https://www.goodreturns.in/diesel-price-in-' + s + '.html')]);
  const out = {};
  if (pp.status === 'fulfilled') { const p = grFuelPt(text(pp.value), 'Petrol'); if (p) out.petrol = p; }
  if (dd.status === 'fulfilled') { const d = grFuelPt(text(dd.value), 'Diesel'); if (d) out.diesel = d; }
  if (!out.petrol && !out.diesel) throw new Error('goodreturns fuel price not found');
  return out;
}

/* livechennai — fuel. "Krishnagiri Diesel Price Date Price (Rs/Ltr) December 17, 2026 101.26 December 16, 2026 101.26 …" (newest first) */
async function lcFuel(place) {
  const t = text(await get('https://www.livechennai.com/' + slug(place).replace(/-/g, '') + '_petrol_and_diesel_price.asp', 8000));
  const name = String(place).replace(/[^A-Za-z ]/g, ''), out = {};
  [['petrol', 'Petrol'], ['diesel', 'Diesel']].forEach(([key, k]) => {
    const h = t.match(new RegExp(name + ' ' + k + ' Price Date Price \\(Rs/Ltr\\)', 'i'));
    if (!h) return;
    const pts = [];
    for (const m of t.slice(h.index + h[0].length, h.index + h[0].length + 600).matchAll(/([A-Za-z]+) (\d{1,2}), (20\d\d)\s+(\d{2,3}(?:\.\d+)?)(?=\s)/g)) {
      const d = iso(m[2], m[1], m[3]); if (d) pts.push({ d, v: Number(m[4]) });
    }
    if (pts.length) out[key] = pts.slice(0, 5);
  });
  if (!out.petrol && !out.diesel) throw new Error('livechennai fuel price not found');
  return out;
}

/* ===================== the safety check ===================== */
const RULE = {
  gold22: { range: [5000, 30000], maxAge: 3, tol: 1, loose: .015 },
  silverKg: { range: [50000, 500000], maxAge: 3, tol: 500, loose: .03 },
  petrol: { range: [80, 130], maxAge: 5, tol: .011, loose: .01 },
  diesel: { range: [70, 120], maxAge: 5, tol: .011, loose: .01 }
};
/* srcs: [{ src, pts }] → { v, d, c, src, verified } | { conflict: true } | null */
function resolve(key, srcs) {
  const o = RULE[key];
  const live = srcs.map(s => ({ src: s.src, pts: (s.pts || []).filter(p => p.d && p.v >= o.range[0] && p.v <= o.range[1]) }))
    .filter(s => s.pts.length && age(s.pts[0].d) >= 0 && age(s.pts[0].d) <= o.maxAge);
  if (!live.length) return null;
  let checked = 0;
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) for (const a of live[i].pts) {
    const b = live[j].pts.find(x => x.d === a.d);
    if (!b) continue;
    checked++;
    if (Math.abs(a.v - b.v) > o.tol) return { conflict: true };
  }
  let verified = checked > 0;
  if (!checked && live.length > 1) { /* no common date: newest values must still be close */
    const a = live[0].pts[0].v, b = live[1].pts[0].v;
    if (Math.abs(a - b) / Math.max(a, b) > o.loose) return { conflict: true };
    verified = Math.abs(a - b) <= o.tol;
  }
  const best = live.reduce((a, b) => (b.pts[0].d > a.pts[0].d ? b : a));
  const p = best.pts[0], nx = best.pts[1];
  const gap = nx ? (Date.parse(p.d) - Date.parse(nx.d)) / 864e5 : NaN;
  let c;
  if (p.c !== undefined) c = (gap === 1 && Math.abs((p.v - nx.v) - p.c) > o.tol) ? undefined : p.c;      /* published change must match the table */
  else if (gap === 1) c = Math.round((p.v - nx.v) * 100) / 100;                                           /* or yesterday → today difference */
  if (c !== undefined && Math.abs(c) > p.v * 0.05) c = undefined;
  return { v: p.v, d: p.d, c, src: best.src, verified };
}

/* "அதிகம்" = higher than yesterday, "குறைவு" = lower, with the amount; nothing at all when unknown (never guessed) */
const fmt = n => Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
const move = c => c === undefined ? '' : c > 0 ? '▲ அதிகம் ₹' + fmt(c) : c < 0 ? '▼ குறைவு ₹' + fmt(Math.abs(c)) : '● மாற்றமில்லை';
const fuelMove = c => (c === undefined || c === 0) ? '' : (c > 0 ? ' ▲ அதிகம் ₹' : ' ▼ குறைவு ₹') + Math.abs(c).toFixed(2);

module.exports = async (req, res) => {
  const place = String((req.query && req.query.place) || 'Krishnagiri').slice(0, 40).trim() || 'Krishnagiri';
  const city = String((req.query && req.query.gold) || 'Chennai').slice(0, 40).trim() || 'Chennai';
  const names = ['goodreturns gold', 'goodreturns silver', 'livechennai gold', 'goodreturns fuel', 'livechennai fuel'];
  const r = await Promise.allSettled([grGold(city), grSilver(city), lcGold(), grFuel(place), lcFuel(place)]);
  const v = r.map(x => (x.status === 'fulfilled' ? x.value : {}));
  const failed = r.map((x, i) => (x.status === 'rejected' ? names[i] + ': ' + String(x.reason && x.reason.message || x.reason).slice(0, 80) : null)).filter(Boolean);

  const R = {
    gold22: resolve('gold22', [{ src: 'goodreturns', pts: v[0].gold22 }, { src: 'livechennai', pts: v[2].gold22 }]),
    silverKg: resolve('silverKg', [{ src: 'goodreturns', pts: v[1].silverKg }, { src: 'livechennai', pts: v[2].silverKg }]),
    petrol: resolve('petrol', [{ src: 'goodreturns', pts: v[3].petrol }, { src: 'livechennai', pts: v[4].petrol }]),
    diesel: resolve('diesel', [{ src: 'goodreturns', pts: v[3].diesel }, { src: 'livechennai', pts: v[4].diesel }])
  };
  const ok = k => R[k] && !R[k].conflict;
  const lines = {}, missing = [], conflict = Object.keys(R).filter(k => R[k] && R[k].conflict);

  if (ok('gold22')) lines.gold = ('தங்கம் 22K ₹' + fmt(R.gold22.v) + '/கிராம் ' + move(R.gold22.c)).trim(); else missing.push('gold');
  if (ok('silverKg')) lines.silver = ('வெள்ளி ₹' + fmt(R.silverKg.v / 1000) + '/கிராம் ' + move(R.silverKg.c === undefined ? undefined : R.silverKg.c / 1000)).trim(); else missing.push('silver');
  if (ok('petrol')) lines.petrol = 'பெட்ரோல் ₹' + R.petrol.v.toFixed(2) + fuelMove(R.petrol.c) + (ok('diesel') ? ' · டீசல் ₹' + R.diesel.v.toFixed(2) + fuelMove(R.diesel.c) : '') + '/லிட்டர்';
  else missing.push('petrol');

  const n = Object.keys(lines).length;
  res.setHeader('Cache-Control', n ? 'public, s-maxage=600, stale-while-revalidate=3600' : 'no-store');
  res.status(n ? 200 : 502).json({
    date: new Date(todayIST()).toISOString().slice(0, 10), place, lines, missing, conflict, failed,
    verified: { gold: !!(ok('gold22') && R.gold22.verified), silver: !!(ok('silverKg') && R.silverKg.verified), petrol: !!(ok('petrol') && R.petrol.verified) },
    asOf: { gold: ok('gold22') ? R.gold22.d : null, silver: ok('silverKg') ? R.silverKg.d : null, petrol: ok('petrol') ? R.petrol.d : null },
    sources: { gold: ok('gold22') ? R.gold22.src : null, silver: ok('silverKg') ? R.silverKg.src : null, petrol: ok('petrol') ? R.petrol.src : null }
  });
};
module.exports.resolve = resolve;
