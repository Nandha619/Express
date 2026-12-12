/* Express Media — Brand: set once (admin ▸ Brand & Theme), every editor follows it. Stored on this device. */
(function () {
  'use strict';
  var KEY = 'np_brand_v1', FK = 'np_brand_follow_v1';
  function j(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function w(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var Brand = {
    get: function () { return j(KEY, {}); },
    /* public view: fields the admin hid (Brand.hide) read as empty everywhere */
    pub: function () {
      var b = Brand.get(), h = b.hide || [], o = Object.assign({}, b);
      ['phone', 'web', 'ig', 'qr', 'tagline', 'wm'].forEach(function (k) { if (h.indexOf(k) >= 0) o[k] = ''; });
      return o;
    },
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
      var b = Brand.pub(); if (!Brand.follow()[page]) return;
      function set(id, v) { var e = document.getElementById(id); if (!e) return; v = v || ''; if (!v && !b.v) return; if (e.value === v) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
      var map = { video: [['gPh', b.phone], ['gWm', b.wm]], books: [['f-wa', b.phone], ['f-web', b.web], ['f-ig', b.ig], ['f-qr', b.qr]] }[page] || [];
      map.forEach(function (m) { set(m[0], m[1]); });
      /* the duplicate boxes are hidden while the editor follows Brand — one place to change */
      function hide(el) { if (el) el.style.setProperty('display', 'none', 'important'); }
      var q = function (id) { return document.getElementById(id); };
      if (page === 'books' && q('f-wa')) {
        /* keep the Contact panel visible, but show where each value comes from and a button to change it (the inputs stay in the page, hidden, so the editor keeps working) */
        var cd = q('f-wa').closest('details'), cb = cd && cd.querySelector('.body');
        if (cb) {
          [].forEach.call(cb.children, function (c) { c.style.setProperty('display', 'none', 'important'); });
          var o0 = cb.querySelector('.br-note'); if (o0) o0.remove();
          var nt = document.createElement('div'); nt.className = 'br-note'; nt.style.cssText = 'display:grid;gap:6px;font-size:12px;line-height:1.5';
          var hd = document.createElement('div'); hd.style.fontWeight = '800'; hd.textContent = 'Shown in the contact bar — set once in Brand & Theme'; nt.appendChild(hd);
          [['WhatsApp', b.phone], ['Website', b.web], ['Instagram', b.ig], ['QR link', b.qr]].forEach(function (r) {
            var ln = document.createElement('div'); ln.textContent = r[0] + ': ' + (r[1] || '(not set — hidden in the video)'); nt.appendChild(ln);
          });
          var go = document.createElement('button'); go.type = 'button'; go.className = 'btn small'; go.textContent = '✎ Change in Brand & Theme';
          go.onclick = function () { try { if (window.parent && window.parent !== window) window.parent.postMessage({ brandOpen: 1 }, location.origin); else location.href = 'settings.html#theme'; } catch (e) { location.href = 'settings.html#theme'; } };
          nt.appendChild(go); cb.appendChild(nt);
        }
      }
      if (page === 'video') { if (q('gPh')) hide(q('gPh').closest('.row')); if (q('gWm') && b.wm) { var wi = q('gWm'); wi.disabled = true; wi.title = 'Set in Brand & Theme'; } }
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
