/* Round floating Settings button of the owner studios (Mobile TV, Books, News Card).
   Bottom-right corner. It shows the saved logo (Brand & Theme) and falls back to a ⚙ icon when there is no logo.
   Tapping it: 1st = settings in the bottom half, 2nd = settings full screen, 3rd = preview full screen (layout: split-tv.css). */
(function () {
  'use strict';
  var de = document.documentElement;
  if (!de.classList.contains('m-settings')) return;

  function saved() {
    var l = '';
    try { l = (JSON.parse(localStorage.getItem('np_brand_v1') || 'null') || {}).logo || ''; } catch (e) {}
    if (!l) { try { l = localStorage.getItem('tk_logo') || ''; } catch (e) {} }
    return typeof l === 'string' && /^(data:image\/|https:\/\/|\/)/.test(l) ? l : '';
  }
  function refresh() {
    var l = saved();
    if (l) { de.style.setProperty('--logo', 'url("' + l.replace(/["\\\n\r]/g, function (c) { return encodeURIComponent(c); }) + '")'); de.classList.add('has-logo'); }
    else { de.style.removeProperty('--logo'); de.classList.remove('has-logo'); }
  }
  refresh();
  addEventListener('storage', refresh);
  addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.brandSync) refresh(); });
  setTimeout(refresh, 1500);   /* Brand sync may arrive just after load */

  /* 3 steps on every tap of the round button:
     closed (preview full screen) → half (preview top, settings bottom) → settings full screen → closed again.
     "sheet-open" = half or full; "sheet-full" = settings full screen. el = <html> (Mobile TV, Books) or #p-card (News Card). */
  function cycle(el) {
    if (!el) return;
    var c = el.classList;
    if (!c.contains('sheet-open')) { c.add('sheet-open'); c.remove('sheet-full'); }
    else if (!c.contains('sheet-full')) { c.add('sheet-full'); }
    else { c.remove('sheet-full'); c.remove('sheet-open'); }
  }

  window.StudioFab = {
    refresh: refresh,
    cycle: cycle,
    /* creates the floating button; onClick runs when it is tapped */
    make: function (onClick) {
      var old = document.querySelector('.ed-bottom'); if (old) old.remove();
      var bar = document.createElement('nav'); bar.className = 'ed-bottom';
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Settings';
      b.setAttribute('aria-label', 'Settings'); b.title = 'Settings';
      b.addEventListener('click', function () { refresh(); onClick(); });
      bar.appendChild(b); document.body.appendChild(bar);
      return bar;
    }
  };
})();
