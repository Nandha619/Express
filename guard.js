/* Express Media 24x7 — public-page protection (visitors only; the owner's device is exempt).
   Honest limit: a web page can NOT block a phone's own screenshot button or a screen recorder — no website can.
   This layer makes casual saving hard: no long-press save / copy / drag / print, no selection, content hidden when the page loses visibility. */
(function () {
  'use strict';
  try { if (localStorage.getItem('np_admin_device') === '1') return; } catch (e) {}
  if (/settings\.html/.test(location.pathname)) return;
  var st = document.createElement('style');
  st.textContent = 'html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
    'input,textarea,[contenteditable=true]{-webkit-user-select:text;user-select:text}' +
    'img,canvas,video,svg{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none}' +
    'html.np-hide body{visibility:hidden!important}' +
    '@media print{html,body{display:none!important}}';
  document.head.appendChild(st);
  function typing(t) { return t && t.closest && t.closest('input,textarea,[contenteditable=true]'); }
  function stop(e) { if (!typing(e.target)) e.preventDefault(); }
  ['contextmenu', 'selectstart', 'dragstart', 'copy', 'cut'].forEach(function (n) { document.addEventListener(n, stop, true); });
  var t;
  function hideNow(ms) { document.documentElement.classList.add('np-hide'); clearTimeout(t); t = setTimeout(function () { if (!document.hidden) document.documentElement.classList.remove('np-hide'); }, ms || 1500); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) document.documentElement.classList.add('np-hide'); else hideNow(300); });
  addEventListener('beforeprint', function () { document.documentElement.classList.add('np-hide'); });
  addEventListener('afterprint', function () { hideNow(300); });
  document.addEventListener('keydown', function (e) {
    var k = e.key || '';
    var cmd = e.ctrlKey || e.metaKey;
    if (k === 'PrintScreen' || (cmd && /^(p|s|u)$/i.test(k)) || (e.metaKey && e.shiftKey && /^[345]$/.test(k)) || k === 'F12' || (cmd && e.shiftKey && /^(i|j|c)$/i.test(k))) {
      try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) {}
      hideNow(1500); e.preventDefault();
    }
  }, true);
  document.addEventListener('keyup', function (e) { if ((e.key || '') === 'PrintScreen') { try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) {} hideNow(1500); } }, true);
})();
