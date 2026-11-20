/* Express Media — Brand: set once (admin ▸ Brand & Theme), every editor follows it. Stored on this device. */
(function () {
  'use strict';
  var KEY = 'np_brand_v1', FK = 'np_brand_follow_v1';
  function j(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function w(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var Brand = {
    get: function () { return j(KEY, {}); },
    set: function (o) {
      var b = Object.assign(Brand.get(), o); b.v = Date.now(); var ok = w(KEY, b);
      try { if (window.CLOUD && CLOUD.enabled && CLOUD.isAdmin()) CLOUD.kvSet('brand', b).catch(function () {}); } catch (e) {}
      return ok;
    },
    /* cloud copy ('brand' in kv) is the master: newer copy wins, so every device shows the same Brand */
    sync: function () {
      return new Promise(function (ok) {
        try {
          if (!(window.CLOUD && CLOUD.enabled)) return ok(false);
          CLOUD.kvGet('brand').then(function (r) {
            var rv = r && r.value, lv = Brand.get();
            if (rv && (rv.v || 0) > (lv.v || 0)) { w(KEY, rv); ok(true); }
            else if (lv.v && (!rv || (lv.v || 0) > (rv.v || 0)) && CLOUD.isAdmin()) { CLOUD.kvSet('brand', lv).catch(function () {}); ok(false); }
            else ok(false);
          }).catch(function () { ok(false); });
        } catch (e) { ok(false); }
        setTimeout(function () { ok(false); }, 4000);
      });
    },
    follow: function () { return Object.assign({ video: true, books: true, card: true }, j(FK, {})); },
    setFollow: function (o) { return w(FK, Object.assign(Brand.follow(), o)); },
    /* fill an editor's own fields from Brand (fires the editor's own input handlers so it saves normally) */
    apply: function (page) {
      var b = Brand.get(); if (!Brand.follow()[page]) return;
      function set(id, v) { var e = document.getElementById(id); if (!e || !v || e.value === v) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
      var map = { video: [['gPh', b.phone], ['gWm', b.wm]], books: [['f-wa', b.phone], ['f-web', b.web], ['f-ig', b.ig], ['f-qr', b.qr]] }[page] || [];
      map.forEach(function (m) { set(m[0], m[1]); });
      /* the duplicate boxes are hidden while the editor follows Brand — one place to change */
      function hide(el) { if (el) el.style.setProperty('display', 'none', 'important'); }
      var q = function (id) { return document.getElementById(id); };
      if (page === 'books' && q('f-wa')) hide(q('f-wa').closest('details'));
      if (page === 'video') { if (q('gPh')) hide(q('gPh').closest('.row')); if (q('gWm')) hide(q('gWm').closest('label')); }
      var fid = { video: 'fLogo', books: 'logoFile' }[page], fe = fid && document.getElementById(fid), ak = 'np_brand_logo_' + page;
      if (b.logo && fe && localStorage.getItem(ak) !== String(b.lv || b.v)) {
        fetch(b.logo).then(function (r) { return r.blob(); }).then(function (bl) {
          var f = new File([bl], 'logo.png', { type: bl.type || 'image/png' }), dt = new DataTransfer(); dt.items.add(f); fe.files = dt.files;
          fe.dispatchEvent(new Event('change', { bubbles: true })); try { localStorage.setItem(ak, String(b.lv || b.v)); } catch (e) {}
        }).catch(function () {});
      }
    },
    logoFrom: function (file, max) {
      return new Promise(function (ok, no) {
        var r = new FileReader(); r.onerror = no; r.onload = function () {
          var im = new Image(); im.onerror = no; im.onload = function () {
            var s = Math.min(1, (max || 700) / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/png'));
          }; im.src = r.result;
        }; r.readAsDataURL(file);
      });
    }
  };
  window.Brand = Brand;
})();
