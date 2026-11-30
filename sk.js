/* Express Media admin — control kit. Turns the existing native controls into switches / faders / knobs / chips / colour dots
   WITHOUT touching the editors' logic: the native input stays the source of truth; we only set .value and fire input/change. */
(function () {
  'use strict';
  var root = document.documentElement;
  function isAdmin() { return root.classList.contains('m-settings') || (document.body && document.body.classList.contains('st-page')); }
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function num(v, d) { v = parseFloat(v); return isNaN(v) ? d : v; }
  function fmt(el, v) { var st = num(el.step, 1); return st >= 1 ? String(Math.round(v)) : (st >= .1 ? v.toFixed(1) : v.toFixed(2)); }
  var items = [];
  function labelOf(el) { var l = el.closest('label'); return (l ? l.textContent : el.id || '').toLowerCase(); }
  function stepBtn(sym, fn) { var b = mk('button', 'sk-pm', sym); b.type = 'button'; b.setAttribute('aria-label', sym === '+' ? 'More' : 'Less'); b.onclick = fn; return b; }
  function bump(el, dir) { var st = num(el.step, 1) || 1, mn = num(el.min, -1e9), mx = num(el.max, 1e9), v = num(el.value, 0) + dir * st; el.value = Math.min(mx, Math.max(mn, v)); fire(el); }

  function doRange(el) {
    var lab = labelOf(el);
    if (/^\s*time\b|seek|scrub|preview time|playhead/.test(lab) || /time|seek|scrub/i.test(el.id)) return;   // playback scrubbers stay as they are
    var wrap = mk('div', /zoom|size/.test(lab) ? 'sk-k' : 'sk-f'), val = mk('span', 'sk-v');
    el.parentNode.insertBefore(wrap, el);
    if (wrap.className === 'sk-k') {
      var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('role', 'slider');
      var R = 50, C = 60, a0 = -135, a1 = 135;
      function pt(a, r) { var t = (a - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; }
      function arc(from, to) { var p = pt(from, R), q = pt(to, R); return 'M' + p[0] + ' ' + p[1] + 'A' + R + ' ' + R + ' 0 ' + (to - from > 180 ? 1 : 0) + ' 1 ' + q[0] + ' ' + q[1]; }
      var tr = document.createElementNS(NS, 'path'); tr.setAttribute('d', arc(a0, a1)); tr.setAttribute('fill', 'none'); tr.setAttribute('stroke', '#e4d9f7'); tr.setAttribute('stroke-width', 9); tr.setAttribute('stroke-linecap', 'round');
      var pr = document.createElementNS(NS, 'path'); pr.setAttribute('fill', 'none'); pr.setAttribute('stroke', '#8b5cf6'); pr.setAttribute('stroke-width', 9); pr.setAttribute('stroke-linecap', 'round'); pr.style.filter = 'drop-shadow(0 0 4px rgba(139,92,246,.7))';
      var body = document.createElementNS(NS, 'circle'); body.setAttribute('cx', C); body.setAttribute('cy', C); body.setAttribute('r', 37); body.setAttribute('fill', '#faf7ff'); body.setAttribute('stroke', '#d9cff0'); body.setAttribute('stroke-width', 2);
      var dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 5); dot.setAttribute('fill', '#6d28d9');
      var tx = document.createElementNS(NS, 'text'); tx.setAttribute('class', 'sk-kv'); tx.setAttribute('x', C); tx.setAttribute('y', C + 6);
      [tr, pr, body, dot, tx].forEach(function (n) { svg.appendChild(n); });
      var minus = stepBtn('−', function () { bump(el, -1); }), plus = stepBtn('+', function () { bump(el, 1); });
      wrap.append(minus, svg, plus); wrap._upd = function () {
        var mn = num(el.min, 0), mx = num(el.max, 100), v = num(el.value, mn), f = mx > mn ? (v - mn) / (mx - mn) : 0, a = a0 + f * (a1 - a0);
        pr.setAttribute('d', f > .005 ? arc(a0, a) : ''); var p = pt(a, 27); dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); tx.textContent = fmt(el, v);
        svg.setAttribute('aria-valuenow', v); svg.setAttribute('aria-label', lab.trim().slice(0, 24));
      };
      var drag = false;
      function setFrom(e) { var r = svg.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2), d = Math.atan2(y, x) * 180 / Math.PI + 90; if (d > 180) d -= 360; d = Math.max(a0, Math.min(a1, d));
        var mn = num(el.min, 0), mx = num(el.max, 100), st = num(el.step, 1) || 1, v = mn + (d - a0) / (a1 - a0) * (mx - mn); v = Math.round(v / st) * st; v = Math.min(mx, Math.max(mn, v)); if (String(v) !== el.value) { el.value = v; fire(el); } wrap._upd(); }
      svg.addEventListener('pointerdown', function (e) { drag = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
      svg.addEventListener('pointermove', function (e) { if (drag) setFrom(e); });
      svg.addEventListener('pointerup', function () { drag = false; }); svg.addEventListener('pointercancel', function () { drag = false; });
      svg.tabIndex = 0; svg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { bump(el, 1); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { bump(el, -1); e.preventDefault(); } });
      wrap.appendChild(el); el.classList.add('sk-hide');
    } else {
      wrap.append(stepBtn('−', function () { bump(el, -1); }), el, stepBtn('+', function () { bump(el, 1); }), val);
      wrap._upd = function () { var mn = num(el.min, 0), mx = num(el.max, 100), f = mx > mn ? (num(el.value, mn) - mn) / (mx - mn) * 100 : 0; el.style.setProperty('--p', f + '%'); val.textContent = fmt(el, num(el.value, mn)); };
      el.addEventListener('input', wrap._upd);
    }
    wrap._upd(); items.push(wrap);
  }
  function doNumber(el) {
    var wrap = mk('div', 'sk-n'); el.parentNode.insertBefore(wrap, el);
    wrap.append(stepBtn('−', function () { bump(el, -1); }), el, stepBtn('+', function () { bump(el, 1); }));
  }
  function doSelect(el) {
    if (el.multiple || el.options.length < 2 || el.options.length > 8) return;
    var wrap = mk('div', 'sk-c'); wrap.setAttribute('role', 'group'); el.parentNode.insertBefore(wrap, el); el.classList.add('sk-hide'); wrap.appendChild(el);
    var sig = '';
    wrap._upd = function () {
      var s = [].map.call(el.options, function (o) { return o.value + '|' + o.text; }).join('¦');
      if (s !== sig) { sig = s; [].slice.call(wrap.querySelectorAll('button')).forEach(function (b) { b.remove(); });
        [].forEach.call(el.options, function (o, i) { var b = mk('button', '', o.text.replace(/\s+/g, ' ').trim()); b.type = 'button'; b.onclick = function () { el.selectedIndex = i; fire(el); wrap._upd(); }; wrap.appendChild(b); }); }
      [].forEach.call(wrap.querySelectorAll('button'), function (b, i) { b.setAttribute('aria-pressed', el.selectedIndex === i ? 'true' : 'false'); });
    };
    el.addEventListener('change', wrap._upd); wrap._upd(); items.push(wrap);
  }
  var PRE = ['#6d28d9', '#be185d', '#dc2626', '#f59e0b', '#16a34a', '#0e7490', '#1d4ed8', '#111827', '#ffffff'];
  function doColor(el) {
    var wrap = mk('div', 'sk-d'); el.parentNode.insertBefore(wrap, el);
    PRE.forEach(function (c) { var b = mk('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', c); b.onclick = function () { el.value = c; fire(el); wrap._upd(); }; wrap.appendChild(b); });
    wrap.appendChild(el);
    wrap._upd = function () { [].forEach.call(wrap.querySelectorAll('button'), function (b, i) { b.setAttribute('aria-pressed', el.value.toLowerCase() === PRE[i] ? 'true' : 'false'); }); };
    el.addEventListener('input', wrap._upd); wrap._upd(); items.push(wrap);
  }
  function tabs() {
    [].forEach.call(document.querySelectorAll('.vs-tools'), function (nav) {
      var bs = [].slice.call(nav.querySelectorAll('button')), adv = root.classList.contains('sk-adv');
      bs.forEach(function (b) { if (/fine-tune/i.test(b.textContent)) b.classList.add('sk-fine'); });
      var vis = bs.filter(function (b) { return adv || !b.classList.contains('sk-fine'); });
      nav.style.gridTemplateColumns = 'repeat(' + vis.length + ',minmax(0,1fr))';
      var sel = bs.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
      if (sel && vis.indexOf(sel) < 0 && vis[0]) vis[0].click();
    });
  }
  function groups() {
    /* 4+ switches side by side -> tile grid */
    var seen = [];
    [].forEach.call(document.querySelectorAll('label > input[type=checkbox]'), function (c) {
      var p = c.parentNode.parentNode; if (!p || seen.indexOf(p) >= 0) return; seen.push(p);
      var ls = [].filter.call(p.children, function (x) { return x.tagName === 'LABEL' && x.querySelector('input[type=checkbox]') && !x.querySelector('input:not([type=checkbox])'); });
      if (ls.length >= 4 && ls.length === p.children.length && !p.classList.contains('sk-tiles')) { p.classList.add('sk-tiles'); ls.forEach(function (l) { l.classList.add('sk-tile'); }); }
    });
    /* knob + its position faders -> one console */
    [].forEach.call(document.querySelectorAll('.sk-k'), function (k) {
      var l = k.closest('label'), p = l && l.parentNode; if (!p || p.classList.contains('sk-con') || /sk-con/.test(p.className)) return;
      var rest = [].filter.call(p.children, function (x) { return x !== l; });
      if (rest.length >= 1 && rest.length <= 3 && rest.every(function (x) { return x.querySelector && x.querySelector('.sk-f'); })) { p.classList.add('sk-con'); l.classList.add('sk-conk'); l.style.gridRow = 'span ' + rest.length; }
    });
  }
  var DK = [['home', '🏠', 'Home'], ['tv', '🎬', 'Video'], ['share', '📥', 'Inbox'], ['more', '⋯', 'More']], MORE = [['shelf', '📚', 'Content'], ['card', '🗞', 'News Card'], ['epaper', '📰', 'E-Paper'], ['yt', '📺', 'Mobile TV'], ['theme', '🎨', 'Brand & Design']];
  function dock() {
    if (window.top !== window || document.getElementById('skDock') || !document.getElementById('tiles')) return;
    var d = mk('nav'), sheet = mk('div'); d.id = 'skDock'; sheet.id = 'skMore'; sheet.hidden = true;
    function go(id) { sheet.hidden = true; location.hash = '#' + id; }
    DK.forEach(function (x) { var b = mk('button'); b.type = 'button'; b.dataset.id = x[0]; b.append(mk('i', '', x[1]), mk('span', '', x[2])); b.onclick = function () { if (x[0] === 'more') sheet.hidden = !sheet.hidden; else go(x[0]); }; d.appendChild(b); });
    MORE.forEach(function (x) { var b = mk('button'); b.type = 'button'; b.dataset.id = x[0]; b.append(mk('i', '', x[1]), mk('span', '', x[2])); b.onclick = function () { go(x[0]); }; sheet.appendChild(b); });
    document.body.append(sheet, d); root.classList.add('sk-dock');
    function mark() { var h = (location.hash || '#home').slice(1), inMore = MORE.some(function (m) { return m[0] === h; });
      [].forEach.call(d.querySelectorAll('button'), function (b) { var on = b.dataset.id === h || (b.dataset.id === 'more' && inMore) || (b.dataset.id === 'home' && !h); b.classList.toggle('on', on); });
      var a = document.querySelector('#tiles .tile.attn'); d.querySelector('[data-id=share]').classList.toggle('sk-attn', !!a); }
    addEventListener('hashchange', mark); setInterval(mark, 1500); mark();
    document.addEventListener('click', function (e) { if (!sheet.hidden && !e.target.closest('#skMore,#skDock')) sheet.hidden = true; });
  }
  function scan() {
    if (!isAdmin()) return;
    [].forEach.call(document.querySelectorAll('input[type=range]:not([data-sk])'), function (e) { e.dataset.sk = 1; doRange(e); });
    [].forEach.call(document.querySelectorAll('input[type=number]:not([data-sk])'), function (e) { e.dataset.sk = 1; doNumber(e); });
    [].forEach.call(document.querySelectorAll('select:not([data-sk])'), function (e) { e.dataset.sk = 1; doSelect(e); });
    [].forEach.call(document.querySelectorAll('input[type=color]:not([data-sk])'), function (e) { e.dataset.sk = 1; doColor(e); });
    groups(); dock(); tabs();
  }
  function setAdv(on, save) { root.classList.toggle('sk-adv', !!on); if (save) { try { localStorage.setItem('sk_adv', on ? '1' : '0'); } catch (e) {} } tabs(); var c = document.getElementById('skAdv'); if (c) c.checked = !!on; }
  ready(function () {
    if (!isAdmin()) return;
    try { setAdv(localStorage.getItem('sk_adv') === '1'); } catch (e) {}
    addEventListener('storage', function (e) { if (e.key === 'sk_adv') setAdv(e.newValue === '1'); });
    var host = document.getElementById('edMode');
    if (host && window.top === window && !document.getElementById('skAdv')) {
      var l = mk('label', 'sk-adv-sw'), c = mk('input'); c.type = 'checkbox'; c.id = 'skAdv'; c.checked = root.classList.contains('sk-adv'); l.append(c, document.createTextNode('Advanced'));
      c.onchange = function () { setAdv(c.checked, true); }; host.parentNode.insertBefore(l, host);
    }
    scan(); var t = 0, mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 100); });
    mo.observe(document.body, { childList: true, subtree: true });
    setInterval(function () { items.forEach(function (w) { if (w._upd && document.body.contains(w)) w._upd(); }); }, 600);   // values set by code (not by touch) stay in step
  });
})();
