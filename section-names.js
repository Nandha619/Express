/* Express Media — public section names (Articles, Shopping, …): set once in Settings → Articles.
   Kept in localStorage 'np_tabs' (as before) and shared with every visitor through kv 'tabs'. */
(function () {
  'use strict';
  var KEY = 'np_tabs', timer = 0;
  function get() { var n = {}; try { n = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} 
    /* older Inbox editor saved Books / News Card under keys the public page never read */
    if (n.book) { if (!n.books) n.books = n.book; delete n.book; }
    if (n.card) { if (!n.newscard) n.newscard = n.card; delete n.card; }
    return n; }
  function write(n) { try { localStorage.setItem(KEY, JSON.stringify(n)); return true; } catch (e) { return false; } }
  function same(a, b) { function c(o) { return JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k]]; })); } return c(a) === c(b); }
  function admin() { return !!(window.CLOUD && CLOUD.enabled && CLOUD.isAdmin()); }
  function publish(done) {
    if (!admin()) { if (done) done(false); return; }
    CLOUD.kvSet('tabs', get()).then(function () { if (done) done(true); }).catch(function () { if (done) done(false); });
  }
  window.SectionNames = {
    get: get,
    set: function (k, v, done) { var n = get(); v = String(v || '').trim(); if (v) n[k] = v; else delete n[k]; write(n); clearTimeout(timer); timer = setTimeout(function () { publish(done); }, 700); },
    /* take the shared copy; resolves true when the names on this device changed */
    sync: function () {
      if (!(window.CLOUD && CLOUD.enabled)) return Promise.resolve(false);
      return CLOUD.kvGet('tabs').then(function (r) {
        var v = r && r.value;
        if (!v) { if (admin() && Object.keys(get()).length) publish(); return false; }   /* first time: share what the owner already typed */
        if (same(v, get())) return false;
        return write(v) && same(v, get());
      }).catch(function () { return false; });
    }
  };
})();
