/* Round floating Settings button of the owner studios (Mobile TV, Books, News Card).
   Bottom-right corner. It shows the saved logo (Brand & Theme) and falls back to a ⚙ icon when there is no logo.
   Tapping it opens the settings in the bottom half of the screen and tapping again closes them (layout: split-tv.css). */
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

  window.StudioFab = {
    refresh: refresh,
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
