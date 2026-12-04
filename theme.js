/* Shared app theme: one choice drives the shell, news studio, book studio and e-paper. */
(function () {
  var KEY = 'app_theme_v1';
  var CV = {
    royal:   { red: '#C1121F', yel: '#E0A823', gold: '#8E0E15', page: '#F8ECEC', panel: '#FFFFFF', panel2: '#F6E3E3', ink: '#2B0A0E', tkb: '#2A0508' },
    night:   { red: '#E23744', yel: '#FFD54F', gold: '#C9242F', page: '#150708', panel: '#2A1215', panel2: '#1E0D0F', ink: '#FBEDEE', tkb: '#070203' },
    sun:     { red: '#D71920', yel: '#FFC800', gold: '#D71920', page: '#F3F3F3', panel: '#FFFFFF', panel2: '#F1F1F1', ink: '#101010', tkb: '#070707' },
    ink:     { red: '#2B2A8C', yel: '#8E9CFF', gold: '#1B2160', page: '#EEF0FB', panel: '#FFFFFF', panel2: '#E3E6F6', ink: '#17153A', tkb: '#0A0D2E' },
    midnight:{ red: '#D9822B', yel: '#F0B36A', gold: '#1E3A8A', page: '#0B1220', panel: '#16213A', panel2: '#111A2E', ink: '#EAF0FF', tkb: '#050913' },
    purplenight:{ red: '#9B7BEA', yel: '#C4B1FF', gold: '#4C1D95', page: '#120A1F', panel: '#1D1230', panel2: '#241839', ink: '#F4F0FF', tkb: '#0B0614' },
    purplebright:{ red: '#6D28D9', yel: '#8B5CF6', gold: '#4C1D95', page: '#FAF7FF', panel: '#FFFFFF', panel2: '#F1EAFF', ink: '#1E1033', tkb: '#1E1033' },
    mono:    { red: '#111111', yel: '#8C8C8C', gold: '#000000', page: '#FFFFFF', panel: '#FFFFFF', panel2: '#F1F1F1', ink: '#000000', tkb: '#000000' },
    onair:   { red: '#E10600', yel: '#FFD400', gold: '#8A0000', page: '#0B0B0F', panel: '#16161D', panel2: '#101016', ink: '#F5F5F7', tkb: '#000000' },
    studio:  { red: '#D90429', yel: '#FFB703', gold: '#8D0A1E', page: '#F4F4F6', panel: '#FFFFFF', panel2: '#ECECF0', ink: '#111116', tkb: '#111116' },
    emerald: { red: '#0F6B57', yel: '#7DDB9A', gold: '#05342C', page: '#EAF5F0', panel: '#FFFFFF', panel2: '#DCEEE6', ink: '#07281F', tkb: '#042019' }
  };
  var T = [
    { id: 'royal', skin: 'classic', name: 'Royal Red', mode: 'light', bg: '#FBF1F1', panel: '#FFFFFF', fg: '#2B0A0E', muted: '#7A5257', line: '#EBCFD1', field: '#FFF8F8', accent: '#B3121A', on: '#FFFFFF', gold: '#E0A823', goldText: '#8E6A00', deep: '#7A0C14', dark: '#2B0A0E', acc1: '#D4202B', acc2: '#8E0E15', cv: CV.royal },
    { id: 'night', skin: 'classic', name: 'Night Red', mode: 'dark', bg: '#140607', panel: '#231012', fg: '#FBEDEE', muted: '#C9A3A6', line: '#4A2226', field: '#1B0C0E', accent: '#E23744', on: '#FFFFFF', gold: '#FFCC33', goldText: '#FFCC33', deep: '#8E0E1A', dark: '#0B0304', acc1: '#E23744', acc2: '#9B1420', cv: CV.night },
    { id: 'sun', skin: 'classic', name: 'Sunny Yellow', mode: 'light', bg: '#FFFDF0', panel: '#FFFFFF', fg: '#101010', muted: '#6B6B6B', line: '#EFE3B0', field: '#FFFEF8', accent: '#FFC800', on: '#101010', gold: '#B07A00', goldText: '#B07A00', deep: '#D71920', dark: '#101010', acc1: '#FFD84D', acc2: '#E0A400', cv: CV.sun },
    { id: 'ink', skin: 'classic', name: 'Ink Blue', mode: 'light', bg: '#F6F5FB', panel: '#FFFFFF', fg: '#17153A', muted: '#5E5C80', line: '#E2E0F0', field: '#FBFAFF', accent: '#3B2FC9', on: '#FFFFFF', gold: '#F2A900', goldText: '#3B2FC9', deep: '#1B2160', dark: '#17153A', acc1: '#5A4FE0', acc2: '#2A20A0', cv: CV.ink },
    { id: 'emerald', skin: 'classic', name: 'Emerald', mode: 'light', bg: '#F1F8F5', panel: '#FFFFFF', fg: '#07281F', muted: '#4F6F65', line: '#CFE5DC', field: '#F8FDFB', accent: '#0F6B57', on: '#FFFFFF', gold: '#D9A520', goldText: '#0F6B57', deep: '#05342C', dark: '#07281F', acc1: '#14876E', acc2: '#0A4A3C', cv: CV.emerald },
    { id: 'mono', skin: 'classic', name: 'Black & White', mode: 'light', bg: '#FFFFFF', panel: '#FFFFFF', fg: '#000000', muted: '#555555', line: '#111111', field: '#F5F5F5', accent: '#000000', on: '#FFFFFF', gold: '#8C8C8C', goldText: '#000000', deep: '#000000', dark: '#000000', acc1: '#2B2B2B', acc2: '#000000', cv: CV.mono },
    { id: 'midnight', skin: 'classic', name: 'Midnight Blue', mode: 'dark', bg: '#0B1220', panel: '#16213A', fg: '#EAF0FF', muted: '#9FB0D3', line: '#26365A', field: '#111A2E', accent: '#D9822B', on: '#101010', gold: '#F0B36A', goldText: '#F0B36A', deep: '#1E3A8A', dark: '#050913', acc1: '#E89A4A', acc2: '#B8671C', cv: CV.midnight },
    { id: 'purplenight', skin: 'purple', name: 'Purple Night', mode: 'dark', bg: '#120A1F', panel: '#1D1230', fg: '#F4F0FF', muted: '#A99DC8', line: '#32204F', field: '#160C26', accent: '#B79CFF', on: '#140A24', gold: '#C4B1FF', goldText: '#D6C9FF', deep: '#4C1D95', dark: '#0B0614', acc1: '#C4B1FF', acc2: '#8B6BE0', cv: CV.purplenight },
    { id: 'purplebright', skin: 'purple', name: 'Purple Bright', mode: 'light', bg: '#FAF7FF', panel: '#FFFFFF', fg: '#1E1033', muted: '#6B5C8A', line: '#E4D9F7', field: '#FBF9FF', accent: '#6D28D9', on: '#FFFFFF', gold: '#8B5CF6', goldText: '#6D28D9', deep: '#4C1D95', dark: '#1E1033', acc1: '#8B5CF6', acc2: '#5B21B6', cv: CV.purplebright },
    { id: 'onair', skin: 'broadcast', name: 'On-air', mode: 'dark', bg: '#0B0B0F', panel: '#16161D', fg: '#F5F5F7', muted: '#A0A0AC', line: '#2A2A34', field: '#101016', accent: '#E10600', on: '#FFFFFF', gold: '#FFD400', goldText: '#FFD400', deep: '#8A0000', dark: '#000000', acc1: '#FF2A1F', acc2: '#A30000', cv: CV.onair },
    { id: 'studio', skin: 'broadcast', name: 'Studio', mode: 'light', bg: '#F4F4F6', panel: '#FFFFFF', fg: '#111116', muted: '#5E5E6A', line: '#D9D9E0', field: '#FFFFFF', accent: '#D90429', on: '#FFFFFF', gold: '#FFB703', goldText: '#B07A00', deep: '#8D0A1E', dark: '#111116', acc1: '#EF233C', acc2: '#9E0A1E', cv: CV.studio }
  ];
  var SKINS = [
    { id: 'classic', name: 'Classic', note: 'Soft cards · 7 colours' },
    { id: 'purple', name: 'Purple', note: 'Flat & calm · 2 colours' },
    { id: 'broadcast', name: 'Broadcast', note: 'TV newsroom · 2 colours' }
  ];
  /* The admin panel (settings page and anything embedded in it) always uses Purple Bright, whatever theme the public chose. */
  var ADMIN = /settings\.html/.test(location.pathname);
  try { if (!ADMIN && window.parent !== window) ADMIN = /settings\.html/.test(window.parent.location.pathname); } catch (e) {}
  function byId(id) { for (var i = 0; i < T.length; i++) if (T[i].id === id) return T[i]; return null; }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var current = (byId(stored()) || T[0]).id;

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
    /* the APP always uses the one default theme (Violet & Gold). Mobile TV and Book keep their own theme lists. */
    var real = byId('purplebright') || T[0]; current = real.id;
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
    if (mt) mt.setAttribute('content', t.accent === '#FFC800' ? '#D71920' : t.accent);
    paint();
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) { try { fr[i].contentWindow.postMessage({ appTheme: real.id }, '*'); } catch (e) {} }
    if (typeof window.onAppTheme === 'function') { try { window.onAppTheme(real); } catch (e) {} }
  }
  function set(id) {
    try { localStorage.setItem(KEY, id); } catch (e) {}
    apply(id);
  }
  /* Theme picker: step 1 = skin (look & layout), step 2 = colour of that skin. One picker for the whole app. */
  function mount(sel, opts) {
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
  window.addEventListener('message', function (e) { if (e.data && e.data.appTheme) apply(e.data.appTheme); });
  window.addEventListener('storage', function (e) { if (e.key === KEY && e.newValue) apply(e.newValue); });
  /* NEWSTheme('midnight') = blue-copper look · NEWSTheme('ink') = the old red-gold look (Royal Red) */
  window.NEWSTheme = function (n) {
    set(n === 'midnight' ? 'midnight' : n === 'ink' ? 'royal' : (byId(n) ? n : 'royal'));
    var b = document.getElementById('bar');
    try { if (b && b.animate) b.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 420, easing: 'ease-out' }); } catch (e) {}
  };
  /* re-apply after returning to the page (back/forward cache) */
  window.addEventListener('pageshow', function () { apply(stored() || current); });
  /* battery: pause heavy animations while the tab is hidden; mark reduced-motion users */
  document.addEventListener('visibilitychange', function () {
    document.documentElement.style.setProperty('--anim', document.hidden ? 'paused' : 'running');
    document.querySelectorAll('#modeBtn,#modeBtn .ico,.sheet,.big').forEach(function (el) { el.style.animationPlayState = document.hidden ? 'paused' : 'running'; });
  });
  try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('reduce-motion'); } catch (e) {}
  window.AppTheme = { themes: T, skins: SKINS, mount: mount, set: set, get: function () { return current; } };
  apply(current);
})();
