/* Express Media — Events: public gallery of approved posters + floating "＋ Add Event" (design → preview → Submit). */
(function () {
  'use strict';
  var root, host, S, all = [];
  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('evCss')) return; var s = document.createElement('style'); s.id = 'evCss';
    s.textContent = '#sec.ev{padding:0;background:var(--bg,#fffdf0);color:var(--fg,#101010)}.ev-w{padding:14px 14px 120px}.ev-w h1{margin:0 0 4px;font:800 21px/1.2 inherit;color:var(--accent,#5a2348);border:0;padding:0;text-align:left;text-shadow:none}.ev-n{margin:0 0 12px;color:var(--muted,#666);font-size:13px}' +
      '.ev-g{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.ev-c{border:0;padding:0;border-radius:12px;overflow:hidden;background:var(--panel,#fff);box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;text-align:left;color:inherit}.ev-c img{display:block;width:100%;aspect-ratio:9/16;object-fit:cover}.ev-c b{display:block;padding:8px 10px;font-size:13px;line-height:1.3}' +
      '.ev-e{text-align:center;padding:40px 16px;color:var(--muted,#666);line-height:1.7}.ev-fab{position:sticky;bottom:14px;margin:0 14px 0 auto;width:max-content;z-index:30;display:flex;gap:8px;align-items:center;height:50px;padding:0 22px;border-radius:99px;border:0;background:var(--accent,#5a2348);color:var(--on,#fff);font:800 15px inherit;font-family:inherit;box-shadow:0 8px 22px rgba(0,0,0,.35);cursor:pointer}' +
      '.ev-ov{position:absolute;inset:0;z-index:30;overflow:auto;background:var(--bg,#fffdf0);color:var(--fg,#101010)}.ev-bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;padding:8px 10px;background:var(--panel,#fff);border-bottom:2px solid var(--accent,#5a2348)}.ev-bar button{height:38px;min-width:38px;padding:0 12px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--field,#fff);color:var(--fg,#101010);font:800 15px inherit;cursor:pointer}.ev-bar .sp{flex:1}.ev-ov .bn-pv{top:54px}.ev-ov img.big{display:block;width:min(100%,520px);margin:12px auto;border-radius:12px}.ev-ov .ev-t{text-align:center;font-weight:800;padding:0 14px 20px}';
    s.textContent += '#sec.ev{overflow:hidden!important;background:#000!important}.ev-s{position:absolute;inset:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}.ev-s::-webkit-scrollbar{display:none}' +
      '.ev-sl{flex:0 0 100%;height:100%;scroll-snap-align:center;scroll-snap-stop:always;position:relative;overflow:hidden;background:#000;border:0;padding:0;cursor:pointer;display:block}.ev-sl img{position:absolute;inset:0;width:100%;height:100%;display:block}.ev-sl img.bg{object-fit:cover;filter:blur(26px) brightness(.55);transform:scale(1.15)}.ev-sl img.fg{object-fit:contain}' +
      '#sec.ev .ev-fab{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom,0px));right:16px;margin:0}';
    document.head.appendChild(s);
  }
  function closeOv() { if (host) [].forEach.call(host.querySelectorAll('.ev-ov'), function (e) { e.remove(); }); if (window.Banner && window.Banner.unmount) Banner.unmount(); }
  function ov() { closeOv(); var o = h('div', 'ev-ov mk-ov'); host.appendChild(o); return o; }
  function view(a) {
    var o = ov(), bar = h('div', 'ev-bar'), bk = h('button', '', '←'); bk.type = 'button'; bk.onclick = closeOv; bar.appendChild(bk); bar.appendChild(h('b', 'sp', a.title));
    var dl = h('button', 'ic i-down'), sh = h('button', 'ic i-share'); dl.type = sh.type = 'button';
    var info = function () { return { title: a.title, text: (a.name && a.name !== '-' ? a.name : '') , view: 'events' }; };
    dl.onclick = function () { S.full(a).then(function () { return ShareKit.dataBlob(a.photo); }).then(function (b) { ShareKit.saved(b, 'event-' + Date.now() + '.jpg', info()); }).catch(function () {}); };
    sh.onclick = function () { S.full(a).then(function () { return ShareKit.dataBlob(a.photo); }).then(function (b) { var i = info(); i.blob = b; i.filename = 'event.jpg'; ShareKit.share(i); }).catch(function () {}); };
    bar.append(dl, sh); o.appendChild(bar);
    if (Vis.shown(a, 'photo')) { var im = h('img', 'big'); S.img(im, a); im.alt = a.title; o.appendChild(im); } o.appendChild(h('div', 'ev-t', a.title));
  }
  function add() {
    var o = ov(), bar = h('div', 'ev-bar'), x = h('button', '', '←'); x.type = 'button'; x.setAttribute('aria-label', 'Back'); x.onclick = closeOv; bar.appendChild(x); bar.appendChild(h('b', 'sp', 'Add your event')); o.appendChild(bar);
    var m = h('div', 'bn'); o.appendChild(m);
    Banner.mount(m, host, { submit: true, done: function () { closeOv(); load(); } });
  }
  /* demo poster (rendered once by the poster maker itself, off-screen) */
  var demoImg = '', demoQ = null;
  function demo(cb) {
    if (demoImg) return cb(demoImg); if (demoQ) return demoQ.push(cb); demoQ = [cb];
    var d = h('div', 'bn'); d.style.cssText = 'position:fixed;left:-9999px;top:0;width:420px'; document.body.appendChild(d);
    try { Banner.mount(d, d, {}); } catch (e) {}
    setTimeout(function () { try { var c = d.querySelector('canvas'); demoImg = c ? c.toDataURL('image/jpeg', .6) : ''; Banner.unmount(d); } catch (e) {} d.remove(); var q = demoQ; demoQ = null; q.forEach(function (f) { f(demoImg); }); }, 900);
  }
  var timer = 0, strip = null;
  function stopAuto() { clearInterval(timer); timer = 0; }
  function startAuto() {
    stopAuto(); if (!strip || strip.children.length < 2 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    timer = setInterval(function () {
      if (!strip || !strip.isConnected) return stopAuto();
      if (document.hidden || (host && host.querySelector('.ev-ov')) || strip.offsetParent === null) return;
      var w = strip.clientWidth, n = strip.children.length, i = Math.round(strip.scrollLeft / w) + 1;
      strip.scrollTo({ left: i >= n ? 0 : i * w, behavior: 'smooth' });
    }, 5000);
  }
  function slide(src, a) {
    var b = h('button', 'ev-sl'); b.type = 'button'; b.setAttribute('aria-label', a ? a.title : 'Add event');
    var bg = h('img', 'bg'), fg = h('img', 'fg'); bg.alt = fg.alt = ''; bg.setAttribute('aria-hidden', 'true'); b.appendChild(bg); b.appendChild(fg);
    if (a) { S.img(fg, a); fg.addEventListener('load', function () { bg.src = fg.src; }); fg.alt = a.title; } else { src(function (u) { if (u) fg.src = bg.src = u; }); }
    return b;
  }
  function draw() {
    var b = root.querySelector('.ev-b'); if (!b) return; stopAuto(); b.innerHTML = '';
    strip = h('div', 'ev-s'); b.appendChild(strip);
    var d = slide(demo, null); d.onclick = add; strip.appendChild(d);   /* first slide = demo + preview, then the approved posters */
    all.forEach(function (a) { var c = slide(null, a); c.onclick = function () { view(a); }; strip.appendChild(c); });
    ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { strip.addEventListener(ev, stopAuto, { passive: true }); });
    strip.addEventListener('pointerup', function () { setTimeout(startAuto, 6000); }); startAuto();
  }
  function load() { S.listApproved('events').then(function (l) { all = l.filter(function (a) { return a.photo; }); draw(); }).catch(function () { all = []; draw(); }); }
  window.EventsBoard = {
    mount: function (sc, hostEl) {
      css(); root = sc; host = hostEl || sc.parentNode; S = window.ArticleStore.forKind('events'); sc.classList.remove('art', 'mk'); sc.classList.add('ev'); closeOv();
      sc.innerHTML = ''; var w = h('div', 'ev-b'); sc.appendChild(w);
      var fab = h('button', 'ev-fab ic i-plus', 'Add event'); fab.type = 'button'; fab.onclick = add; sc.appendChild(fab); load();
    },
    unmount: function (sc) { closeOv(); stopAuto(); if (sc) sc.classList.remove('ev'); }
  };
})();
