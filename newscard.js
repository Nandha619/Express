/* NEWS CARD — Settings → 🗞 News Card.
   3 templates (Classic · Report · Simple) × 3 sizes (4:5 all-apps · 1:1 · 9:16 story/status).
   Everything on the card is editable. The logo can be dragged and pinched on the card itself.
   "Brand" items (logo, QR, tagline, contact, colour) are saved on this device; "News" items (headline, script,
   photo, reporter, date, tag) change for every card — "New news" clears them.
   NewsCard.mount(hostEl) */
(function () {
  'use strict';
  var W = 1080, KEY = 'tk_card';
  var SIZES = [['4:5', 'All apps', 1350], ['1:1', 'Square', 1080], ['9:16', 'Story / Status', 1920]];
  var TPLS = ['📰 Classic', '📑 Report', '✨ Simple'];
  var FONT0 = '"Noto Sans Tamil","Nirmala UI",Latha,"Tamil Sangam MN","Noto Sans",system-ui,sans-serif';
  var FONT = FONT0;   /* the whole card can use one font from fonts.js (S.font) */
  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  var ACC = [['Wine', '#5a2348'], ['Gold', '#b78a3a'], ['Purple', '#5b17b5'], ['Red', '#c8102e'], ['Blue', '#1457c7'], ['Green', '#0f8a4b'], ['Orange', '#e8590c'], ['Black', '#1a1a1a']];

  function todayTa() { var d = new Date(); return d.getDate() + '/ ' + MONTHS[d.getMonth()] + '/ ' + d.getFullYear(); }
  var DEF = {
    tpl: 0, fmt: 0,
    lh: 226,
    logo1: 'கிருஷ்ணகிரி', logo2: 'எக்ஸ்பிரஸ்', logoCol1: '#141414', useAccLogo: true,
    tagline: 'மெய்ப்பொருள் காண்பது அறிவு', contactLbl: 'செய்தி & விளம்பர தொடர்புக்கு', phone: '9489-21-2424',
    acc: '#5a2348', showQr: true, qrUrl: '',
    tag: 'BREAKING NEWS', slogan: 'நாம் வாசிப்போம்... மாற்றம் காண்போம்...', sub: '', cap: '', cols: 0, pl: 0,
    headline: 'புதிய வீட்டு வசதி வாரியத்திற்கு\nபுதிய தார் சாலை',
    script: 'கிருஷ்ணகிரி புதிய வீட்டு வசதி வாரியப் பகுதி மக்களின் நீண்ட நாள் கோரிக்கையை நிறைவேற்றும் வகையில், கிருஷ்ணகிரி சட்டமன்ற உறுப்பினர் தார் சாலை அமைக்கும் பணியை பூமி பூஜையுடன் துவக்கி வைத்தார்.',
    reporter: '', date: '', caption: '', z: 1, px: 0, py: 0,
    lg: [{ x: 0, y: 0, s: 1 }, { x: 0, y: 0, s: 1 }, { x: 0, y: 0, s: 1 }]
  };
  var S, H = 1350, defLogo = null, logoImg = null, qrImg = null, photo = null, photo2 = null, photo3 = null, ppImg = null, cv, root, timer, fontsOK = false, UI = {};
  var HIT = { logo: null, photo: null, head: null, script: null, rep: null };   /* rectangles from the last draw, in card pixels */
  var TAPF = null;   /* the editor controls a tap on the card jumps to (set in build) */

  var DEMO_H = 'நீங்களும் செய்தியாளராகலாம்!',
    DEMO_S = 'News Tab-ஐ கிளிக் செய்து, உங்கள் பகுதி செய்திகள், மக்கள் பிரச்சினைகள் மற்றும் முக்கிய நிகழ்வுகளை எங்களுடன் பகிருங்கள். ஆசிரியர் குழுவின் உண்மைத் தன்மை சரிபார்ப்புக்குப் பிறகு, உங்கள் செய்திகள் சமூக வலைதளங்களில் வெளியாகும். உங்கள் ஊர் செய்திகளுக்கு இனி நீங்களும் செய்தியாளர்!';
  /* default text of the public demo card — the owner can change it in Settings (kv 'carddemo') */
  var DM = { headline: DEMO_H, script: DEMO_S, place: '', reporter: '' };
  function load() {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    if (MODE) {   /* visitor: only the draft text is remembered — design always comes from the app (never an old saved layout) */
      var dr = {}; ['headline', 'script', 'place', 'date', 'reporter', 'wmc'].forEach(function (k) { if (o[k] != null && o[k] !== '') dr[k] = o[k]; });
      /* the demo card (not BLANK) always shows the default text; only the write page keeps a draft, and a draft never becomes the default */
      S = Object.assign({}, DEF, BLANK ? { headline: '', script: '' } : { headline: DM.headline, script: DM.script, place: DM.place, reporter: DM.reporter }, BLANK ? dr : {}); o = {};
    } else S = Object.assign({}, DEF, o);
    if (!S.date) S.date = todayTa();
    if (!Array.isArray(S.lg) || S.lg.length < 3) S.lg = DEF.lg.map(function (x) { return Object.assign({}, x); });
    S.tpl = Math.max(0, Math.min(2, S.tpl | 0)); S.fmt = Math.max(0, Math.min(2, S.fmt | 0));
    S.logoData = o.logoData || ''; S.altLogo = MODE ? '' : (o.altLogo || ''); S.qrData = o.qrData || '';
    if (!MODE && (o.logoV | 0) < 2) { S.logoData = o.logoData = ''; S.lh = DEF.lh; S.logoV = 2; }   /* one-time: the new default logo replaces any old uploaded one */
    if (!MODE && window.Brand && Brand.follow().card) { var bb = Brand.pub(); if (bb.phone) S.phone = bb.phone; if (bb.tagline) S.tagline = bb.tagline; if (bb.qr) S.qrUrl = bb.qr; }
    if (!MODE && window.Brand) {   /* the card's own logo is always the channel's; an earlier upload here is kept as the private "other logo" */
      var bl = Brand.get().logo || '';
      if (!S.altV) { if (S.logoData && S.logoData !== bl && !S.altLogo) S.altLogo = S.logoData; S.altV = 1; }
      S.logoData = bl; S.logoV = 2;
    }
  }
  function logoSrc() { return (!MODE && S.altLogo) || S.logoData; }
  var MODE = '', brandT = 0, BLANK = false, TAB = 'ed';   /* owner editor tab: 'ed' (default) or 'pv' */
  var BRANDHOST = null;   /* optional: the logo / QR / contact / colour panel is shown here (settings → Brand) instead of under the editor */
  var BRAND = ['logo1', 'logo2', 'logoCol1', 'useAccLogo', 'tagline', 'contactLbl', 'phone', 'slogan', 'acc', 'showQr', 'qrUrl', 'qrData', 'lg', 'lh'];
  function publishBrand() {
    clearTimeout(brandT); brandT = setTimeout(function () {
      if (MODE || !window.CLOUD || !CLOUD.enabled || !CLOUD.isAdmin()) return;
      var o = {}; BRAND.forEach(function (k) { o[k] = S[k]; });
      try {
        if (!S.altLogo) { CLOUD.kvSet('cardbrand', o).catch(function () {}); return; }
        /* another organisation's logo is in use: keep the public logo's size and position as they were */
        CLOUD.kvGet('cardbrand').then(function (r) { var v = r && r.value || {}; o.lg = v.lg || DEF.lg; o.lh = v.lh || DEF.lh; return CLOUD.kvSet('cardbrand', o); }).catch(function () {});
      } catch (e) {}
    }, 2500);
  }
  /* Undo: each burst of changes (typing, dragging) is one step. A new step starts after 1.5 s of no changes. */
  var HIST = [], REDO = [], lastSnap = '', lastPush = 0;
  var TOOL = '', TOOLS = [['content', '✎', 'Content'], ['style', '🎨', 'Style'], ['export', '⬇', 'Export']], DOCKB = [], SECS = [], TB = null, PVOV = null;
  function save() {
    try { var j = JSON.stringify(S); if (j !== lastSnap) { REDO.length = 0; if (lastSnap && Date.now() - lastPush > 1500) { HIST.push(lastSnap); if (HIST.length > 60) HIST.shift(); } lastPush = Date.now(); lastSnap = j; } } catch (e) {}
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save — storage is full'); } publishBrand(); syncHist();
  }
  function undo() {
    if (!HIST.length) { toast('இனி திரும்பப் பெற எதுவும் இல்லை · Nothing to undo'); return; }
    var prev = HIST.pop(); try { S = JSON.parse(prev); } catch (e) { return; }
    REDO.push(lastSnap); lastSnap = prev; lastPush = Date.now();
    try { localStorage.setItem(KEY, prev); } catch (e) {} publishBrand();
    build(root); draw(); syncHist(); toast('↶ Undo — photo மாற்றங்கள் திரும்பாது');
  }
  function redo() {
    if (!REDO.length) { toast('மீண்டும் செய்ய எதுவும் இல்லை · Nothing to redo'); return; }
    var nx = REDO.pop(); try { S = JSON.parse(nx); } catch (e) { return; }
    HIST.push(lastSnap); lastSnap = nx; lastPush = 0;
    try { localStorage.setItem(KEY, nx); } catch (e) {} publishBrand();
    build(root); draw(); syncHist(); toast('↷ Redo');
  }
  function syncHist() { if (TB) { TB.undo.disabled = !HIST.length; TB.redo.disabled = !REDO.length; } }
  /* card header that opens / closes its section (the title stays visible) */
  function fold(c, closed) { c.classList.add('nc-fold'); if (closed) c.classList.add('closed'); var t = c.querySelector('h2'); if (t) t.onclick = function () { c.classList.toggle('closed'); }; return c; }
  function toast(m) { if (window.NPToast) NPToast(m, 2600); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var LG = function () { return S.lg[S.tpl]; };
  /* default channel logo (used until the owner uploads another one) */
  var defReq = false;   /* default logo loads only when the card maker is opened — not on every page */
  function loadDef() { if (defReq) return; defReq = true; var i = new Image(); i.onload = function () { defLogo = i; try { if (cv) draw(); } catch (e) {} }; i.src = 'logo-card.png'; }
  /* Classic header: logo height (S.lh) drives the layout — a bigger logo pushes everything below it down */
  function lhMax() { return H - 46 - 500 - 4 - 192 - 200; }
  function lhVal() { return Math.max(110, Math.min(lhMax(), +S.lh || 226)); }

  var OWNER_CSS =
    '.nc-top{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#1f2024;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.35);position:sticky;top:54px;z-index:7}' +
    '.nc-top .nc-brand{font:900 14px system-ui,sans-serif;color:#fff;letter-spacing:.02em;margin-right:auto;white-space:nowrap}' +
    '.nc-top button,.nc-pvtop button{min-height:38px;padding:6px 11px;border-radius:10px;border:0;background:rgba(255,255,255,.1);color:#fff;font:800 13px "Noto Sans Tamil",system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.nc-top button:disabled{opacity:.35;cursor:default}' +
    '.nc-top .nc-dl,.nc-pvtop .nc-dl{background:#d71920}' +
    'html .nc-top button,html.m-settings .nc-top button{flex:1 1 0!important;min-width:0!important;width:auto!important;white-space:nowrap!important;font-size:12px!important;line-height:1.2!important;padding:6px 4px!important;min-height:40px!important;border-radius:10px!important}' +
    '.nc.owner .nc-pv{overflow:hidden;max-width:100%}.nc.owner .nc-pv canvas{max-width:100%!important;width:auto!important}' +
    '.nc-top button{flex:1 1 0;min-width:0;width:auto;max-width:none;min-height:40px!important;margin:0!important;padding:6px 4px!important;border-radius:10px!important;font-size:12px!important;line-height:1.2!important;text-align:center;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis}' +
    '.nc-top .nc-brand{flex:0 0 auto!important;width:auto!important}' +
    '.nc-dock{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:sticky;bottom:0;z-index:6;padding:8px 0 calc(8px + env(safe-area-inset-bottom,0px));background:var(--s-bg,#15100e)}' +
    '.nc-dock button{min-height:56px;padding:4px;border-radius:14px;border:1.5px solid rgba(128,128,150,.45);background:transparent;color:inherit;font:800 13px "Noto Sans Tamil",system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;gap:2px}' +
    '.nc-dock button .ic{font-size:18px;line-height:1}' +
    '.nc-dock button[aria-pressed=true]{background:#d71920;border-color:transparent;color:#fff}' +
    '.nc.owner .nc-ed > *{scroll-margin-top:340px}' +
    '.nc-pvov{position:fixed;inset:0;z-index:9999;background:#111;display:flex;flex-direction:column}' +
    '.nc-pvtop{display:flex;justify-content:space-between;gap:8px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px))}' +
    '.nc-pvtop button{min-height:44px;font-size:15px;padding:0 16px}' +
    '.nc-pvov{position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;box-sizing:border-box}' +
    '.nc-pvbody{position:relative;flex:1 1 auto;min-height:0;overflow:hidden}' +
    '.nc-pvbody img{position:absolute;top:0;left:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain;padding:8px 12px 16px;box-sizing:border-box;border-radius:0;box-shadow:none}' +
    '@media (max-width:899px){.nc.owner{grid-template-columns:minmax(0,1fr);overflow-x:hidden}.nc.owner>*{min-width:0}.nc.owner .nc-top{flex-wrap:wrap;gap:6px;padding:7px 8px;top:54px}.nc-top .nc-brand{width:100%;margin:0;font-size:13px}.nc-top button{flex:1 1 0;min-width:0;padding:6px 4px;font-size:12px;min-height:36px;overflow:hidden;text-overflow:ellipsis}.nc.owner .nc-pv{position:sticky;top:142px;z-index:4}.nc.owner .nc-pv canvas{height:min(26vh,300px);width:auto}.nc.owner .nc-ed{max-height:calc(74vh - 240px);min-height:120px;overflow-y:auto;overscroll-behavior:contain;padding:0 2px 8px}.nc.owner .nc-act{grid-template-columns:1fr 1fr}.nc.owner .nc-dock button{min-height:50px;font-size:12px}}' +
    '@media (min-width:900px){.nc.owner .nc-top{grid-column:1/-1;grid-row:1}.nc.owner .nc-pv{grid-column:1;grid-row:2;top:118px}.nc.owner .nc-dock{grid-column:2;grid-row:2;position:static;padding:0 0 8px}.nc.owner .nc-ed{grid-column:2;grid-row:3}}';

  function css() {
    if (document.getElementById('ncCss')) return;
    var s = document.createElement('style'); s.id = 'ncCss';
    s.textContent = OWNER_CSS +
      '.nc{display:grid;gap:10px;max-width:1100px;margin:0 auto;padding:10px 10px 56px}' +
      '.nc-pv{position:sticky;top:54px;z-index:4;display:grid;place-items:center;padding:6px 0;background:linear-gradient(180deg,var(--s-bg,#15100e) 88%,transparent)}' +
      '.nc-pv canvas{height:min(38vh,540px);width:auto;max-width:100%;border-radius:8px;background:#fff;box-shadow:0 6px 22px rgba(0,0,0,.55);touch-action:none;cursor:grab}' +
      '.nc-ed{display:grid;gap:10px;min-width:0}' +
      '.nc.pubw.blank .nc-pv{display:block!important;position:sticky;top:46px;z-index:4;background:var(--bg,#fffdf0);padding:6px 0;text-align:center}.nc.pubw.blank .nc-pv canvas{height:min(34vh,300px)!important;width:auto!important;pointer-events:none!important;box-shadow:0 4px 14px rgba(0,0,0,.25);border-radius:6px}.nc.pubw.blank .nc-pv:after{content:\'PREVIEW\';display:block;font:800 10px system-ui;letter-spacing:.14em;opacity:.55;margin-top:4px}.nc.pubw .nc-pv{position:relative;top:0}.nc.pubw .nc-pv canvas{height:auto;width:min(100%,460px);pointer-events:none}.nc.pubw .nc-ed{display:none}.nc.pubw.ed .nc-ed{display:grid}.nc.pubw.ed .nc-pv{position:sticky;top:0}.nc.pubw.ed .nc-pv canvas{height:min(30vh,380px);width:auto;pointer-events:auto}' +
      '.nc-tap{display:none}.nc.pubw:not(.ed) .nc-tap{display:block;margin:10px auto 0;padding:10px 20px;border-radius:99px;border:0;background:var(--accent,#d71920);color:var(--on,#fff);font:800 15px inherit;font-family:inherit;cursor:pointer}.nc.pubw:not(.ed) .nc-pv{cursor:pointer}.nc.pubw.ed .nc-pv{top:54px}' +
      '.nc textarea,.nc input[type=text]{width:100%;font:inherit;font-size:14px}' +
      '.nc-bts{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.nc-bt{padding:12px 8px;border-radius:12px;border:1.5px solid rgba(128,128,150,.45);background:transparent;color:inherit;font:800 14px inherit;font-family:inherit;cursor:pointer}.nc-bt[aria-pressed=true]{background:var(--accent,#d71920);border-color:transparent;color:var(--on,#fff)}.nc-bt.ok:not([aria-pressed=true]){border-color:#1a7f37;color:#1a7f37}.nc-pnl:empty{display:none}.nc-pnl{padding:10px;border-radius:12px;border:1px solid rgba(128,128,150,.3);display:grid;gap:8px}' +
      '.nc textarea{min-height:84px;resize:vertical}' +
      '.nc .nc-act{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}' +
      '.nc .nc-seg{display:flex;gap:6px;flex-wrap:wrap}.nc .nc-seg button{flex:1 1 90px;min-height:40px}' +
      '.nc .nc-seg button[aria-pressed=true]{background:var(--s-acc,#ffc83d);border-color:var(--s-acc,#ffc83d);color:#1a0f0a}' +
      '.nc .nc-seg small{display:block;font-size:10px;font-weight:600;opacity:.8}' +
      '.nc .nc-plat{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px}' +
      '.nc-th{display:flex;gap:10px;flex-wrap:wrap;align-items:center}' +
      '.nc-th button{width:36px;height:36px;min-height:0;padding:0;border-radius:50%;border:3px solid transparent;cursor:pointer}' +
      '.nc-th button.on{border-color:#fff;transform:scale(1.12)}' +
      '.nc-th input[type=color]{width:44px;height:36px;padding:0;border:0;background:none}' +
      '.nc-tag{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.nc-tag img{height:44px;max-width:120px;object-fit:contain;background:#fff;border-radius:6px;padding:2px}' +
      '.nc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;position:sticky;top:54px;z-index:5;padding:6px 0;background:var(--s-bg,#15100e)}' +
      '.nc-tab{min-height:46px;border-radius:12px;border:1.5px solid rgba(128,128,150,.45);background:transparent;color:inherit;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer}' +
      '.nc-tab[aria-pressed=true]{background:var(--accent,#d71920);border-color:transparent;color:var(--on,#fff)}' +
      '.nc-fold>h2{cursor:pointer;user-select:none}.nc-fold>h2:after{content:" ▾";font-size:.8em;opacity:.7}.nc-fold.closed>h2:after{content:" ▸"}.nc-fold.closed>:not(h2){display:none}' +
      '.nc-bar{display:none}' +
      '@media (max-width:899px){.nc-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;position:sticky;bottom:0;z-index:6;padding:8px 0 calc(8px + env(safe-area-inset-bottom,0px));background:var(--s-bg,#15100e)}}' +
      '.nc.tab-pv .nc-ed{display:none}' +
      '.nc.tab-pv .nc-pv{position:static;top:auto;padding:0}' +
      '.nc.tab-pv .nc-pv canvas{height:auto;width:100%;max-width:520px;max-height:none}' +
      '@media (max-width:899px){.nc.tab-ed .nc-pv{display:none}}' +
      '@media (min-width:900px){.nc{grid-template-columns:minmax(300px,420px) minmax(0,1fr);align-items:start;column-gap:18px}.nc-tabs{grid-column:1/-1;grid-row:1}.nc-pv{grid-column:1;grid-row:2;top:64px;padding:0}.nc-pv canvas{height:auto;width:100%;max-height:calc(100vh - 150px);width:auto;max-width:100%}.nc-ed{grid-column:2;grid-row:2}.nc.tab-pv .nc-pv{grid-column:1/-1}.nc.tab-pv .nc-pv canvas{width:auto;max-width:100%;max-height:calc(100vh - 150px)}}' +
      /* settings editor preview = the public News Card editor preview: centred strip, smaller card, PREVIEW caption (drag still works) */
      '.nc.owner .nc-pv{display:block;text-align:center}' +
      '.nc.owner .nc-pv canvas{height:min(30vh,380px)!important;width:auto!important;max-width:100%;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
      '.nc.owner .nc-pv:after{content:"PREVIEW";display:block;font:800 10px system-ui;letter-spacing:.14em;opacity:.55;margin-top:4px}';
    s.textContent += '.ncdpr{display:flex;gap:10px;align-items:stretch}.ncdpr>*{flex:1 1 0;min-width:0}.ncdp{position:relative;display:flex;align-items:center;justify-content:center;min-height:46px;border:1.5px solid rgba(128,128,150,.45);border-radius:12px;font-weight:800;overflow:hidden}.ncdp input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}';
    document.head.appendChild(s);
    if (!document.getElementById('ncFont')) {
      var l = document.createElement('link'); l.id = 'ncFont'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@600;800;900&display=swap'; document.head.appendChild(l);
    }
  }
  function fonts() {
    if (fontsOK || !document.fonts || !document.fonts.load) { fontsOK = true; return; }
    Promise.all(['600', '800', '900'].map(function (w) { return document.fonts.load(w + ' 40px "Noto Sans Tamil"', 'தமிழ்'); }))
      .then(function () { fontsOK = true; draw(); }, function () { fontsOK = true; });
  }

  /* ---------- drawing helpers ---------- */
  /* ---------- text marks on the card:  **bold**  ~~italic~~  __underline__  *red*  ----------
     The marks are turned into one invisible state letter in front of every word (U+E100 + flags), so wrapping, fitting and justifying
     work exactly as before; fillText / measureText of this canvas then draw each word with its own weight, slant, colour and underline. */
  var MKRE = /\*\*|~~|__|\*/g, RUNRE = /[-]/;
  function plainT(t) { return String(t == null ? '' : t).replace(MKRE, ''); }
  function encodeMarks(src) {
    src = String(src == null ? '' : src); if (!/\*\*|~~|__|\*/.test(src)) return src;
    var f = 0, buf = '', out = '', i = 0;
    function flush() { if (!buf) return; out += buf.replace(/(\S+)/g, function (w) { return String.fromCharCode(0xE100 + f) + w; }); buf = ''; }
    while (i < src.length) {
      var two = src.substr(i, 2), bit = two === '**' ? 1 : two === '~~' ? 2 : two === '__' ? 4 : 0, w = 2;
      if (!bit && src[i] === '*') { bit = 8; w = 1; }
      if (bit) { flush(); f ^= bit; i += w; } else { buf += src[i++]; }
    }
    flush(); return out;
  }
  function patchCtx(g) {
    if (g._mk) return; g._mk = 1;
    var mt = g.measureText.bind(g), ft = g.fillText.bind(g);
    function runs(t) {
      var out = [], f = 0, cur = '';
      for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if (c >= 0xE100 && c <= 0xE10F) { if (cur) out.push({ s: cur, f: f }); cur = ''; f = c - 0xE100; } else cur += t[i]; }
      if (cur) out.push({ s: cur, f: f }); return out;
    }
    function fnt(b, f) {
      if (f & 1) b = /\b[1-9]00\b/.test(b) ? b.replace(/\b[1-9]00\b/, '900') : 'bold ' + b;
      if ((f & 2) && b.indexOf('italic') < 0) b = 'italic ' + b;
      return b;
    }
    g.measureText = function (t) {
      t = String(t); if (!RUNRE.test(t)) return mt(t);
      var base = g.font, w = 0; runs(t).forEach(function (r) { g.font = fnt(base, r.f); w += mt(r.s).width; }); g.font = base; return { width: w };
    };
    g.fillText = function (t, x, y, mw) {
      t = String(t); if (!RUNRE.test(t)) return mw ? ft(t, x, y, mw) : ft(t, x, y);
      var base = g.font, al = g.textAlign, fs = g.fillStyle, px = parseFloat((base.match(/(\d+(?:\.\d+)?)px/) || [0, 30])[1]), R = runs(t), tw = g.measureText(t).width, k = mw && tw > mw ? mw / tw : 1;
      var x0 = x - tw * k * (al === 'center' ? .5 : al === 'right' || al === 'end' ? 1 : 0);
      g.save(); g.textAlign = 'left'; if (k < 1) { g.translate(x0, 0); g.scale(k, 1); x0 = 0; }
      var cx = k < 1 ? 0 : x0;
      R.forEach(function (r) {
        g.font = fnt(base, r.f); var w = mt(r.s).width; g.fillStyle = (r.f & 8) ? '#d7141a' : fs;
        ft(r.s, cx, y); if (r.f & 4) g.fillRect(cx, y + px * .42, w, Math.max(2, Math.round(px * .06))); cx += w;
      });
      g.restore();
    };
  }
  function wrap(g, text, maxW) {
    var out = [];
    String(text || '').split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      if (!words.length) { out.push(''); return; }
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (g.measureText(t).width <= maxW || !line) line = t; else { out.push(line); line = w; }
      });
      out.push(line);
    });
    return out;
  }
  /* biggest font (≤ max) whose wrapped text fits the box */
  function fit(g, text, wt, max, min, maxW, maxH, lh, maxLines, style) {
    var s = max, lines;
    for (; s >= min; s -= 2) {
      g.font = (style ? style + ' ' : '') + wt + ' ' + s + 'px ' + FONT; lines = wrap(g, text, maxW);
      if (lines.length * s * lh <= maxH && (!maxLines || lines.length <= maxLines)) break;
    }
    return { lines: lines, size: s };
  }
  function rr(g, x, y, w, hh, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function cover(g, im, x, y, w, hh, r) {
    var k = Math.max(w / im.width, hh / im.height) * S.z, dw = im.width * k, dh = im.height * k;
    var mx = Math.max(0, (dw - w) / 2), my = Math.max(0, (dh - hh) / 2);
    var ox = Math.max(-mx, Math.min(mx, S.px)), oy = Math.max(-my, Math.min(my, S.py));
    g.save(); if (r) rr(g, x, y, w, hh, r); else { g.beginPath(); g.rect(x, y, w, hh); } g.clip();
    g.drawImage(im, x + (w - dw) / 2 + ox, y + (hh - dh) / 2 + oy, dw, dh); g.restore();
  }
  function coverPlain(g, im, x, y, w, hh) {
    var k = Math.max(w / im.width, hh / im.height), dw = im.width * k, dh = im.height * k;
    g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.drawImage(im, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh); g.restore();
  }
  /* photo area: 0 single · 1 big photo + two small beside it · 2 two photos side by side — thin white lines between; the first photo keeps zoom / move */
  function photoGrid(g, x, y, w, hh) {
    var L = S.pl | 0, GAP = 6;
    function one(im, cx, cy, cw, ch, main) { if (im) { if (main) cover(g, im, cx, cy, cw, ch); else coverPlain(g, im, cx, cy, cw, ch); } else emptyPhoto(g, cx, cy, cw, ch, 0, false); }
    if (!L) { HIT.photo = [x, y, w, hh]; one(photo, x, y, w, hh, true); return; }
    g.fillStyle = '#fff'; g.fillRect(x, y, w, hh);
    if (L === 1) {
      var bw = Math.round((w - GAP) * .64), sw = w - GAP - bw, sh = Math.floor((hh - GAP) / 2);
      one(photo, x, y, bw, hh, true); one(photo2, x + bw + GAP, y, sw, sh); one(photo3, x + bw + GAP, y + sh + GAP, sw, hh - sh - GAP); HIT.photo = [x, y, bw, hh];
    } else {
      var cw = Math.floor((w - GAP) / 2); one(photo, x, y, cw, hh, true); one(photo2, x + cw + GAP, y, w - cw - GAP, hh); HIT.photo = [x, y, cw, hh];
    }
  }
  function emptyPhoto(g, x, y, w, hh, r, dark) {
    var bg = g.createLinearGradient(0, y, 0, y + hh);
    if (dark) { bg.addColorStop(0, '#1d2433'); bg.addColorStop(1, '#0a0d14'); } else { bg.addColorStop(0, '#dfe1e8'); bg.addColorStop(1, '#bfc3d0'); }
    g.save(); if (r) rr(g, x, y, w, hh, r); else { g.beginPath(); g.rect(x, y, w, hh); } g.clip(); g.fillStyle = bg; g.fillRect(x, y, w, hh);
    g.fillStyle = dark ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.33)'; g.font = '700 44px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ADD A PHOTO', x + w / 2, y + hh * (dark ? .3 : .5)); g.restore();
  }
  function shadowOn(g, b, y) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = b; g.shadowOffsetY = y || 0; }
  function shadowOff(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; }

  /* logo: drawn inside its box (bx,by,bw,bh), then moved / scaled by the user's finger settings */
  function logo(g, bx, by, bw, bh, plate, fixed) {
    var l = fixed ? { x: 0, y: 0, s: 1 } : LG(), cx = bx + bw / 2 + l.x, cy = by + bh / 2 + l.y;
    g.save(); g.translate(cx, cy); g.scale(l.s, l.s); g.translate(-bw / 2, -bh / 2);
    if (plate) { shadowOn(g, 22, 6); g.fillStyle = 'rgba(255,255,255,.96)'; rr(g, 0, 0, bw, bh, 22); g.fill(); shadowOff(g); }
    var pad = plate ? 14 : 0, iw = bw - pad * 2, ih = bh - pad * 2;
    var LI = logoImg || defLogo;
    if (LI) {
      var k = Math.min(iw / LI.width, ih / LI.height), dw = LI.width * k, dh = LI.height * k;
      g.drawImage(LI, pad + (iw - dw) / 2, pad + (ih - dh) / 2, dw, dh);
    } else {
      g.textAlign = 'left'; g.textBaseline = 'middle';
      var a = fit(g, S.logo1, '900', Math.round(ih * .43), 24, iw * .67, ih * .5, 1, 1, 'italic');
      g.font = 'italic 900 ' + a.size + 'px ' + FONT; g.fillStyle = S.logoCol1; g.fillText(S.logo1, pad + 6, pad + ih * .26);
      var b = fit(g, S.logo2, '900', Math.round(ih * .62), 28, iw * .96, ih * .66, 1, 1, 'italic');
      g.font = 'italic 900 ' + b.size + 'px ' + FONT; g.fillStyle = S.useAccLogo ? S.acc : S.logoCol1; g.fillText(S.logo2, pad, pad + ih * .7);
    }
    g.restore();
    HIT.logo = [cx - bw * l.s / 2, cy - bh * l.s / 2, bw * l.s, bh * l.s];
  }
  function qr(g, x, y, s, plate) {
    if (!S.showQr || !qrImg) return;
    if (plate) { shadowOn(g, 18, 4); g.fillStyle = '#fff'; rr(g, x - 8, y - 8, s + 16, s + 16, 14); g.fill(); shadowOff(g); }
    else { g.fillStyle = '#fff'; g.fillRect(x - 4, y - 4, s + 8, s + 8); }
    g.drawImage(qrImg, x, y, s, s);
  }
  function phone(g, x, yc, size, col, right) {
    if (!S.phone) return 0;
    g.textBaseline = 'middle'; g.font = '900 ' + size + 'px ' + FONT;
    var w = g.measureText(S.phone).width, d = size * .95, tot = d + 10 + w, x0 = right ? x - tot : x;
    g.fillStyle = '#25d366'; g.beginPath(); g.arc(x0 + d / 2, yc, d / 2, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '600 ' + Math.round(d * .55) + 'px ' + FONT; g.textAlign = 'center'; g.fillText('☎', x0 + d / 2, yc + 1);
    g.fillStyle = col; g.font = '900 ' + size + 'px ' + FONT; g.textAlign = 'left'; g.fillText(S.phone, x0 + d + 10, yc + 1);
    return tot;
  }

  /* script text in 1 / 2 / 3 newspaper columns (reads down each column, then the next); returns font size used */
  /* optimal line breaking (minimises ragged/stretched lines); widthFn(k) = width of the k-th line (lets a photo take space in column 1) */
  function wrapLines(g, text, widthFn, skipFn) {
    var out = [];
    String(text || '').split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean); if (!words.length) { out.push({ t: '', last: true }); return; }
      var n = words.length, ww = words.map(function (w) { return g.measureText(w).width; }), sp = g.measureText(' ').width, k0 = out.length, memo = {};
      function best(i, k) {
        if (i >= n) return [0, n]; var key = i * 600 + (k - k0); if (memo[key]) return memo[key];
        var W = widthFn(k), w = 0, res = [Infinity, i + 1];
        if (skipFn && skipFn(k)) { var r0 = best(i, k + 1); res = [W * W * .6 + r0[0], -1]; }   /* beside a photo: a blank row is allowed when the next word is too long for the narrow space */
        for (var j = i; j < n; j++) {
          w += (j > i ? sp : 0) + ww[j]; if (w > W && j > i) break;
          var last = j === n - 1, c = w > W ? 1e9 : (last ? 0 : (W - w) * (W - w)), t = c + best(j + 1, k + 1)[0];
          if (t < res[0]) res = [t, j + 1];
        }
        return (memo[key] = res);
      }
      var i = 0, k = k0; while (i < n) { var j2 = best(i, k)[1]; if (j2 < 0) { out.push({ t: '', last: true }); k++; continue; } out.push({ t: words.slice(i, j2).join(' '), last: j2 >= n }); i = j2; k++; }
    });
    return out;
  }
  /* script in 1 / 2 / 3 newspaper columns. just = true: every line is stretched edge to edge by word spacing only (only a paragraph's last line stays left).
     ob = {w,h}: space kept free in the top-left of column 1 (e.g. a passport photo). Returns the font size used. */
  function colsText(g, text, x, y, w, hh, cols, wt, max, min, lh, col, rule, just, ob, dry) {
    cols = Math.max(1, Math.min(3, cols | 0 || 1)); var gap = cols > 1 ? 18 : 0, cw = (w - gap * (cols - 1)) / cols, s = max, lines, per, orows = 0, ow = ob ? ob.w + 14 : 0, wf;
    for (; s >= min; s -= 1) {
      g.font = wt + ' ' + s + 'px ' + FONT; per = Math.max(1, Math.floor(hh / (s * lh))); orows = ob ? Math.ceil((ob.h + 6) / (s * lh)) : 0;
      wf = function (k) { var c = Math.floor(k / per), r = k % per; return cw - (c === 0 && r < orows ? ow : 0); };
      lines = wrapLines(g, text, wf, ob ? function (k) { return Math.floor(k / per) === 0 && k % per < orows; } : null);
      /* a word wider than its column would be squeezed by the canvas (looks smaller than its neighbours) — pick a smaller size instead */
      var squeeze = lines.some(function (L, i) { return L.t.indexOf(' ') < 0 && g.measureText(L.t).width > wf(i) + .5; });
      if (lines.length <= per * cols && !squeeze) break;
    }
    if (dry) return s;
    if (!ob && cols > 1) { per = Math.max(1, Math.ceil(lines.length / cols)); wf = function () { return cw; }; }
    g.font = wt + ' ' + s + 'px ' + FONT; g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle';
    var used = Math.min(cols, Math.max(1, Math.ceil(lines.length / per))), rows = Math.max(1, Math.min(per, lines.length)), rp = Math.min(hh / rows, s * lh * 1.6);   /* rows are spaced so the script fills the whole height */
    lines.forEach(function (L, i) {
      var c = Math.floor(i / per), r = i % per, off = (c === 0 && r < orows) ? ow : 0, lx = x + c * (cw + gap) + off, lw = cw - off, ly = y + rp / 2 + r * rp, wd = L.t.split(' ');
      if (just && !L.last) {
        /* fill the line edge to edge: the letters are stretched sideways (up to 30%) and word spacing takes the rest */
        var tw = 0; wd.forEach(function (q) { tw += g.measureText(q).width; }); var n1 = wd.length - 1, sp0 = g.measureText(' ').width, nat = tw + n1 * sp0, sx = Math.min(1.3, Math.max(1, lw / nat));
        if (nat <= lw + .5 || sx > 1) {
          var sp = n1 ? (lw / sx - tw) / n1 : 0, cx = 0; g.save(); g.translate(lx, ly); g.scale(sx, 1);
          wd.forEach(function (q) { g.fillText(q, cx, 0); cx += g.measureText(q).width + sp; }); g.restore(); return;
        }
      }
      g.fillText(L.t, lx, ly, lw);
    });
    if (rule && cols > 1) { g.fillStyle = rule; for (var k = 1; k < used; k++) g.fillRect(x + k * (cw + gap) - gap / 2 - 1, y + 2, 2, Math.min(hh, rows * rp) - 4); }
    return s;
  }
  function subLine(g, t, y, hh, col, strip) {
    if (!t) return; var f = fit(g, t, '700', 40, 22, W - 60, hh - (strip ? 8 : 0), 1.1, 1);
    if (strip) { g.fillStyle = strip; g.fillRect(0, y, W, hh); }
    g.font = '700 ' + f.size + 'px ' + FONT; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.lines[0] || '', W / 2, y + hh / 2, W - 60);
  }
  function capBar(g, t, y, hh, A) {
    if (!t) return; g.fillStyle = '#14275c'; g.fillRect(22, y, W - 44, hh); g.fillStyle = '#d7141a'; g.fillRect(36, y + hh * .26, 12, hh * .48);
    var f = fit(g, t, '800', 38, 20, W - 140, hh - 8, 1.1, 1); g.font = '800 ' + f.size + 'px ' + FONT; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(f.lines[0] || '', 66, y + hh / 2 + 1, W - 140);
  }

  /* ================= TEMPLATE 1 · CLASSIC (white, newspaper header) ================= */
  /* The ORIGINAL design (np-V13). It must never read Report-only options (sub, cap, cols, just, pl, ppOn, slogan) — those belong to drawReport. */
  function drawClassic(g) {
    var A = S.acc, lh = lhVal(), barH = 46, barY = H - barH, tagY = lh + 12, top = lh + 28, headH = 164, phY = top + headH, phH = Math.max(200, Math.min(500, barY - phY - 4 - 200)),
      scriptY = phY + phH + 4, scriptH = barY - scriptY;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    var qs = (S.showQr && qrImg) ? Math.min(lh, 250) : 0, lw0 = W - (qs ? qs + 16 : 0);
    logo(g, 20, 0, lw0 - 40, lh, false, true);
    HIT.logo = [0, 0, W, lh];
    if (qs) qr(g, W - 12 - qs, (lh - qs) / 2, qs, false);
    /* tagline — centred, with a rule on both sides */
    g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = '800 29px ' + FONT; var tg = S.tagline || '', tw = Math.min(g.measureText(tg).width, W - 300);
    g.fillStyle = '#1b1b1b'; g.fillText(tg, W / 2, tagY + 1, W - 300);
    g.fillStyle = A; g.fillRect(24, tagY - 1, Math.max(0, W / 2 - tw / 2 - 28 - 24), 4); g.fillRect(W / 2 + tw / 2 + 28, tagY - 1, Math.max(0, W / 2 - tw / 2 - 28 - 24), 4);
    /* headline — heavy, readable from a distance */
    var f = fit(g, S.headline, '900', 100, 38, W - 44, headH - 18, 1.04, 2), lh2 = f.size * 1.04;
    g.font = '900 ' + f.size + 'px ' + FONT; g.fillStyle = '#050505'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var y0 = top + headH / 2 - (f.lines.length - 1) * lh2 / 2 - 2;
    f.lines.forEach(function (l, i) { g.fillText(l, W / 2, y0 + i * lh2); });
    /* photo */
    HIT.photo = [0, phY, W, phH];
    HIT.head = [0, top, W, headH]; HIT.script = [0, scriptY, W, scriptH]; HIT.rep = [716, barY, W - 716, barH];
    if (photo) cover(g, photo, 0, phY, W, phH); else emptyPhoto(g, 0, phY, W, phH, 0, false);
    var pl = (S.place || '').trim(), dt = (S.date || '').trim();
    if (pl || dt) {   /* place (left) & date (right) over the top of the photo */
            g.textBaseline = 'middle'; g.font = '500 34px ' + FONT; g.fillStyle = '#fff'; shadowOn(g, 6, 1);
      g.textAlign = 'left'; if (pl) g.fillText(pl, 28, phY + 34, dt ? W * .56 : W - 60);
      g.textAlign = 'right'; if (dt) g.fillText(dt, W - 28, phY + 34, pl ? W * .36 : W - 60); shadowOff(g);
    }
    if (MODE === 'pub') {   /* fixed watermark: right side, centre a little lower — white or black only */
      var wc = S.wmc === 1 ? '#000' : '#fff', wy = phY + Math.round(phH * .6);
      g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = 'italic 900 38px ' + FONT; g.globalAlpha = .82; g.fillStyle = wc;
      g.shadowColor = S.wmc === 1 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetY = 1; g.fillText('Express Media', W - 28, wy, 360); shadowOff(g); g.globalAlpha = 1;
    }
    var ag = g.createLinearGradient(0, 0, W, 0); ag.addColorStop(0, A); ag.addColorStop(1, '#ffc83d'); g.fillStyle = ag; g.fillRect(0, phY + phH, W, 4);
    /* script */
    var sy0 = scriptY + 2, sh = scriptH - 4, sf = fit(g, S.script, '800', 82, 24, W - 64, sh, 1.18, 0), sl = sf.size * 1.18;
    g.font = '800 ' + sf.size + 'px ' + FONT; g.fillStyle = '#0a0a0a'; g.textAlign = 'center';
    var sy = sy0 + sh / 2 - (sf.lines.length - 1) * sl / 2;
    sf.lines.forEach(function (l, i) { g.fillText(l, W / 2, sy + i * sl); });
    /* bottom bar */
    var bg = g.createLinearGradient(0, 0, 716, 0); bg.addColorStop(0, A); bg.addColorStop(1, A); g.fillStyle = bg; g.fillRect(0, barY, 716, barH);
    g.textAlign = 'left'; g.font = '800 23px ' + FONT; g.fillStyle = '#fff'; var lw = Math.min(g.measureText(S.contactLbl).width, 330);
    g.fillText(S.contactLbl, 24, barY + barH / 2 + 1, 330); phone(g, 24 + lw + 16, barY + barH / 2, 31, '#fff', false);
    if (S.reporter) { g.fillStyle = '#222'; g.textAlign = 'left'; g.font = '700 30px ' + FONT; g.fillText('✍', 782, barY + barH / 2 + 1); g.font = '800 30px ' + FONT; g.fillText(S.reporter, 846, barY + barH / 2 + 1, 205); }
  }

  /* ================= TEMPLATE 2 · REPORT (white newspaper card: two-colour title, sub-titles, script in columns) ================= */
  function drawReport(g) {
    var A = S.acc, LI = logoImg || defLogo, lh = LI ? Math.max(120, Math.min(320, Math.round(W * LI.height / LI.width))) : 190, barH = 64, barY = H - barH, tagY = lh + 20,
      sub = (S.sub || '').trim(), cap = (S.cap || '').trim(), cols = Math.max(1, Math.min(3, S.cols | 0 || 3)), hasRep = !!(S.reporter || '').trim();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    /* logo edge to edge from the top corner */
    logo(g, 0, 0, W, lh, false, true); HIT.logo = [0, 0, W, lh];
    /* tagline centred under the logo between two rules + date pill */
    var pw = 268; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '800 27px ' + FONT;
    var tg = S.tagline || '', cx = W / 2, tw = Math.min(g.measureText(tg).width, W - 2 * (pw + 60));
    g.fillStyle = '#1b1b1b'; g.fillText(tg, cx, tagY + 1, W - 2 * (pw + 60));
    g.fillRect(24, tagY - 1, Math.max(0, cx - tw / 2 - 20 - 24), 4); g.fillRect(cx + tw / 2 + 20, tagY - 1, Math.max(0, W - pw - 14 - (cx + tw / 2 + 20)), 4);
    g.fillStyle = A; g.fillRect(W - pw, tagY - 25, pw, 50); g.fillStyle = '#fff'; g.font = '800 28px ' + FONT; g.fillText(S.date || '', W - pw / 2, tagY + 1, pw - 20);
    /* title: first line black, rest red — the block is exactly as tall as its text, the sub-title strip sits right under it */
    var y = tagY + 32, f = fit(g, S.headline, '900', 90, 36, W - 30, 200, 1.0, 3), l2 = f.size * 1.02;
    g.font = '900 ' + f.size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    f.lines.forEach(function (l, i) { g.fillStyle = i === 0 ? '#050505' : '#d7141a'; g.fillText(l, W / 2, y + l2 * (i + .5), W - 30); });
    y += l2 * f.lines.length + 2;
    if (sub) { subLine(g, sub, y, 54, '#fff', A); y += 54; }
    y += 8;
    /* photo 16:9 */
var px = 34, pw2 = W - 68, repH = 0, phY = y, phH = Math.round(pw2 * 9 / 16), minPh = Math.round(pw2 * .42);
    /* give the script room to be easy to read: if it would need small type, the photo area gets a little shorter (never taller than 16:9) */
    for (; phH > minPh; phH -= 20) {
      var sh0 = Math.max(100, barY - (phY + phH + 6 + (cap ? 58 : 0) + 8) - repH - 4), pb = (ppImg && S.ppOn !== false) ? { w: Math.round(Math.min(200, sh0 - 6) * 35 / 45), h: Math.min(200, sh0 - 6) } : null;
      g.save(); var fs = colsText(g, S.script, 0, 0, W - 44, sh0, cols, '700', 54, 20, 1.28, '#000', null, false, pb, true); g.restore(); if (fs >= 26) break;
    }
    photoGrid(g, px, phY, pw2, phH);
    var pl = (S.place || '').trim();
    if (pl) { g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '600 32px ' + FONT; g.fillStyle = '#fff'; shadowOn(g, 6, 1); g.fillText(pl, px + 18, phY + 32, pw2 * .7); shadowOff(g); }
    if (S.showQr && qrImg) qr(g, px + pw2 - 150 - 12, phY + phH - 150 - 12, 150, true);
    y += phH + 6;
    if (cap) { capBar(g, cap, y, 58, A); y += 58; }
    y += 8;
    /* script (+ optional passport photo) */
    var scriptH = Math.max(100, barY - y - repH - 4), ob = null;
    if (ppImg && S.ppOn !== false) { var ph = Math.min(200, scriptH - 6), pww = Math.round(ph * 35 / 45); ob = { w: pww, h: ph }; cover(g, ppImg, 22, y + 2, pww, ph); g.strokeStyle = '#222'; g.lineWidth = 2; g.strokeRect(22, y + 2, pww, ph); }
    HIT.head = [0, tagY, W, 240]; HIT.script = [22, y, W - 44, scriptH]; HIT.rep = [732, barY, W - 732, barH];
    colsText(g, S.script, 22, y, W - 44, scriptH, cols, '700', 54, 20, 1.28, '#000', 'rgba(0,0,0,.55)', S.just !== false, ob);
    /* bottom bar: purple (contact) + red (reporter name; the slogan only when no reporter is given) */
    g.fillStyle = A; g.beginPath(); g.moveTo(0, barY); g.lineTo(732, barY); g.lineTo(704, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.fillStyle = '#e11d1d'; g.beginPath(); g.moveTo(732, barY); g.lineTo(W, barY); g.lineTo(W, H); g.lineTo(704, H); g.closePath(); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '800 24px ' + FONT; g.fillStyle = '#fff'; var lw = Math.min(g.measureText(S.contactLbl).width, 330);
    g.fillText(S.contactLbl, 24, barY + barH / 2 + 1, 330); phone(g, 24 + lw + 16, barY + barH / 2, 34, '#fff', false);
    g.textAlign = 'center'; g.font = '800 ' + (hasRep ? 30 : 23) + 'px ' + FONT; g.fillStyle = '#fff'; g.fillText(hasRep ? '✍ ' + S.reporter.trim() : (S.slogan || ''), 732 + (W - 732) / 2 + 6, barY + barH / 2 + 1, W - 732 - 56);
  }

  /* ================= TEMPLATE 3 · SIMPLE (clean, rounded photo, footer card) ================= */
  /* The ORIGINAL design (np-V13): label pill + date on the photo, script fitted in one block. Never reads Report-only options. */
  function drawSimple(g) {
    var A = S.acc, P = H > 1500 ? 90 : 0, M = 36, phX = M, phY = M + P, phW = W - 2 * M, phH = Math.round(H * .5),
      headY = phY + phH + 30, headH = Math.round(H * .14), footY = H - P - 100 - 10, ruleY = headY + headH + 6, scriptY = ruleY + 26, scriptH = footY - 16 - scriptY;
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fbfaf6'); bg.addColorStop(1, '#efece4'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    HIT.photo = [phX, phY, phW, phH];
    HIT.head = [M, headY, W - 2 * M, headH]; HIT.script = [M, scriptY, W - 2 * M, scriptH]; HIT.rep = [M, footY, W - 2 * M, 100];
    shadowOn(g, 26, 10); g.fillStyle = '#ccc'; rr(g, phX, phY, phW, phH, 30); g.fill(); shadowOff(g);
    if (photo) cover(g, photo, phX, phY, phW, phH, 30); else emptyPhoto(g, phX, phY, phW, phH, 30, false);
    var sh = g.createLinearGradient(0, phY + phH - 220, 0, phY + phH); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)');
    g.save(); rr(g, phX, phY, phW, phH, 30); g.clip(); g.fillStyle = sh; g.fillRect(phX, phY + phH - 220, phW, 220); g.restore();
    logo(g, phX + 22, phY + 22, 420, 130, true);
    qr(g, phX + phW - 22 - 150, phY + 22, 150, true);
    /* tag chip + date on photo */
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '900 31px ' + FONT;
    var tag = S.tag || '', tw = Math.max(90, g.measureText(tag).width) + 44, cy = phY + phH - 44;
    g.fillStyle = A; rr(g, phX + 24, cy - 28, tw, 56, 28); g.fill(); g.fillStyle = '#fff'; g.fillText(tag, phX + 24 + 22, cy + 2, tw - 36);
    g.textAlign = 'right'; g.font = '700 26px ' + FONT; g.fillStyle = '#fff'; shadowOn(g, 8, 2); g.fillText(S.date, phX + phW - 26, cy + 2, phW - tw - 90); shadowOff(g);
    /* headline */
    var f = fit(g, S.headline, '800', 62, 30, W - 2 * M - 40, headH, 1.15, 3), lh = f.size * 1.15;
    g.font = '800 ' + f.size + 'px ' + FONT; g.fillStyle = '#12121a'; g.textAlign = 'left';
    f.lines.forEach(function (l, i) { g.fillText(l, M + 14, headY + f.size * .58 + i * lh); });
    g.fillStyle = A; rr(g, M + 14, ruleY, 96, 8, 4); g.fill();
    /* script */
    var sf = fit(g, S.script, '600', 36, 19, W - 2 * M - 40, scriptH, 1.32, 0), sl = sf.size * 1.32;
    g.font = '600 ' + sf.size + 'px ' + FONT; g.fillStyle = '#2b2b33'; g.textAlign = 'left';
    sf.lines.forEach(function (l, i) { g.fillText(l, M + 14, scriptY + sf.size * .6 + i * sl); });
    /* footer card */
    shadowOn(g, 16, 4); g.fillStyle = '#fff'; rr(g, M, footY, W - 2 * M, 100, 26); g.fill(); shadowOff(g);
    g.fillStyle = A; rr(g, M, footY, 12, 100, 6); g.fill();
    g.textBaseline = 'middle';
    if (S.reporter) { g.textAlign = 'left'; g.fillStyle = '#777'; g.font = '700 20px ' + FONT; g.fillText('Reporter', M + 36, footY + 32); g.fillStyle = '#14141c'; g.font = '800 31px ' + FONT; g.fillText('✍ ' + S.reporter, M + 36, footY + 68, 400); }
    else { g.textAlign = 'left'; g.fillStyle = '#555'; g.font = '700 22px ' + FONT; g.fillText(S.contactLbl, M + 36, footY + 50, 520); }
    phone(g, W - M - 30, footY + 50, 34, '#14141c', true);
  }

  function draw() {
    FONT = (S.font && window.FontKit && FontKit.known(S.font)) ? FontKit.stack(S.font) : FONT0;
    if (S.font && window.FontKit && !draw._fl) { draw._fl = 1; FontKit.load(S.font).then(function () { draw._fl = 0; if (draw._ok !== S.font) { draw._ok = S.font; draw(); } }); }
    if (!cv) return;
    H = SIZES[S.fmt][2]; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    cv.style.aspectRatio = W + ' / ' + H;
    var g = cv.getContext('2d'); g.clearRect(0, 0, W, H); shadowOff(g); g.textBaseline = 'middle';
    HIT.logo = null; HIT.photo = null; HIT.head = null; HIT.script = null; HIT.rep = null;
    /* write page: the default template is the live preview — empty fields show the default text, typed text replaces it at once */
    var hs = S.headline, ss = S.script, ps = S.place, rs = S.reporter, pv = BLANK && MODE;
    if (pv) { if (!String(S.headline).trim()) S.headline = DM.headline; if (!String(S.script).trim()) S.script = DM.script; if (!String(S.place || '').trim()) S.place = DM.place; if (!String(S.reporter || '').trim()) S.reporter = DM.reporter; }
    patchCtx(g); S.headline = encodeMarks(S.headline); S.script = encodeMarks(S.script);   /* marks → per-word state letters (see patchCtx) */
    try { [drawClassic, drawReport, drawSimple][S.tpl](g); } finally { S.headline = hs; S.script = ss; if (pv) { S.place = ps; S.reporter = rs; } }
  }
  function redraw() { clearTimeout(timer); timer = setTimeout(draw, 30); }

  /* ---------- images ---------- */
  function readImg(file, max, png) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        var g = c.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
        g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c);
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Could not read that image')); }; im.src = u;
    });
  }
  function fromData(d, cb) { if (!d) { cb(null); return; } var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = d; }

  var qrLib = null;
  function qrFromUrl(txt) {
    return new Promise(function (res, rej) {
      function make() {
        try {
          var q = window.qrcode(0, 'M'); q.addData(txt); q.make();
          var n = q.getModuleCount(), px = 12, m = 2, c = document.createElement('canvas'); c.width = c.height = (n + m * 2) * px;
          var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
          for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * px, (r + m) * px, px, px);
          res(c.toDataURL('image/png'));
        } catch (e) { rej(e); }
      }
      if (window.qrcode) { make(); return; }
      if (!qrLib) qrLib = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = ok; s.onerror = function () { qrLib = null; no(new Error('QR needs internet once — or upload a QR image')); }; document.head.appendChild(s); });
      qrLib.then(make, rej);
    });
  }

  /* ---------- UI helpers ---------- */
  function card(title) { var c = h('div', 'sc'); if (title) c.appendChild(h('h2', '', title)); return c; }
  function lab(t, el) { var l = h('label', '', t); l.appendChild(el); return l; }
  function txt(key, ph) { var i = h('input'); i.type = 'text'; i.value = S[key] || ''; if (ph) i.placeholder = ph; if (fromBrand(key)) { i.readOnly = true; i.title = 'Set in App → Brand'; i.placeholder = 'Set in App → Brand'; } i.oninput = function () { S[key] = i.value; save(); redraw(); }; return i; }
  function fromBrand(key) {
    var k = { phone: 'phone', tagline: 'tagline', qrUrl: 'qr' }[key];
    return !!(k && !MODE && window.Brand && Brand.follow().card && Brand.pub()[k]);
  }
  function area(key, rows) { var t = h('textarea'); t.rows = rows || 3; t.value = S[key] || ''; t.oninput = function () { S[key] = t.value; save(); redraw(); }; return t; }
  function file(label, cls, cb) {
    var l = h('label', cls || 'alt', label), i = h('input'); i.type = 'file'; i.accept = 'image/*'; i.hidden = true; l.style.cursor = 'pointer';
    i.onchange = function () { var f = i.files[0]; i.value = ''; if (f) cb(f); }; l.appendChild(i); return l;
  }
  function btn(label, cls, fn) { var b = h('button', cls || 'alt', label); b.type = 'button'; b.onclick = fn; return b; }
  function slider(get, set, min, max, step) { var r = h('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = get(); r.oninput = function () { set(+r.value); save(); redraw(); }; r.sync = function () { r.value = get(); }; return r; }
  function seg(items, get, set) {
    var box = h('div', 'nc-seg');
    items.forEach(function (it, i) { var b = h('button'); b.type = 'button'; b.innerHTML = it; b.onclick = function () { set(i); mark(); }; box.appendChild(b); });
    function mark() { [].forEach.call(box.children, function (b, i) { b.setAttribute('aria-pressed', i === get() ? 'true' : 'false'); }); }
    mark(); return box;
  }
  function syncSliders() { Object.keys(UI).forEach(function (k) { if (UI[k] && UI[k].sync) UI[k].sync(); }); (UI.rows || []).forEach(function (r) { r.style.display = S.tpl === 0 ? 'none' : ''; }); }

  /* ---------- export / share ---------- */
  function toBlob(type) { return new Promise(function (r) { cv.toBlob(r, type, .93); }); }
  function fname(ext) { return 'news-card-' + SIZES[S.fmt][0].replace(':', 'x') + '-' + new Date().toISOString().slice(0, 10) + '.' + ext; }
  function capText() {
    if (S.caption && S.caption.trim()) return S.caption.trim();
    var t = plainT(S.headline).replace(/\s*\n\s*/g, ' ').trim();
    return (t ? t + '\n\n' : '') + (S.phone ? S.contactLbl + ' ' + S.phone : '');
  }
  function download(type, ext, quiet) {
    draw(); return toBlob(type).then(function (b) {
      if (!b) { toast('Could not create the image'); return null; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname(ext); document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); if (!quiet) toast('✔ Saved ' + ext.toUpperCase()); return b;
    });
  }
  function copyText(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }); } catch (e) {}
    var a = h('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return Promise.resolve(ok);
  }
  function nativeShare() {
    draw(); return toBlob('image/jpeg').then(function (b) {
      if (!b) { toast('Could not create the image'); return; }
      var f = new File([b], fname('jpg'), { type: 'image/jpeg' }), cap = capText();
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: cap.split('\n')[0], text: cap }).catch(function () {});
      else { download('image/jpeg', 'jpg', true); copyText(cap); toast('This browser cannot share pictures directly — saved the image and copied the caption'); }
    });
  }
  /* owner: write the corrected card back into the same Inbox post (picture + text), so the front page shows the new version */
  function saveBack() {
    if (!EDIT) return;
    if (!S.headline.trim()) { toast('Headline is required'); return; }
    var St = window.ArticleStore.forKind('card');
    /* this image goes on the public page: draw it with the brand logo, not another organisation's */
    if (S.altLogo) { var alt = S.altLogo; S.altLogo = ''; return fromData(S.logoData, function (im) { var keep = logoImg; logoImg = im; saveBack(); S.altLogo = alt; logoImg = keep; draw(); }); }
    var out = document.createElement('canvas'), k = 720 / W; out.width = 720; out.height = Math.round(cv.height * k); out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height);
    var q = .82, d = out.toDataURL('image/jpeg', q); while (d.length * .75 > 300000 && q > .4) { q -= .08; d = out.toDataURL('image/jpeg', q); }
    var ph = ''; if (photo && EDIT.ph) { var pc = document.createElement('canvas'), pk = Math.min(1, 900 / Math.max(photo.width, photo.height)); pc.width = Math.round(photo.width * pk); pc.height = Math.round(photo.height * pk); pc.getContext('2d').drawImage(photo, 0, 0, pc.width, pc.height); var pq = .8; ph = pc.toDataURL('image/jpeg', pq); while (ph.length * .75 > 300000 && pq > .4) { pq -= .08; ph = pc.toDataURL('image/jpeg', pq); } }
    toast('Saving…');
    St.listAll().then(function (l) {
      var a = (l || []).filter(function (x) { return x.id === EDIT.id; })[0]; if (!a) throw new Error('That post no longer exists');
      var f = { title: plainT(S.headline).replace(/\s*\n\s*/g, ' ').trim(), name: S.reporter || '-', summary: plainT(S.script).slice(0, 380), photo: d,
        body: JSON.stringify({ headline: S.headline, script: S.script, reporter: S.reporter, place: S.place || '', date: S.date || '', tpl: S.tpl, fmt: S.fmt }) };
      if (EDIT.ph) f.photos = ph;
      return St.update(a, f).then(function () { return a.status; });
    }).then(function (st) { toast('✔ Saved to the post' + (st === 'approved' ? ' — live on the front page' : '')); })
      .catch(function (e) { toast('⚠ ' + (e && e.message || 'Could not save')); });
  }
  function submitPub(b, msg) {
    if (!S.headline.trim() || S.headline.trim() === DM.headline) { msg.textContent = 'Write your own title first.'; return; }
    if (!S.script.trim() || S.script.trim() === DM.script) { msg.textContent = 'Write your own news script first.'; return; }
    b.disabled = true; msg.textContent = 'Sending…'; draw();
    var out = document.createElement('canvas'), k = 720 / W; out.width = 720; out.height = Math.round(cv.height * k); out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height);
    var q = .82, d = out.toDataURL('image/jpeg', q); while (d.length * .75 > 300000 && q > .4) { q -= .08; d = out.toDataURL('image/jpeg', q); }
    var ph = ''; if (photo) { var pc = document.createElement('canvas'), pk = Math.min(1, 900 / Math.max(photo.width, photo.height)); pc.width = Math.round(photo.width * pk); pc.height = Math.round(photo.height * pk); pc.getContext('2d').drawImage(photo, 0, 0, pc.width, pc.height); var pq = .8; ph = pc.toDataURL('image/jpeg', pq); while (ph.length * .75 > 200000 && pq > .4) { pq -= .1; ph = pc.toDataURL('image/jpeg', pq); } }
    var body = JSON.stringify({ headline: S.headline, script: S.script, reporter: S.reporter, place: S.place || '', date: S.date || '', tpl: S.tpl, fmt: S.fmt });
    window.ArticleStore.forKind('card').submit({ kind: 'card', title: plainT(S.headline).replace(/\s*\n\s*/g, ' ').trim(), name: S.reporter || '-', role: '-', summary: plainT(S.script).slice(0, 380), body: body, photo: d, photos: ph })
      .then(function () { msg.textContent = '✔ Sent! It will show after approval.'; b.textContent = '✔ Submitted'; try { localStorage.removeItem('tk_card_pub2'); localStorage.removeItem('tk_card_pub'); } catch (e) {} setTimeout(function () { if (PUBOPT.done) PUBOPT.done(); }, 1600); })
      .catch(function (e) { msg.textContent = '⚠ ' + (e && e.message || 'Could not send'); b.disabled = false; });
  }
  /* ---------- build ---------- */
  /* ---------- owner editor: top bar · 4-tool dock · full-screen preview ---------- */
  function tag(el, t) { el.dataset.t = t; return el; }
  function applyTool() {
    DOCKB.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === TOOL)); });
    SECS.forEach(function (x) { x.style.display = x.dataset.t === TOOL ? '' : 'none'; });
  }
  function topBar() {
    var t = h('div', 'nc-top'), bU = btn('↶ Undo', 'alt', undo), bR = btn('↷ Redo', 'alt', redo),
      bP = btn('👁 Preview', 'alt', openPreview);
    t.append(h('span', 'nc-brand', 'Express Media'), bU, bR, bP); TB = { undo: bU, redo: bR }; return t;
  }
  function dockBar() {
    var d = h('div', 'nc-dock'); DOCKB = [];
    TOOLS.forEach(function (t) {
      var b = h('button'); b.type = 'button'; b.dataset.k = t[0]; b.innerHTML = '<span class="ic">' + t[1] + '</span><span>' + t[2] + '</span>';
      b.onclick = function () {
        TOOL = (TOOL === t[0] && !document.documentElement.classList.contains('m-settings')) ? '' : t[0]; applyTool();
        var sec = TOOL ? SECS.filter(function (x) { return x.dataset.t === TOOL; })[0] : null;
        if (sec) { try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
      };
      DOCKB.push(b); d.appendChild(b);
    });
    return d;
  }
  /* full-screen preview: a picture of the card as it is right now; closing it leaves the editor untouched */
  function openPreview() {
    if (PVOV || !cv) return; draw();
    var ov = h('div', 'nc-pvov'), top = h('div', 'nc-pvtop'), body = h('div', 'nc-pvbody'), im = h('img');
    im.alt = 'News card'; im.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain;max-width:none;max-height:none;padding:8px 12px 16px;box-sizing:border-box';
    top.append(btn('← Back', 'alt', closePreview));
    body.appendChild(im); ov.append(top, body); document.body.appendChild(ov); PVOV = ov;
    cv.toBlob(function (b) { if (!b || PVOV !== ov) return; ov._u = URL.createObjectURL(b); im.src = ov._u; }, 'image/png');
  }
  function closePreview() { if (!PVOV) return; if (PVOV._u) URL.revokeObjectURL(PVOV._u); PVOV.remove(); PVOV = null; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePreview(); });

  function build(host) {
    host.innerHTML = ''; UI = {};
    if (BRANDHOST) BRANDHOST.innerHTML = '';
    var wrapEl = h('div', 'nc'), pv = h('div', 'nc-pv'), ed = h('div', 'nc-ed'), top = null, dock = null;
    cv = h('canvas'); cv.width = W; cv.height = SIZES[S.fmt][2]; pv.appendChild(cv);
    if (!MODE) { wrapEl.classList.add('owner'); top = topBar(); dock = dockBar(); }
    if (!MODE && document.documentElement.classList.contains('m-settings')) {
      var sb = h('nav', 'nc-setbar'), sbb = h('button', '', 'Settings');
      sbb.type = 'button'; sbb.setAttribute('aria-label', 'Settings'); sbb.title = 'Settings';
      sbb.onclick = function () { if (window.StudioFab) StudioFab.refresh(); if (window.StudioFab) StudioFab.cycle(document.getElementById('p-card')); };
      sb.appendChild(sbb);
      /* tapping the preview (without dragging) opens the settings half too */
      var dn = null;
      pv.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY }; });
      pv.addEventListener('pointerup', function (e) { if (dn && Math.abs(e.clientX - dn.x) + Math.abs(e.clientY - dn.y) < 8) { var pc = document.getElementById('p-card'); if (pc) pc.classList.add('sheet-open'); } dn = null; });
      wrapEl.append.apply(wrapEl, [pv, dock, ed, sb].filter(Boolean));   /* Undo · Redo · Preview go to the top of the Content tab (below) */
      if (window.PvZoom) PvZoom.attach(pv, cv);   /* two-finger zoom of the preview */
    } else {
      wrapEl.append.apply(wrapEl, [top, pv, dock, ed].filter(Boolean));
    }
    /* 1 · design */
    var ds = tag(card('Design'), 'style');
    ds.appendChild(h('p', 'note', 'Template'));
    ds.appendChild(seg(TPLS, function () { return S.tpl; }, function (i) { S.tpl = i; save(); syncSliders(); draw(); }));
    ds.appendChild(h('p', 'note', 'Size — one card for every app'));
    ds.appendChild(seg(SIZES.map(function (s) { return s[0] + '<small>' + s[1] + '</small>'; }), function () { return S.fmt; }, function (i) { S.fmt = i; save(); draw(); }));
    ds.appendChild(h('p', 'note', '4:5 works on Instagram, Facebook, WhatsApp, X and YouTube posts. 1:1 is the safest square. 9:16 is for Stories, Reels covers and Status.'));

    /* 2 · news */
    var imgC = tag(card('படம் · Photo'), 'content'), txtC = tag(card('உரை · Title & caption'), 'content');
    var zr = slider(function () { return S.z; }, function (v) { S.z = v; }, 1, 4, 0.01), pxr = slider(function () { return S.px; }, function (v) { S.px = v; }, -540, 540, 2), pyr = slider(function () { return S.py; }, function (v) { S.py = v; }, -700, 700, 2);
    UI.pz = zr; UI.px = pxr; UI.py = pyr;
    function resetPhoto() { S.z = 1; S.px = 0; S.py = 0; syncSliders(); save(); draw(); }
    var rmB = btn('🗑 Remove extra', 'warn', function () { photo2 = photo3 = null; draw(); }), plRow = h('div', 'ncx'), p2b = file('📷 Photo 2', 'btn st-btn', function (f) { readImg(f, 2000).then(function (c) { photo2 = c; draw(); }, function (e) { toast(e.message); }); }),
      p3b = file('📷 Photo 3', 'btn st-btn', function (f) { readImg(f, 2000).then(function (c) { photo3 = c; draw(); }, function (e) { toast(e.message); }); });
    function plSync() { var L = S.pl | 0; p2b.style.display = L ? '' : 'none'; p3b.style.display = L === 1 ? '' : 'none'; rmB.style.display = L ? '' : 'none'; }
    var plBtns = h('div', 'st-row'); plBtns.append(p2b, p3b, rmB);
    plRow.append(h('p', 'note', 'Photo layout (Report template only)'), seg(['▭ Single', '▭▯ Big + 2 small', '▯▯ Two side by side'], function () { return S.pl | 0; }, function (i) { S.pl = i; save(); plSync(); draw(); }), plBtns); plSync();
    if (MODE === 'pub') plRow.style.display = 'none';
    var phRow = h('div', 'st-row');
    phRow.append(file('📷 Choose photo', 'btn st-btn primary', function (f) {
      readImg(f, 2000).then(function (c) { photo = c; resetPhoto(); }, function (e) { toast(e.message); });
    }), btn('🗑 Remove', 'warn', function () { photo = null; draw(); }), btn('↺ Reset', 'alt', resetPhoto));
    var det = h('details', 'st-sec'); det.appendChild(h('summary', '', '🔍 Zoom & move photo (only if needed)'));
    var di = h('div', 'st-native'); di.append(lab('Zoom', zr), lab('← →', pxr), lab('↑ ↓', pyr)); det.appendChild(di);
    TAPF = { head: null, script: null, rep: null, photo: phRow };
    var ppRow = h('div', 'st-row'); ppRow.append(file('🪪 Passport photo in script (optional)', 'btn st-btn', function (f) {
      readImg(f, 600).then(function (c) { ppImg = c; S.ppOn = true; draw(); }, function (e) { toast(e.message); });
    }), btn('🗑 Remove photo', 'warn', function () { ppImg = null; draw(); }));
    /* Report-only options: sub-titles, script columns, justify, photo layout, passport photo. Classic and Simple never read them.
       Simple keeps its own Label (the pill on the photo). */
    var subRow = h('div', 'ncx'), colRow = h('div', 'ncx'), tagRow = h('div', 'ncx');   /* tagRow is a wrapper: Settings CSS forces every bare <label> row to display:grid !important, so a label itself can never be hidden */
    tagRow.appendChild(lab('Label — “BREAKING NEWS”, “JUST IN”, “செய்தி”… (Simple)', txt('tag', 'BREAKING NEWS')));
    subRow.append(lab('Sub-title — under the title (optional)', txt('sub', 'e.g. a short second line')), lab('Photo sub-title — under the photo (optional)', txt('cap', 'e.g. கீழே உள்ள படம்: …')));
    colRow.append(h('p', 'note', 'Script columns'), seg(['1 column', '2 columns', '3 columns'], function () { return Math.max(1, Math.min(3, S.cols | 0 || 3)) - 1; }, function (i) { S.cols = i + 1; save(); draw(); }));
    var jt = h('label', 'toggle'); jt.appendChild(h('span', '', 'Justify script — newspaper style (on in Report)')); var jk = h('input'); jk.type = 'checkbox'; jk.checked = S.just !== false; jk.onchange = function () { S.just = jk.checked; save(); draw(); }; UI.jk = { sync: function () { jk.checked = S.just !== false; } }; jt.appendChild(jk); colRow.appendChild(jt);
    UI.ncx = { sync: function () {
      var rp = S.tpl === 1;   /* Report */
      subRow.style.display = rp ? '' : 'none'; colRow.style.display = rp ? '' : 'none'; ppRow.style.display = rp ? '' : 'none';
      plRow.style.display = (rp && MODE !== 'pub') ? '' : 'none'; tagRow.style.display = S.tpl === 2 ? '' : 'none';
    } };
    var dpB = h('div', 'ncdp'), dpT = h('span', '', ''), dpI = h('input'); dpI.type = 'date'; dpI.setAttribute('aria-label', 'Pick date');
    function dpShow() { dpT.textContent = '📅 ' + (S.date || 'Date'); }
    dpI.onclick = function () { try { dpI.showPicker && dpI.showPicker(); } catch (e) {} };
    dpI.onchange = function () { var p = dpI.value.split('-'); if (p.length === 3) { S.date = (+p[2]) + '/ ' + MONTHS[+p[1] - 1] + '/ ' + p[0]; save(); dpShow(); redraw(); } };
    dpB.append(dpT, dpI); dpShow(); UI.dp = { sync: dpShow };
    var plI = txt('place', 'Place'), dateRow = h('div', 'ncdpr'); dateRow.append(dpB, plI);
    var hA = area('headline', 2), sA = area('script', 5);
    var repI = txt('reporter', 'நரேஷ்');
    TAPF.head = hA; TAPF.script = sA; TAPF.rep = repI;
    imgC.append(phRow, h('p', 'note', 'Drag the photo on the card to move it. Pinch (or mouse wheel) to zoom.'), plRow, ppRow);
    txtC.append(h('p', 'note', 'Tap the headline, script, reporter or photo on the card to edit it.'),
      lab('Headline (up to 2–3 lines — Enter = new line)', hA), lab('Script', sA), subRow, colRow, tagRow,
      lab('Reporter name', repI), dateRow,
      btn('🆕 New news (clear headline, script, photo, reporter)', 'alt', function () {
        S.headline = ''; S.script = ''; S.reporter = ''; S.place = ''; S.date = todayTa(); S.caption = ''; S.z = 1; S.px = 0; S.py = 0; photo = photo2 = photo3 = null; EDIT = null; save(); build(host); draw();
      })
    );
    if (window.RichBox) { RichBox.attach(hA, { mode: 'marks' }); RichBox.attach(sA, { mode: 'marks' }); }   /* B · I · U · red — drawn on the card */

    /* 3 · logo position */
    var lp = tag(card('Logo (admin only — changes the public card)'), 'style');
    var ls = slider(function () { return S.tpl === 0 ? lhVal() / 100 : LG().s; }, function (v) { if (S.tpl === 0) S.lh = Math.round(v * 100); else LG().s = v; }, 0.3, 3.8, 0.01),
      lx = slider(function () { return LG().x; }, function (v) { LG().x = v; }, -560, 560, 2),
      ly = slider(function () { return LG().y; }, function (v) { LG().y = v; }, -700, 700, 2);
    UI.ls = ls; UI.lx = lx; UI.ly = ly;
    var lxr = lab('← Left · Right →', lx), lyr = lab('↑ Up · Down ↓', ly); UI.rows = [lxr, lyr];
    lp.append(h('p', 'note', 'Classic: drag the logo DOWN on the card (or use Size) to make it bigger — everything below shrinks to make room. The logo stays centred. Other templates: drag it anywhere, pinch to resize.'),
      lab('Size', ls), lxr, lyr,
      btn('↺ Reset logo', 'alt', function () { S.lh = DEF.lh; S.lg[S.tpl] = { x: 0, y: 0, s: 1 }; syncSliders(); save(); draw(); }));

    /* 4 · share */
    var sh = tag(card('Download'), 'export');
    var ar = h('div', 'nc-act');
    if (EDIT) ar.append(btn('💾 Save to this post', 'st-btn primary', saveBack));
    ar.append(btn('⬇ Download JPG', 'st-btn primary', function () { download('image/jpeg', 'jpg'); }));
    var cp = area('caption', 3); cp.placeholder = 'Caption for posts (empty = headline + contact)';
    sh.append(ar, lab('Caption', cp));

    /* 5 · brand (set once) */
    var br = h('details', 'st-sec'); br.appendChild(h('summary', '', 'Logo image · QR · contact · colour (set once)'));
    var bi = h('div', 'st-native');

    var lg = card('Other logo (only on your cards)');
    var lgPrev = h('div', 'nc-tag'), lgImg = h('img'); lgImg.style.display = S.altLogo ? '' : 'none'; if (S.altLogo) lgImg.src = S.altLogo; lgPrev.appendChild(lgImg);
    function useLogo(d) { S.altLogo = d; lgImg.style.display = d ? '' : 'none'; if (d) lgImg.src = d; else logoImg = null; save(); draw(); fromData(logoSrc(), function (im) { logoImg = im; draw(); }); }
    lgPrev.append(file('⬆ Upload logo', 'alt', function (f) {
      readImg(f, 900, true).then(function (c) { useLogo(c.toDataURL('image/png')); }, function (e) { toast(e.message); });
    }), btn('✖ Use brand logo', 'alt', function () { useLogo(''); }));
    var lt = h('label', 'toggle'); lt.appendChild(h('span', '', 'Second logo line uses the card colour'));
    var lc = h('input'); lc.type = 'checkbox'; lc.checked = !!S.useAccLogo; lc.onchange = function () { S.useAccLogo = lc.checked; save(); draw(); }; lt.appendChild(lc);
    lg.append(lgPrev, h('p', 'note', 'For another organisation’s card. It stays on this device; visitors always see your brand logo (App → Brand).'), lab('Logo line 1', txt('logo1')), lab('Logo line 2', txt('logo2')), lt);

    var qc = card('QR code');
    var qt = h('label', 'toggle'); qt.appendChild(h('span', '', 'Show QR on the card')); var qk = h('input'); qk.type = 'checkbox'; qk.checked = !!S.showQr; qk.onchange = function () { S.showQr = qk.checked; save(); draw(); }; qt.appendChild(qk);
    var qPrev = h('div', 'nc-tag'), qImgEl = h('img'); qImgEl.style.display = qrImg ? '' : 'none'; if (S.qrData) qImgEl.src = S.qrData; qPrev.appendChild(qImgEl);
    var qUrl = txt('qrUrl', 'https://youtube.com/@yourchannel');
    function setQr(d) { S.qrData = d; fromData(d, function (im) { qrImg = im; qImgEl.src = d || ''; qImgEl.style.display = d ? '' : 'none'; save(); draw(); }); }
    qPrev.append(file('⬆ Upload QR', 'alt', function (f) { readImg(f, 700).then(function (c) { setQr(c.toDataURL('image/png')); }, function (e) { toast(e.message); }); }), btn('✖ Remove', 'alt', function () { setQr(''); }));
    var qGen = btn('⚡ Make QR from the link above', 'alt', function () {
      if (!S.qrUrl.trim()) { toast('Type the link first'); return; }
      qrFromUrl(S.qrUrl.trim()).then(setQr, function (e) { toast(e.message || 'QR failed'); });
    });
    qc.append(qt, lab('Link to put in the QR (website, YouTube channel, WhatsApp…)', qUrl), qGen, qPrev);

    var ct = card('Text & colour'), th = h('div', 'nc-th');
    function themeBtns() {
      th.innerHTML = '';
      ACC.forEach(function (a) { var b = h('button'); b.type = 'button'; b.title = a[0]; b.setAttribute('aria-pressed', String(S.acc.toLowerCase() === a[1])); b.style.setProperty('background', a[1], 'important'); if (S.acc.toLowerCase() === a[1]) b.className = 'on'; b.onclick = function () { S.acc = a[1]; save(); themeBtns(); draw(); }; th.appendChild(b); });
      var ci = h('input'); ci.type = 'color'; ci.dataset.sk = '1'; ci.value = S.acc; ci.title = 'My colour'; ci.oninput = function () { S.acc = ci.value; save(); draw(); }; ci.onchange = themeBtns; th.appendChild(ci);
    }
    themeBtns();
    var fSel = h('select'); (window.FontKit ? FontKit.LIST : [{ n: 'Noto Sans Tamil' }]).forEach(function (f) { var o = h('option'); o.value = f.n; o.textContent = f.n.replace(/ Tamil$/, ''); fSel.appendChild(o); });
    fSel.value = S.font || 'Noto Sans Tamil'; fSel.onchange = function () { S.font = fSel.value; draw._ok = null; save(); draw(); };
    ct.append(lab('Font', fSel), lab('Tagline (Classic)', txt('tagline')), lab('Contact line', txt('contactLbl')), lab('Phone / WhatsApp number', txt('phone')));
    var colC = tag(card('நிறம் · Theme colour'), 'style'); colC.append(h('p', 'note', 'Card colour — tap one, or pick your own'), th);
    bi.append(lg, qc, ct); br.appendChild(bi);

    if (MODE) {
      /* visitor editor: exactly five fields — title, photo, script, place & date (over the photo), reporter — then Submit. Classic · 4:5 only. */
      var pc = card('Your news'), dI = txt('date', 'தேதி — e.g. 16/ நவம்பர்/ 2026'), dRow = h('div', 'st-row'),
        sbt = btn('📨 Final submit', 'st-btn primary', function () { submitPub(sbt, smsg); }), smsg = h('p', 'note', 'The owner checks it before it appears in News Card.');
      dRow.append(dI, btn('📅 Today', 'alt', function () { S.date = todayTa(); dI.value = S.date; save(); redraw(); }));
      var wm = h('details', 'st-sec'); wm.appendChild(h('summary', '', '⚙ Watermark colour'));
      wm.appendChild(seg(['⚪ White', '⚫ Black'], function () { return S.wmc | 0; }, function (i) { S.wmc = i; save(); draw(); }));
      /* Title and Script are always open; photo, place, date and reporter are buttons that open one small panel */
      var pnl = h('div', 'nc-pnl'), bts = h('div', 'nc-bts'), cur = '', P = {};
      P.photo = [h('div', ''), '📷 Photo']; P.photo[0].append(phRow, h('p', 'note', 'Drag the photo on the card to move it; pinch to zoom.'));
      P.place = [h('div', ''), '📍 Place']; P.place[0].append(txt('place', 'கிருஷ்ணகிரி'));
      P.date = [h('div', ''), '📅 Date']; P.date[0].append(dRow);
      P.rep = [h('div', ''), '✍ Reporter']; P.rep[0].append(txt('reporter', 'நரேஷ்'));
      function filled(k) { return k === 'photo' ? !!photo : k === 'place' ? !!(S.place || '').trim() : k === 'date' ? !!(S.date || '').trim() : !!(S.reporter || '').trim(); }
      function mkb() { Object.keys(P).forEach(function (k) { var b = P[k].btn; b.setAttribute('aria-pressed', cur === k ? 'true' : 'false'); b.className = 'nc-bt' + (filled(k) ? ' ok' : ''); b.textContent = (filled(k) ? '✔ ' : '') + P[k][1]; }); }
      Object.keys(P).forEach(function (k) {
        var b = h('button', 'nc-bt'); b.type = 'button'; P[k].btn = b;
        b.onclick = function () { cur = cur === k ? '' : k; pnl.innerHTML = ''; if (cur) pnl.appendChild(P[cur][0]); mkb(); };
        bts.appendChild(b);
      });
      mkb(); setInterval(function () { if (!document.hidden && innerWidth > 0 && root && root.isConnected) mkb(); }, 1200);
      pc.append(
        lab('1 · Title (Enter = new line)', area('headline', 2)),
        lab('2 · Script', area('script', 5)),
        bts, pnl, wm, sbt, smsg);
      var tap = h('button', 'nc-tap', '👆 Tap the card to write your news'); tap.type = 'button'; tap.onclick = function () { wrapEl.classList.add('ed'); try { wrapEl.scrollIntoView(); } catch (e) {} };
      pv.appendChild(tap); pv.onclick = function () { if (!wrapEl.classList.contains('ed')) tap.onclick(); }; wrapEl.classList.add('pubw', 'ed'); if (BLANK) wrapEl.classList.add('blank');
      ed.append(pc);
    } else {
      var dmc = card('Public page — default card text'); dmc.classList.add('nc-dmset');
      dmc.appendChild(h('p', 'note', 'This is the sample card visitors see on the public News Card page. What a visitor types never replaces it — after every submit it shows this text again.'));
      var dmF = {}; [['headline', 'Title (Enter = new line)', 2], ['script', 'Script', 4], ['place', 'Place', 1], ['reporter', 'Reporter', 1]].forEach(function (f) {
        var el = f[2] > 1 ? h('textarea') : h('input'); if (f[2] > 1) el.rows = f[2]; dmF[f[0]] = el; dmc.appendChild(lab(f[1], el));
      });
      UI.dm = function () { Object.keys(dmF).forEach(function (k) { dmF[k].value = DM[k] || ''; }); }; UI.dm();
      var dmM = h('p', 'note', '');
      dmc.append(h('div', 'st-row').appendChild(btn('💾 Save default text', 'btn st-btn primary', function () {
        var v = {}; Object.keys(dmF).forEach(function (k) { v[k] = dmF[k].value.trim(); });
        if (!v.headline || !v.script) { dmM.textContent = 'Title and script cannot be empty.'; return; }
        if (!window.CLOUD || !CLOUD.enabled) { dmM.textContent = 'Cloud is not connected.'; return; }
        CLOUD.kvSet('carddemo', v).then(function () { Object.keys(v).forEach(function (k) { DM[k] = v[k]; }); dmM.textContent = '✔ Saved — the public page shows it now.'; toast('✔ Default text saved'); }, function () { dmM.textContent = '⚠ Could not save — sign in as owner and try again.'; });
      })).parentNode, btn('↺ Original text', 'alt', function () { DM.headline = DEMO_H; DM.script = DEMO_S; DM.place = ''; DM.reporter = ''; UI.dm(); dmM.textContent = 'Original restored here — press Save to publish it.'; }), dmM);
      tag(dmc, 'export');
      var kids = [imgC, txtC, sh, colC, ds, lp];
      if (BRANDHOST) BRANDHOST.appendChild(br); else { tag(br, 'export'); kids.push(br); }
      kids.push(dmc); ed.append.apply(ed, kids);
    }
    if (top && !MODE && document.documentElement.classList.contains('m-settings')) { tag(top, 'content'); ed.insertBefore(top, ed.firstChild); if (!TOOL) TOOL = 'content'; }   /* Settings: Content opens first */
    SECS = [].slice.call(ed.children).filter(function (x) { return x.dataset && x.dataset.t; });
    applyTool(); syncHist();
    host.appendChild(wrapEl);
    bindGestures(); syncSliders();
  }

  /* ---------- finger gestures: logo (drag + pinch) · photo (drag + pinch) ---------- */
  function bindGestures() {
    var pts = {}, mode = null, last = null, d0 = 0, base = 1, tap = null;
    function toCard(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function inR(p, r) { return r && p[0] >= r[0] && p[0] <= r[0] + r[2] && p[1] >= r[1] && p[1] <= r[1] + r[3]; }
    function pick(e) { var p = toCard(e); return (MODE !== 'pub' && inR(p, HIT.logo)) ? 'logo' : (photo && inR(p, HIT.photo) ? 'photo' : null); }
    function textPick(e) { var p = toCard(e); return inR(p, HIT.head) ? 'head' : inR(p, HIT.script) ? 'script' : inR(p, HIT.rep) ? 'rep' : null; }
    /* a tap (no drag) on the card jumps to the matching control below and focuses it */
    function tapEdit(r) {
      var f = TAPF; if (!f || r === 'logo') return;
      var el = r === 'head' ? f.head : r === 'script' ? f.script : r === 'rep' ? f.rep : f.photo;
      if (!el) return;
      if (!MODE) { TOOL = 'content'; applyTool(); }
      if (r === 'photo') el.open = true;
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {}
      if (r !== 'photo' && el.focus) { try { el.focus({ preventScroll: true }); } catch (x) {} }
      el.style.outline = '3px solid ' + (S.acc || '#d71920'); el.style.outlineOffset = '3px';
      setTimeout(function () { el.style.outline = ''; el.style.outlineOffset = ''; }, 1400);
      toast(r === 'photo' ? '🔍 Zoom & move the photo below' : r === 'rep' ? '✍ Type the reporter name below' : r === 'head' ? '✏ Edit the headline below' : '✏ Edit the script below');
    }
    var CL = function () { return mode === 'logo' && S.tpl === 0; };   /* classic: logo height, not position */
    function zRange() { return CL() ? [1.1, lhMax() / 100] : mode === 'logo' ? [0.3, 3] : [1, 4]; }
    function getZ() { return CL() ? lhVal() / 100 : mode === 'logo' ? LG().s : S.z; }
    function setZ(v) { var r = zRange(); v = Math.max(r[0], Math.min(r[1], v)); if (CL()) S.lh = Math.round(v * 100); else if (mode === 'logo') LG().s = v; else S.z = v; }
    function dist() { var k = Object.keys(pts); return Math.hypot(pts[k[0]][0] - pts[k[1]][0], pts[k[0]][1] - pts[k[1]][1]); }
    cv.addEventListener('pointerdown', function (e) {
      var n = Object.keys(pts).length;
      if (n === 0) { mode = pick(e); tap = { x: e.clientX, y: e.clientY, moved: false, r: mode || textPick(e) }; if (!mode) return; }
      else if (!mode) return;
      pts[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      last = [e.clientX, e.clientY];
      if (Object.keys(pts).length === 2) { d0 = dist(); base = getZ(); }
      cv.style.cursor = 'grabbing'; e.preventDefault();
    });
    cv.addEventListener('pointermove', function (e) {
      if (tap && (Object.keys(pts).length > 1 || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8)) tap.moved = true;
      if (!pts[e.pointerId]) {
        if (!Object.keys(pts).length) { var m = pick(e); cv.style.cursor = m ? 'grab' : 'default'; }
        return;
      }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (Object.keys(pts).length >= 2) { if (d0 > 5) { setZ(base * dist() / d0); draw(); } }
      else if (last) {
        var s = W / cv.getBoundingClientRect().width, dx = (e.clientX - last[0]) * s, dy = (e.clientY - last[1]) * s; last = [e.clientX, e.clientY];
        if (CL()) { S.lh = Math.max(110, Math.min(lhMax(), lhVal() + dy)); } else if (mode === 'logo') { LG().x += dx; LG().y += dy; } else { S.px += dx; S.py += dy; }
        draw();
      }
    });
    function up(e) {
      delete pts[e.pointerId]; var k = Object.keys(pts);
      var tp = tap; if (!k.length) tap = null;
      if (tp && e.type === 'pointerup' && !tp.moved && !k.length && tp.r) tapEdit(tp.r);
      last = k.length === 1 ? pts[k[0]].slice() : null; if (k.length === 1) { d0 = 0; }
      if (!k.length) { mode = null; cv.style.cursor = ''; syncSliders(); save(); }
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      var m = pick(e); if (!m) return; e.preventDefault(); var keep = mode; mode = m;
      setZ(getZ() * (e.deltaY < 0 ? 1.06 : 0.94)); mode = keep; draw(); syncSliders(); save();
    }, { passive: false });
  }

  /* opts.pub: visitor editor (own storage, brand from the owner, only Submit). Without opts: owner editor. */
  function mount(host, opts) {
    BLANK = !!(opts && opts.blank); MODE = opts && opts.pub ? 'pub' : ''; KEY = MODE ? 'tk_card_pub2' : 'tk_card'; PUBOPT = opts || {};
    BRANDHOST = (opts && opts.brandHost) || null;
    css(); photo = photo2 = photo3 = ppImg = null; load(); root = host; if (MODE) { S.tpl = 0; S.fmt = 0; S.date = ''; }
    HIST = []; REDO = []; lastSnap = JSON.stringify(S); lastPush = 0;   /* undo starts from the state the editor opened with */
    brandDone = !(MODE && window.CLOUD && CLOUD.enabled); demoDone = !(window.CLOUD && CLOUD.enabled);
    if (window.CLOUD && CLOUD.enabled) CLOUD.kvGet('carddemo').then(function (r) {
      demoDone = true; var v = r && r.value; if (!v) return;
      ['headline', 'script', 'place', 'reporter'].forEach(function (k) { if (typeof v[k] === 'string') DM[k] = v[k]; });
      if (!DM.headline.trim()) DM.headline = DEMO_H; if (!DM.script.trim()) DM.script = DEMO_S;
      if (MODE && !BLANK) { S.headline = DM.headline; S.script = DM.script; S.place = DM.place; S.reporter = DM.reporter; draw(); }
      if (UI.dm) UI.dm();
    }).catch(function () { demoDone = true; });
    if (MODE && window.CLOUD && CLOUD.enabled) CLOUD.kvGet('cardbrand').then(function (r) {
      var v = r && r.value || {}; BRAND.forEach(function (k) { if (v[k] != null) S[k] = v[k]; });
      /* public card: only the channel's own logo (App → Brand, else the built-in one) — never a logo uploaded in the owner's editor */
      return CLOUD.kvGet('brand').catch(function () { return null; }).then(function (b) {
        S.logoData = b && b.value && b.value.logo || ''; brandDone = true;
        logoImg = null; fromData(S.logoData, function (im) { logoImg = im; draw(); }); fromData(S.qrData, function (im) { qrImg = im; draw(); }); draw();
      });
    }).catch(function () { brandDone = true; });
    fromData(logoSrc(), function (im) { logoImg = im; draw(); });
    fromData(S.qrData, function (im) { qrImg = im; draw(); });
    loadDef(); build(host); fonts(); draw();
    if (opts && opts.ready) {   /* wait for logo, font and owner's brand, then hand back */
      var t0 = Date.now(), iv = setInterval(function () {
        if ((defLogo && fontsOK && brandDone && demoDone) || Date.now() - t0 > 4500) { clearInterval(iv); try { draw(); } catch (e) {} opts.ready(cv); }
      }, 120);
    }
    if (!MODE) importSub();
  }
  var PUBOPT = {}, brandDone = false, demoDone = true, EDIT = null;
  /* owner: open a visitor's submission in this editor to correct, then Download / Share */
  function importSub() {
    var raw = null; try { raw = localStorage.getItem('nc_import'); } catch (e) {} if (!raw) return;
    try { localStorage.removeItem('nc_import'); } catch (e) {}
    var o; try { o = JSON.parse(raw); } catch (e) { return; }
    EDIT = o.__id ? { id: o.__id, ph: !!o.__ph } : null;
    S.headline = String(o.headline || ''); S.script = String(o.script || ''); S.reporter = String(o.reporter || ''); S.place = String(o.place || ''); S.tpl = Math.max(0, Math.min(2, o.tpl | 0)); S.fmt = Math.max(0, Math.min(2, o.fmt | 0)); S.z = 1; S.px = 0; S.py = 0; S.date = o.date || todayTa(); save();
    fromData(o.photo, function (im) { photo = im; build(root); draw(); toast(EDIT ? '✔ Card loaded — correct it, then tap “Save to this post”' : '✔ Visitor card loaded — correct it, then Download / Share'); });
  }
  window.NewsCard = { mount: mount, draw: draw };
})();
