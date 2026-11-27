/* Express Media 24x7 — News Card (public): gallery of approved cards (view-only, screenshot-discouraging guard)
   + floating "செய்தி எழுது" button → card editor in visitor mode (only Submit).
   Honest limit: a web page cannot truly block OS screenshots / screen recording; this only makes casual saving harder. */
(function () {
  'use strict';
  var root, host, S, all = [], guardOn = false;
  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('ncpCss')) return; var s = document.createElement('style'); s.id = 'ncpCss';
    s.textContent = '#sec.ncp{padding:0;background:var(--bg,#fffdf0);color:var(--fg,#101010)}.ncp-w{padding:14px 14px 120px}.ncp-w h1{margin:0 0 4px;font:800 21px/1.2 inherit;color:var(--accent,#d71920);border:0;padding:0;text-align:left;text-shadow:none}.ncp-n{margin:0 0 12px;color:var(--muted,#666);font-size:13px}' +
      '.ncp-hero{display:grid;justify-items:center;gap:12px;margin:0 0 18px}.ncp-demo{border:0;padding:0;width:min(100%,520px);border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 8px 26px rgba(0,0,0,.28);cursor:pointer}.ncp-demo .ncp-img{aspect-ratio:4/5;min-height:200px}.ncp-add{width:min(100%,520px);height:54px;border-radius:99px;border:0;background:var(--accent,#d71920);color:var(--on,#fff);font:800 18px inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}.ncp-hint{margin:0;color:var(--muted,#666);font-size:13px;text-align:center}.ncp-h2{margin:6px 0 10px;font:800 17px inherit;color:var(--accent,#d71920);border:0;padding:0;text-align:left}' +
      '.ncp-g{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.ncp-c{border:0;padding:0;border-radius:12px;overflow:hidden;background:var(--panel,#fff);box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;color:inherit;text-align:left}.ncp-c b{display:block;padding:8px 10px;font-size:13px;line-height:1.3}' +
      '.ncp-e{text-align:center;padding:40px 16px;color:var(--muted,#666);line-height:1.7}.ncp-fab{position:sticky;bottom:14px;margin:0 14px 0 auto;width:max-content;z-index:30;display:flex;gap:8px;align-items:center;height:50px;padding:0 22px;border-radius:99px;border:0;background:var(--accent,#d71920);color:var(--on,#fff);font:800 15px inherit;font-family:inherit;box-shadow:0 8px 22px rgba(0,0,0,.35);cursor:pointer}' +
      '.ncp-ov{position:absolute;inset:0;z-index:30;overflow:auto;background:var(--bg,#fffdf0);color:var(--fg,#101010)}.ncp-bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;padding:8px 10px;background:var(--panel,#fff);border-bottom:2px solid var(--accent,#d71920)}.ncp-bar button{height:38px;min-width:38px;padding:0 12px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--field,#fff);color:var(--fg,#101010);font:800 15px inherit;cursor:pointer}.ncp-bar .sp{flex:1}.ncp-t{text-align:center;font-weight:800;padding:0 14px 20px}' +
      '.ncp-ov .sc{background:var(--panel,#fff);border:1px solid var(--line,#ddd);border-radius:12px;padding:12px;margin:10px 0;display:grid;gap:8px}.ncp-ov .sc h2{margin:0;font:800 17px inherit;color:var(--accent,#d71920);border:0;padding:0;text-align:left}.ncp-ov .note{margin:0;font-size:12.5px;color:var(--muted,#666)}' +
      '.ncp-ov button{font:700 14px inherit;font-family:inherit;min-height:40px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--field,#fff);color:var(--fg,#101010);padding:0 12px;cursor:pointer}.ncp-ov button.primary{background:var(--accent,#d71920);color:var(--on,#fff);border-color:transparent}.ncp-ov input,.ncp-ov textarea,.ncp-ov select{width:100%;box-sizing:border-box;font:inherit;padding:9px;border-radius:8px;border:1px solid var(--line,#ccc);background:var(--field,#fff);color:var(--fg,#101010)}.ncp-ov canvas{max-width:100%;height:auto;border-radius:10px}.ncp-ov .nc-pv{display:grid;place-items:center}' +
      /* guard */
      '.ncp-guard,.ncp-guard *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ncp-img{position:relative;width:100%;background-size:cover;background-position:center;background-repeat:no-repeat;pointer-events:none}.ncp-c .ncp-img{aspect-ratio:4/5}.ncp-big{width:min(100%,540px);margin:12px auto;border-radius:12px;overflow:hidden;position:relative}.ncp-big .ncp-img{aspect-ratio:4/5;background-size:contain;background-color:#000}' +
      '.ncp-wm{position:absolute;inset:0;pointer-events:none;opacity:.22;background:repeating-linear-gradient(-30deg,transparent 0 70px,transparent 70px 72px);display:flex;flex-wrap:wrap;overflow:hidden;align-content:space-around;justify-content:space-around}.ncp-wm i{font:800 12px/1 sans-serif;font-style:normal;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;padding:18px 10px;transform:rotate(-30deg);white-space:nowrap}' +
      '.ncp-hide .ncp-img,.ncp-hide .ncp-wm{visibility:hidden}.ncp-hide .ncp-w::before{content:"Content hidden while the app is not in view";display:block;text-align:center;padding:30px;font-weight:800}' +
      '@media print{.ncp-img,.ncp-big,.ncp-g{display:none!important}.ncp-w::before{content:"Printing is disabled for News Cards.";display:block;padding:30px}}';
    document.head.appendChild(s);
  }
  function watermark(n) { var d = h('div', 'ncp-wm'); for (var i = 0; i < (n || 12); i++) d.appendChild(h('i', '', 'EXPRESS MEDIA 24x7')); return d; }
  function pic(src, cls, a) { var d = h('div', 'ncp-img'); if (a && /^lazy:/.test(src)) { var im = new Image(); im.onload = function () { d.style.backgroundImage = 'url("' + im.src + '")'; }; S.img(im, a); } else d.style.backgroundImage = 'url("' + src + '")'; return d; }
  function onGuard(e) { if (root && root.contains(e.target)) e.preventDefault(); }
  function onVis() { var hid = document.hidden; if (root) root.classList.toggle('ncp-hide', hid); }
  function onBlur() { if (root) root.classList.add('ncp-hide'); }
  function onFocus() { if (root && !document.hidden) root.classList.remove('ncp-hide'); }
  function onKey(e) {
    if (!root) return;
    var k = e.key || '';
    if (k === 'PrintScreen' || (e.ctrlKey && /^(p|s)$/i.test(k)) || (e.metaKey && e.shiftKey && /^[345]$/.test(k))) {
      try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) {}
      root.classList.add('ncp-hide'); setTimeout(function () { onFocus(); }, 1200); if (e.ctrlKey || e.metaKey) e.preventDefault();
    }
  }
  var wm = document.createElement('div'), wmT = 0;
  wm.setAttribute('aria-hidden', 'true');
  wm.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;background-repeat:repeat;opacity:1';
  function tile() {
    try {
      var c = document.createElement('canvas'), W = 420, H = 260; c.width = W; c.height = H; var g = c.getContext('2d');
      var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
      var tm = p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
      g.translate(W / 2, H / 2); g.rotate(-Math.PI / 7); g.textAlign = 'center'; g.textBaseline = 'middle';
      var L = [['EXPRESS MEDIA 24x7', '800 22px sans-serif'], ['Screenshot copy · verify at expressmedia.vercel.app', '700 12px sans-serif'], [tm, '700 12px sans-serif']];
      L.forEach(function (l, i) {
        var y = (i - 1) * 24; g.font = l[1];
        g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.32)'; g.strokeText(l[0], 0, y);
        g.fillStyle = 'rgba(0,0,0,.30)'; g.fillText(l[0], 0, y);
      });
      wm.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
      wm.style.backgroundSize = W + 'px ' + H + 'px';
    } catch (e) {}
  }
  function wmOn() { try { if (localStorage.getItem('np_admin_device') === '1') return; } catch (e) {} if (!wm.isConnected) document.body.appendChild(wm); tile(); clearInterval(wmT); wmT = setInterval(tile, 30000); }
  function wmOff() { clearInterval(wmT); wm.remove(); }
  function guard(on) {
    if (on === guardOn) return; guardOn = on; var f = on ? 'addEventListener' : 'removeEventListener';
    ['contextmenu', 'selectstart', 'dragstart', 'copy'].forEach(function (t) { document[f](t, onGuard, true); });
    document[f]('visibilitychange', onVis); window[f]('blur', onBlur); window[f]('focus', onFocus); document[f]('keydown', onKey, true); document[f]('keyup', onKey, true);
  }
  function closeOv() { if (host) [].forEach.call(host.querySelectorAll('.ncp-ov'), function (e) { e.remove(); }); }
  function ov() { closeOv(); var o = h('div', 'ncp-ov mk-ov'); host.appendChild(o); return o; }
  function view(a) {
    var o = ov(), bar = h('div', 'ncp-bar'), bk = h('button', '', '←'); bk.type = 'button'; bk.onclick = closeOv; bar.append(bk, h('b', 'sp', a.title)); o.appendChild(bar);
    var b = h('div', 'ncp-big ncp-guard'); b.appendChild(pic(a.photo, '', a)); b.appendChild(watermark(14)); o.appendChild(b); o.appendChild(h('div', 'ncp-t', a.title));
  }
  function write() {
    var o = ov(), bar = h('div', 'ncp-bar'), x = h('button', '', '✕'); x.type = 'button'; x.textContent = '←'; x.setAttribute('aria-label', 'Back'); x.onclick = closeOv; bar.append(x, h('b', 'sp', '✍ Add News')); o.appendChild(bar);
    var m = h('div'); m.style.padding = '10px'; o.appendChild(m);
    if (!window.NewsCard) { m.textContent = 'Editor not available.'; return; }
    NewsCard.mount(m, { pub: true, blank: true, done: function () { closeOv(); load(); } });
  }
  /* demo card = the editable model, rendered by the card maker itself once logo, font and owner's brand are ready */
  var demoImg = '', demoQ = null;
  function demo(cb) {
    if (demoImg) return cb(demoImg); if (demoQ) return demoQ.push(cb); demoQ = [cb];
    if (!window.NewsCard) { demoQ = null; return cb(''); }
    var d = h('div'); d.style.cssText = 'position:fixed;left:-9999px;top:0;width:420px'; document.body.appendChild(d);
    function fin(c) { try { demoImg = c ? c.toDataURL('image/jpeg', .85) : ''; } catch (e) {} d.remove(); var q = demoQ; demoQ = null; (q || []).forEach(function (f) { f(demoImg); }); }
    try { NewsCard.mount(d, { pub: true, fresh: true, ready: fin }); } catch (e) { fin(null); }
  }
  function draw() {
    var b = root && root.querySelector('.ncp-b'); if (!b) return; b.innerHTML = '';
    var hero = h('div', 'ncp-hero'), card = h('button', 'ncp-demo'); card.type = 'button'; card.setAttribute('aria-label', 'Add news');
    var dv = h('div', 'ncp-img'); dv.style.background = 'rgba(128,128,128,.18)'; card.appendChild(dv); card.onclick = write;
    var add = h('button', 'ncp-add', '✍ Add News'); add.type = 'button'; add.onclick = write;
    hero.append(card, add, h('p', 'ncp-hint', 'Tap the card or the button — write your title and script, add a photo, then submit.')); b.appendChild(hero);
    demo(function (u) { if (u) { dv.style.backgroundImage = 'url("' + u + '")'; dv.style.backgroundSize = 'cover'; dv.style.aspectRatio = '4/5'; } });
    if (all.length) {
      b.appendChild(h('h2', 'ncp-h2', 'Latest News Cards'));
      var g = h('div', 'ncp-g ncp-guard'); b.appendChild(g);
      all.forEach(function (a) { var c = h('button', 'ncp-c'); c.type = 'button'; c.style.position = 'relative'; c.appendChild(pic(a.photo, '', a)); c.appendChild(watermark(4)); c.appendChild(h('b', '', a.title)); c.onclick = function () { view(a); }; g.appendChild(c); });
    }
  }
  function load() { S.listApproved('card').then(function (l) { all = l.filter(function (a) { return a.photo; }); draw(); }).catch(function () { all = []; draw(); }); }
  window.NewsCardPublic = {
    mount: function (sc, hostEl) {
      css(); root = sc; host = hostEl || sc.parentNode; S = window.ArticleStore.forKind('card'); sc.classList.remove('art', 'mk', 'ev'); sc.classList.add('ncp'); closeOv();
      sc.innerHTML = ''; var w = h('div', 'ncp-w'); w.appendChild(h('h1', '', '🗞️ News Card')); w.appendChild(h('p', 'ncp-n', 'Local news cards from our community.')); w.appendChild(h('div', 'ncp-b')); sc.appendChild(w);
      guard(true); wmOn(); load();
    },
    unmount: function (sc) { closeOv(); guard(false); wmOff(); if (sc) { sc.classList.remove('ncp', 'ncp-hide'); } root = null; }
  };
})();
