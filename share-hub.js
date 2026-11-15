/* செட்டிங்ஸ் → 📣 பகிர்: ஒரே இடத்தில் எழுதி இணையதளம் + Facebook/Instagram (Meta Business Suite) + WhatsApp-க்கு அனுப்புதல்.
   இணையதளம்: நேரடியாக வெளியாகும். Meta / WhatsApp: உலாவியில் இருந்து தானாக இடுவதற்கு Meta அனுமதிக்காது (சேவையகம் + API தேவை);
   அதனால் caption நகலெடுத்து, Business Suite-ஐத் திறந்து, படத்தைத் தயாராக வைக்கிறது. */
(function () {
  'use strict';
  var KINDS = { article: ['📝 Article', 'Articles'], shopping: ['🛒 Shop poster', 'Shopping'], events: ['🎪 Event poster', 'Events'] };
  var MEDIA = { tv: '📺 Mobile TV video', books: '📚 Books video', pdf: '📰 E-Paper PDF' };   /* இந்த app-ல் உருவாக்கியவை — நேரடியாகப் பகிர */
  var box, file = null, dataUrl = '', refresh = null;
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function shrink(f, max) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var q = .85, d = c.toDataURL('image/jpeg', q); while (d.length * .75 > 600000 && q > .4) { q -= .1; d = c.toDataURL('image/jpeg', q); } res(d);
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Could not read the image')); }; im.src = u;
    });
  }
  function copy(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; }); } catch (e) {}
    var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); return Promise.resolve(ok);
  }
  function blobOf(d) { var a = d.split(','), m = /:(.*?);/.exec(a[0])[1], b = atob(a[1]), n = b.length, u = new Uint8Array(n); while (n--) u[n] = b.charCodeAt(n); return new Blob([u], { type: m }); }

  function render() {
    box.innerHTML = '';
    var c = h('div', 'sc'); c.appendChild(h('h2', '', '📣 Share from one place'));
    c.appendChild(h('p', 'note', 'Anything made in this app — articles, posters, Mobile TV and Books videos, the E-Paper PDF — can be downloaded or shared from here. Tap Share and choose the app (WhatsApp, Facebook, Instagram, YouTube, X, Telegram…) — the caption goes with it. Articles and posters also publish on the website.'));
    var l0 = h('label', '', 'Publish as'), ks = h('select'); Object.keys(KINDS).forEach(function (k) { var o = h('option', '', KINDS[k][0]); o.value = k; ks.appendChild(o); }); Object.keys(MEDIA).forEach(function (k) { var o = h('option', '', MEDIA[k]); o.value = k; ks.appendChild(o); }); l0.appendChild(ks);
    var l1 = h('label', '', 'Title *'), ti = h('input'); ti.type = 'text'; ti.maxLength = 200; l1.appendChild(ti);
    var l2 = h('label', '', 'Caption / text * (used everywhere)'), tx = h('textarea'); tx.className = 'big'; tx.maxLength = 4000; l2.appendChild(tx);
    var row = h('div', 'st-row'), pick = h('label', 'btn', '📷 JPG image'), fi = h('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true; pick.appendChild(fi); pick.style.cursor = 'pointer'; row.appendChild(pick);
    var pv = h('div'); pv.style.cssText = 'max-width:220px'; var im = h('img'); im.style.cssText = 'width:100%;border-radius:10px;display:none'; pv.appendChild(im);
    fi.onchange = function (e) { var f = e.target.files[0]; e.target.value = ''; if (!f) return; shrink(f, 1200).then(function (d) { dataUrl = d; file = new File([blobOf(d)], 'post.jpg', { type: 'image/jpeg' }); im.src = d; im.style.display = 'block'; }).catch(function (x) { toast('⚠ ' + x.message); }); };
    var mb = h('div'); mb.style.cssText = 'display:grid;gap:8px;margin:8px 0';
    c.append(l0, l1, l2, row, pv, mb);
    var cur = null, vurl = '';
    function isMedia() { return !!MEDIA[ks.value]; }
    function readPdf() {
      return new Promise(function (res) {
        try {
          var r = indexedDB.open('epaper', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
          r.onerror = function () { res(null); };
          r.onsuccess = function () { var q = r.result.transaction('kv').objectStore('kv').get('pdf'); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; };
        } catch (e) { res(null); }
      });
    }
    function refreshMedia() {
      var m = isMedia(); row.style.display = pv.style.display = m ? 'none' : ''; mb.style.display = m ? 'grid' : 'none';
      l1.firstChild.nodeValue = m ? 'Title (optional)' : 'Title *'; l2.firstChild.nodeValue = m ? 'Caption / text (optional)' : 'Caption / text * (used everywhere)';
      if (vurl) { URL.revokeObjectURL(vurl); vurl = ''; } cur = null; mb.innerHTML = '';
      if (!m) return;
      if (ks.value === 'pdf') {
        mb.appendChild(h('p', 'note', 'Loading…'));
        readPdf().then(function (d) {
          mb.innerHTML = '';
          if (!d || !d.buf) { mb.appendChild(h('div', 'st-empty', 'No PDF yet — add today\'s issue in the E-Paper tab first.')); return; }
          var nm = d.name || 'Theekkathir.pdf'; cur = { blob: new Blob([d.buf], { type: 'application/pdf' }), name: nm, type: 'application/pdf' };
          mb.appendChild(h('b', '', '📰 ' + nm)); mb.appendChild(h('span', 'note', fmt(d.buf.byteLength)));
        });
        return;
      }
      VideoLib.list().then(function (all) {
        var a = all.filter(function (r) { return r.kind === ks.value; }); mb.innerHTML = '';
        if (!a.length) { mb.appendChild(h('div', 'st-empty', 'No ' + (ks.value === 'books' ? 'Books' : 'Mobile TV') + ' videos yet — render one in that tab and it will appear here.')); return; }
        var sel = h('select'); a.forEach(function (r, i) { var o = h('option', '', r.name + ' · ' + fmt(r.size) + ' · ' + when(r.ts)); o.value = i; sel.appendChild(o); });
        var v = h('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.style.cssText = 'width:100%;max-width:220px;aspect-ratio:9/16;object-fit:cover;border-radius:10px;background:#000';
        function pickV() { var r = a[+sel.value]; if (vurl) URL.revokeObjectURL(vurl); vurl = URL.createObjectURL(r.blob); v.src = vurl; cur = { blob: r.blob, name: r.name, type: 'video/mp4', id: r.id }; if (r.caption && !tx.value.trim()) tx.value = r.caption; }
        sel.onchange = pickV; pickV(); mb.append(sel, v);
      });
    }
    ks.onchange = refreshMedia;

    function caption() { return (ti.value.trim() + '\n\n' + tx.value.trim()).trim(); }
    function valid() { if (isMedia()) return true; if (!ti.value.trim() || !tx.value.trim()) { toast('Title and text are both required'); return false; } return true; }
    function publishSite() {
      var S = window.ArticleStore.forKind(ks.value), k = ks.value, t = tx.value.trim();
      return S.submit({ kind: k, name: k === 'article' ? 'Express Media' : '-', role: k === 'article' ? 'நிர்வாகம்' : '', title: ti.value.trim(), summary: t.slice(0, 280), body: t, photo: dataUrl, cutout: false, extra: '' })
        .then(function (id) { return S.setStatus(id, 'approved'); });
    }
    var b = h('div', 'st-row');
    function btn(txt, cls, fn, only) { var x = h('button', cls, txt); x.type = 'button'; x.onclick = fn; x.dataset.only = only || ''; b.appendChild(x); return x; }
    function fileOf() { return cur ? new File([cur.blob], cur.name, { type: cur.type }) : null; }
    function needMedia() { if (!cur) { toast('Nothing to share yet'); return false; } return true; }
    function shareFile() {
      if (!needMedia()) return; var f = fileOf(), data = { files: [f], title: cur.name }, cp = caption(); if (cp) data.text = cp;
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share(data).catch(function () {});
      else { dlBlob(cur); if (cp) copy(cp); toast('⬇ Downloaded' + (cp ? ' · caption copied' : '') + ' — open the app and attach it'); }
    }
    function shareSite() {
      if (!valid()) return; var data = { title: ti.value.trim(), text: caption() };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
      if (navigator.share) navigator.share(data).catch(function () {});
      else { copy(caption()); if (dataUrl) { var a = h('a'); a.href = dataUrl; a.download = 'post.jpg'; document.body.appendChild(a); a.click(); a.remove(); } toast('Sharing is not supported here — image downloaded, caption copied'); }
    }
    function dlBlob(r) { var u = URL.createObjectURL(r.blob), a = h('a'); a.href = u; a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
    /* ----- இணையதளம் வகை (article / poster) ----- */
    btn('📤 Share', '', shareSite, 'site');
    btn('🚀 Publish on website + Share', 'alt', function () {
      if (!valid()) return;
      publishSite().then(function () { toast('✔ Published on the website'); shareSite(); }).catch(function (e) { toast('⚠ Could not publish on the website: ' + e.message); });
    }, 'site');
    btn('🌐 Publish on the website only', 'alt', function () { if (!valid()) return; publishSite().then(function () { toast('✔ Published on the website'); }).catch(function (e) { toast('⚠ ' + e.message); }); }, 'site');
    btn('⬇ Download image', 'alt', function () { if (!dataUrl) { toast('Add an image first'); return; } var a = h('a'); a.href = dataUrl; a.download = 'post.jpg'; document.body.appendChild(a); a.click(); a.remove(); }, 'site');
    /* ----- வீடியோ / PDF வகை ----- */
    btn('📤 Share', '', shareFile, 'media');
    btn('⬇ Download', 'alt', function () { if (needMedia()) dlBlob(cur); }, 'media');
    var del = btn('🗑 Delete video', 'alt', function () { if (!cur || !cur.id) { toast('Only videos can be deleted here'); return; } if (confirm('Delete this video?')) VideoLib.remove(cur.id).then(refreshMedia); }, 'media');
    /* ----- இரண்டுக்கும் ----- */
    btn('📋 Copy caption', 'alt', function () { var cp = caption(); if (!cp) { toast('Write a caption first'); return; } copy(cp).then(function () { toast('✔ Copied'); }); });
    function syncBtns() { var m = isMedia(); [].forEach.call(b.children, function (x) { var o = x.dataset.only; x.style.display = (o === 'media' && !m) || (o === 'site' && m) || (x === del && ks.value === 'pdf') ? 'none' : ''; }); }
    ks.addEventListener('change', syncBtns); refreshMedia(); syncBtns(); refresh = function () { if (isMedia()) refreshMedia(); };
    c.appendChild(b); box.appendChild(c);

    var g = h('div', 'sc'); g.appendChild(h('h2', '', 'ℹ What is automatic, what is manual?'));
    var ul = h('div', 'note'); ul.style.cssText = 'line-height:1.9;white-space:pre-wrap';
    ul.textContent = '✔ Website: publishes directly with one click.\n▸ Share: opens your phone’s share sheet with the file and caption — choose any app there (WhatsApp, Facebook, Instagram, YouTube, X…).\n▸ Download: saves the file so you can attach it yourself. Apps cannot be posted to automatically from a browser.';
    g.appendChild(ul); box.appendChild(g);
  }
  /* ---------- 🎞 My videos: Mobile TV / Books-ல் தயாரான MP4 — பதிவிறக்கம் அல்லது WhatsApp Status ---------- */
  var urls = [];
  function fmt(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function when(ts) { var d = new Date(ts); return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function dl(r) { var u = URL.createObjectURL(r.blob), a = h('a'); a.href = u; a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
  function shareVideo(r) {
    var f = new File([r.blob], r.name, { type: 'video/mp4' }), d = { files: [f], title: r.name }; if (r.caption) d.text = r.caption;
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share(d).catch(function () {});   /* share sheet → any app */
    } else { dl(r); if (r.caption) copy(r.caption); toast('⬇ Downloaded' + (r.caption ? ' · caption copied' : '') + ' — open the app and attach it'); }
  }
  function mountVideos(el, onCount) {
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    if (!window.VideoLib) { el.textContent = ''; return; }
    VideoLib.list().then(function (a) {
      el.innerHTML = ''; if (onCount) onCount(a.length);
      var c = h('div', 'sc');
      c.appendChild(h('p', 'note', 'Videos you render in Mobile TV and Books are saved here automatically. Download them, or tap Share and choose the app. A thumbnail with all the headlines is saved with each Combo video.'));
      if (!a.length) c.appendChild(h('div', 'st-empty', 'No videos yet — render one in Mobile TV or Books.'));
      a.forEach(function (r) {
        var row = h('div', 'vrow'), u = URL.createObjectURL(r.blob); urls.push(u);
        row.style.cssText = 'display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;align-items:start;padding:8px 0;border-top:1px solid var(--s-line)';
        var v = h('video'); v.src = u; if (r.thumb) { var tu = URL.createObjectURL(r.thumb); urls.push(tu); v.poster = tu; } v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.style.cssText = 'width:96px;aspect-ratio:9/16;object-fit:cover;border-radius:8px;background:#000';
        var side = h('div'); side.style.cssText = 'display:grid;gap:6px;min-width:0';
        var nm = h('b', '', (r.kind === 'books' ? '📚 ' : '📺 ') + r.name); nm.style.cssText = 'font-size:13px;word-break:break-all';
        var meta = h('span', 'note', (r.kind === 'books' ? 'Books' : 'Mobile TV') + ' · ' + fmt(r.size) + ' · ' + when(r.ts));
        var acts = h('div', 'st-row');
        function b(t, cls, fn) { var x = h('button', cls, t); x.type = 'button'; x.onclick = fn; acts.appendChild(x); }
        b('⬇ Download', '', function () { dl(r); });
        b('📤 Share', 'alt', function () { shareVideo(r); });
        if (r.thumb) b('🖼 Thumbnail', 'alt', function () { dl({ blob: r.thumb, name: r.name.replace(/\.mp4$/i, '') + '-thumbnail.jpg' }); });
        b('🗑', 'alt', function () { if (confirm('Delete this video?')) VideoLib.remove(r.id).then(function () { mountVideos(el, onCount); }); });
        side.append(nm, meta, acts); row.append(v, side); c.appendChild(row);
      });
      el.appendChild(c);
    });
  }
  window.ShareHub = { mount: function (el) { box = el; if (!box.firstChild) render(); else if (refresh) refresh(); }, mountVideos: mountVideos };
})();
