/* Shared app theme: one choice drives the shell, news studio, book studio and e-paper. */
(function () {
  /* ONE default theme for the whole app: violet · gold · white · black.
     The id stays 'purplebright' so the existing purple CSS keeps working. */
  var CV = {
    purple: { red: '#6D28D9', yel: '#D4AF37', gold: '#4C1D95', page: '#FAF7FF', panel: '#FFFFFF', panel2: '#F1EAFF', ink: '#111111', tkb: '#0A0A0A' }
  };
  var T = [
    { id: 'purplebright', skin: 'purple', name: 'Violet & Gold', mode: 'light', bg: '#FAF7FF', panel: '#FFFFFF', fg: '#111111', muted: '#5B4B72', line: '#E4D9F7', field: '#FBF9FF', accent: '#6D28D9', on: '#FFFFFF', gold: '#D4AF37', goldText: '#8A6D00', deep: '#4C1D95', dark: '#0A0A0A', acc1: '#8B5CF6', acc2: '#4C1D95', cv: CV.purple }
  ];
  var SKINS = [
    { id: 'purple', name: 'Purple', note: 'Violet · gold · white · black' }
  ];
  /* The admin panel (settings page and anything embedded in it) always uses Purple Bright, whatever theme the public chose. */
  var ADMIN = /settings\.html/.test(location.pathname);
  try { if (!ADMIN && window.parent !== window) ADMIN = /settings\.html/.test(window.parent.location.pathname); } catch (e) {}
  function byId(id) { for (var i = 0; i < T.length; i++) if (T[i].id === id) return T[i]; return null; }
  var current = T[0].id;

  function css() {
    if (document.getElementById('at-css')) return;
    var s = document.createElement('style'); s.id = 'at-css';
    s.textContent = '.at-row{display:flex;flex-wrap:wrap;gap:8px}.at-sw{border:2px solid var(--line,#ddd);border-radius:12px;padding:6px 10px;background:var(--field,#fff);color:var(--fg,#000);font:inherit;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.at-sw[aria-pressed=true]{border-color:var(--accent,#b3121a);box-shadow:0 0 0 2px var(--accent,#b3121a) inset}.at-sw i{width:18px;height:18px;border-radius:50%;display:inline-block;border:1px solid rgba(0,0,0,.2)}';
    s.textContent += 'html body .st-native .sc .at-box button, html body .at-box button{background:var(--field,#fff)!important;color:var(--fg,#000)!important;border:2px solid var(--line,#ddd)!important;box-shadow:none!important;border-radius:14px!important;min-height:0!important}html body .st-native .sc .at-box button[aria-pressed=true], html body .at-box button[aria-pressed=true]{border-color:var(--accent,#b3121a)!important;box-shadow:0 0 0 2px var(--accent,#b3121a)!important}.st-native .sc .at-box .at-sk, html body .at-box .at-sk{display:grid!important;flex:1 1 30%!important;min-width:96px!important;padding:10px 6px!important;white-space:normal!important}.st-native .sc .at-box .at-sk, html body .at-box .at-sk b{font-size:14px;color:inherit!important}.st-native .sc .at-box .at-sk, html body .at-box .at-sk small{font-size:11px;color:var(--muted,#666)!important;position:static!important;display:block}.at-box .at-pv{display:block!important;width:100%;height:46px}.at-box{display:grid;gap:10px}.at-lab{font-weight:800;font-size:13px;color:var(--muted,#666)}.at-sk{flex:1 1 30%;min-width:96px;display:grid;gap:4px;justify-items:center;text-align:center;border:2px solid var(--line,#ddd);border-radius:14px;padding:10px 6px;background:var(--field,#fff);color:var(--fg,#000);font:inherit;cursor:pointer}.at-sk b{font-size:14px}.at-sk small{font-size:11px;color:var(--muted,#666)}.at-sk[aria-pressed=true]{border-color:var(--accent,#b3121a);box-shadow:0 0 0 2px var(--accent,#b3121a)}.at-pv{display:block;width:100%;height:46px;background:var(--b);border:1px solid rgba(128,128,128,.35);position:relative;overflow:hidden}.at-pv:before{content:"";position:absolute;left:8%;right:8%;top:10px;height:14px;background:var(--p);box-shadow:0 0 0 1px rgba(128,128,128,.3)}.at-pv:after{content:"";position:absolute;left:8%;bottom:6px;width:36%;height:10px;background:var(--a)}.at-classic{border-radius:12px}.at-classic:before,.at-classic:after{border-radius:6px}.at-purple{border-radius:20px}.at-purple:before,.at-purple:after{border-radius:99px}.at-broadcast{border-radius:2px}.at-broadcast:before{border-left:5px solid var(--a)}.at-broadcast:after{border-radius:0;width:50%}';
    document.head.appendChild(s);
  }
  function paint() {
    var els = document.querySelectorAll('.at-sw');
    for (var i = 0; i < els.length; i++) els[i].setAttribute('aria-pressed', els[i].dataset.id === current ? 'true' : 'false');
  }
  function apply(id) {
    var real = T[0]; current = real.id;
    var t = real;
    var yel = (t.cv && t.cv.yel) || t.gold || '#FFC800';
    var r = document.documentElement, m = {
      '--bg': t.bg, '--panel': t.panel, '--card': t.panel, '--fg': t.fg, '--ink': t.fg, '--muted': t.muted, '--mut': t.muted,
      '--line': t.line, '--field': t.field, '--in': t.field, '--accent': t.accent, '--red': t.accent, '--on': t.on, '--on-accent': t.on,
      '--gold': yel, '--warm': yel, '--yel': yel, '--deep': t.deep, '--dark': t.dark, '--acc1': t.acc1, '--acc2': t.acc2, '--danger': t.mode === 'dark' ? '#FF8A80' : '#B3261E'
    };
    for (var k in m) r.style.setProperty(k, m[k]);
    r.style.colorScheme = t.mode;
    r.setAttribute('data-app-theme', t.id); r.setAttribute('data-skin', t.skin);
    var mt = document.querySelector('meta[name=theme-color]');
    if (mt) mt.setAttribute('content', t.accent);
    paint();
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) { try { fr[i].contentWindow.postMessage({ appTheme: real.id }, '*'); } catch (e) {} }
    if (typeof window.onAppTheme === 'function') { try { window.onAppTheme(real); } catch (e) {} }
  }
  /* No theme choice any more: set() always applies the one default theme. */
  function set() { apply(T[0].id); }
  /* Theme picker: step 1 = skin (look & layout), step 2 = colour of that skin. One picker for the whole app. */
  /* Theme picker removed: mount() is kept only so older callers do nothing and do not break. */
  function mount() { return; }
  function _unusedMount(sel, opts) {
    var scoped = opts && opts.key, sid = null;   /* scoped picker: keeps its own choice, never changes the app theme */
    function curId() { if (!scoped) return current; if (!sid) { try { sid = localStorage.getItem(opts.key); } catch (e) {} } return (byId(sid) || byId(current) || T[0]).id; }
    var box = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!box) return;
    css(); box.classList.remove('at-row'); box.classList.add('at-box');
    function draw() {
      var cur = byId(curId()) || T[0];
      box.innerHTML = '<div class="at-lab">1 · Look</div><div class="at-row">' + SKINS.map(function (k) {
        var first = T.filter(function (t) { return t.skin === k.id; })[0];
        return '<button type="button" class="at-sk alt" data-skin="' + k.id + '" aria-pressed="' + (k.id === cur.skin) + '"><i class="at-pv at-' + k.id + '" style="--a:' + first.accent + ';--b:' + first.bg + ';--p:' + first.panel + '"></i><b>' + k.name + '</b><small>' + k.note + '</small></button>';
      }).join('') + '</div><div class="at-lab">2 · Colour</div><div class="at-row">' + T.filter(function (t) { return t.skin === cur.skin; }).map(function (t) {
        return '<button type="button" class="at-sw alt" data-id="' + t.id + '" aria-pressed="' + (t.id === cur.id) + '"><i style="background:linear-gradient(135deg,' + t.accent + ',' + t.deep + ')"></i>' + t.name + '</button>';
      }).join('') + '</div>';
    }
    draw();
    box.onclick = function (e) {
      var k = e.target.closest('.at-sk'), b = e.target.closest('.at-sw');
      var id = k ? T.filter(function (t) { return t.skin === k.dataset.skin; })[0].id : b ? b.dataset.id : null; if (!id) return;
      if (scoped) { sid = id; try { localStorage.setItem(opts.key, id); } catch (er) {} if (opts.onPick) { try { opts.onPick(byId(id)); } catch (er) {} } draw(); }
      else { set(id); draw(); }
    };
  }
  /* NEWSTheme(): kept for old callers; there is only one theme now */
  window.NEWSTheme = function (n) {
    set();
    var b = document.getElementById('bar');
    try { if (b && b.animate) b.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 420, easing: 'ease-out' }); } catch (e) {}
  };
  /* re-apply after returning to the page (back/forward cache) */
  window.addEventListener('pageshow', function () { apply(T[0].id); });
  /* battery: pause heavy animations while the tab is hidden; mark reduced-motion users */
  document.addEventListener('visibilitychange', function () {
    document.documentElement.style.setProperty('--anim', document.hidden ? 'paused' : 'running');
    document.querySelectorAll('#modeBtn,#modeBtn .ico,.sheet,.big').forEach(function (el) { el.style.animationPlayState = document.hidden ? 'paused' : 'running'; });
  });
  try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('reduce-motion'); } catch (e) {}
  window.AppTheme = { themes: T, skins: SKINS, mount: mount, set: set, get: function () { return current; } };
  apply(current);
})();
