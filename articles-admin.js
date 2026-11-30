/* செட்டிங்ஸ் → Articles: அட்மின் ஒப்புதல் பலகை.
   காத்திருப்பு (pending) கட்டுரைகளை ஏற்கலாம் / நிராகரிக்கலாம் / நீக்கலாம். ஏற்றவை மட்டுமே முதன்மைப் பக்கத்தில் தெரியும். */
(function () {
  'use strict';
  var KIND = { article: ['📝', 'Articles', 'Article'], shopping: ['🛒', 'Shopping', 'Product'], events: ['🎪', 'Events', 'Event'] };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function create(box0, kind) {
  var S = window.ArticleStore.forKind(kind);
  var box = box0, filter = 'pending', all = [], K = KIND[kind] || KIND.article;
  var STAT = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  var date = function (ms) { try { return new Date(ms).toLocaleString('ta-IN', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } };

  function render() {
    box.innerHTML = '';
    var names = {}; try { names = JSON.parse(ls('np_tabs') || '{}') || {}; } catch (e) {}
    var c = h('div', 'sc'); var hd = h('h2', '', K[0] + ' ' + (names[kind] || K[1]) + ' — admin approval'); c.appendChild(hd);
    var l1 = h('label', '', 'Section name (shown on the front page)'), nm = h('input'); nm.type = 'text'; nm.value = names[kind] || ''; nm.placeholder = K[1]; l1.appendChild(nm); c.appendChild(l1);
    nm.oninput = function () { var v = nm.value.trim(); if (v) names[kind] = v; else delete names[kind]; ls('np_tabs', JSON.stringify(names)); hd.textContent = K[0] + ' ' + (names[kind] || K[1]) + ' — admin approval'; };
    var mode = h('p', 'note', S.mode === 'cloud'
      ? 'Shared mode: posts written by anyone arrive here as pending.'
      : '⚠ Test mode: data stays on this device only (localStorage).');
    c.appendChild(mode); box.appendChild(c);
    if (!S.isAdmin()) return login();
    panel();
  }

  function login() {
    var c = h('div', 'sc'); c.appendChild(h('h2', '', '🔐 Admin sign-in')); c.appendChild(h('p', 'note', 'Sign in with the lock screen (one sign-in for the whole admin panel).'));
    var go = h('button', '', '🔒 Open sign-in'); go.type = 'button'; go.onclick = function () { var l = document.getElementById('ownerLockBtn'); if (l) l.click(); else location.href = 'settings.html'; }; c.appendChild(go); box.appendChild(c);
  }

  function panel() {
    var head = h('div', 'sc'), tabs = h('div', 'st-row');
    Object.keys(STAT).forEach(function (k) {
      var n = all.filter(function (a) { return a.status === k; }).length;
      var b = h('button', k === filter ? '' : 'alt', STAT[k] + ' (' + n + ')'); b.type = 'button';
      b.onclick = function () { filter = k; render(); draw(); }; tabs.appendChild(b);
    });
    var rf = h('button', 'alt', '↻ Refresh'); rf.type = 'button'; rf.onclick = load; tabs.appendChild(rf);
    if (S.mode === 'cloud') { var lo = h('button', 'warn', 'Sign out'); lo.type = 'button'; lo.onclick = function () { S.logout(); render(); }; tabs.appendChild(lo); }
    head.appendChild(tabs); box.appendChild(head);
    var out = h('div', '', ''); out.id = 'artList'; out.style.cssText = 'display:grid;gap:12px'; box.appendChild(out); draw();
  }

  function draw() {
    var out = document.getElementById('artList'); if (!out) return; out.innerHTML = '';
    var rows = all.filter(function (a) { return a.status === filter; });
    if (!rows.length) { out.appendChild(h('div', 'st-empty', 'No posts in this section.')); return; }
    rows.forEach(function (a) {
      var c = h('div', 'sc'), top = h('div'); top.style.cssText = 'display:flex;gap:12px;align-items:flex-start';
      var im = h('div'); im.style.cssText = 'width:64px;height:80px;flex:none;border-radius:10px;overflow:hidden;display:grid;place-items:center;font-weight:800;font-size:26px;background:repeating-conic-gradient(rgba(128,128,128,.18) 0 25%,transparent 0 50%) 0 0/12px 12px';
      if (a.photo) { var p = h('img'); p.src = a.photo; p.alt = ''; p.style.cssText = 'width:100%;height:100%;object-fit:contain;object-position:bottom'; im.appendChild(p); } else im.textContent = (a.name || '✍').charAt(0);
      var tx = h('div'); tx.style.cssText = 'min-width:0;display:grid;gap:2px';
      var t = h('strong', '', a.title); t.style.overflowWrap = 'anywhere';
      var by = h('span', 'note', a.name + (a.role && a.role !== '-' ? ' · ' + a.role : '') + (a.extra ? ' · ' + a.extra : '') + (a.photo && kind === 'article' ? (a.cutout ? ' · ✂ cut-out' : ' · (original photo)') : ''));
      var dt = h('span', 'note', date(a.createdAt)); tx.append(t, by, dt); top.append(im, tx); c.appendChild(top);
      c.appendChild(h('p', 'note', a.summary));
      var det = document.createElement('details'), sm = h('summary', '', 'Read full details'), bd = h('div', 'body'); bd.style.cssText = 'white-space:pre-wrap;line-height:1.8;overflow-wrap:anywhere';
      bd.textContent = a.body; det.append(sm, bd); c.appendChild(det);
      var ks = Vis.keysFor(kind);
      if (ks.length) {
        var vd = document.createElement('details'), vs = h('summary', '', '👁 பொது பக்கத்தில் காட்டுவது / மறைப்பது'), vw = h('div', ''); vw.style.cssText = 'display:grid;gap:6px;padding:6px 0';
        vd.append(vs, vw); c.appendChild(vd);
        ks.forEach(function (kk) {
          var lb = h('label', ''); lb.style.cssText = 'display:flex;gap:8px;align-items:center'; var cb = h('input'); cb.type = 'checkbox'; cb.checked = Vis.shown(a, kk[0]);
          cb.onchange = function () {
            var hid = ks.map(function (x) { return x[0]; }).filter(function (x) { return x === kk[0] ? !cb.checked : Vis.hidden(a, x); });
            cb.disabled = true; S.setHide(a, hid).then(function () { toast(cb.checked ? '✔ காட்டப்படும்' : '✔ மறைக்கப்பட்டது'); load(); }).catch(function (e) { toast('⚠ ' + e.message); cb.disabled = false; cb.checked = !cb.checked; });
          };
          lb.append(cb, ' ' + kk[1]); vw.appendChild(lb);
        });
      }
      var row = h('div', 'st-row');
      function btn(txt, cls, fn) { var b = h('button', cls, txt); b.type = 'button'; b.onclick = function () { b.disabled = true; fn().then(load).catch(function (e) { toast('⚠ ' + e.message); b.disabled = false; if (/sign-in|Session/i.test(e.message)) render(); }); }; row.appendChild(b); }
      if (k === 'book') {
      var ob = h('button', '', '🎬 Open in video editor (render & download MP4)'); ob.type = 'button';
      ob.onclick = function () { try { localStorage.setItem('bk_import', JSON.stringify({ title: a.title, author: a.name, publisher: a.role, genre: a.extra, body: a.body, photo: a.photo, photos: a.photos })); } catch (e) { toast('⚠ Storage full'); return; } openBookImport(); };
      row.appendChild(ob);
    }
    var dt0 = null;
    if (k === 'shopping') {
      var wr = h('label', '', '📅 Show this ad until'); dt0 = h('input'); dt0.type = 'date';
      var d30 = new Date(Date.now() + 30 * 864e5); dt0.value = a.until || d30.toISOString().slice(0, 10); wr.appendChild(dt0); c.appendChild(wr);
      if (a.status === 'approved') btn('📅 Save date', 'alt', function () { return Sx.setUntil(a, dt0.value).then(function () { toast('✔ Date saved'); }); });
    }
    if (a.status !== 'approved') btn('✔ Approve (show on front page)', '', function () { return S.setStatus(a.id, 'approved').then(function () { toast('✔ Approved'); }); });
      if (a.status === 'approved') btn('⏸ Take off front page', 'alt', function () { return S.setStatus(a.id, 'pending').then(function () { toast('Moved back to pending'); }); });
      if (a.status === 'pending') btn('✖ Reject', 'alt', function () { return S.setStatus(a.id, 'rejected').then(function () { toast('Rejected'); }); });
      btn('🗑 Delete', 'warn', function () { if (!confirm('Delete this post permanently?')) return Promise.reject(new Error('Cancelled')); return S.remove(a.id).then(function () { toast('Deleted'); }); });
      c.appendChild(row); out.appendChild(c);
    });
  }

  function load() {
    if (!S.isAdmin()) return render();
    return S.listAll(kind).then(function (l) { all = l; render(); }).catch(function (e) {
      if (/sign-in|Session|401|403|PERMISSION/i.test(e.message)) { S.logout(); } else toast('⚠ ' + e.message);
      render();
    });
  }
  return { mount: function (el) { box = el; if (S.isAdmin()) load(); else render(); } };
  }
  var inst = {};
  window.ArticleAdmin = { mount: function (el, kind) { kind = kind || 'article'; (inst[kind] = inst[kind] || create(el, kind)).mount(el); } };
})();

/* ===== ஒருங்கிணைந்த "பதிவுகள்" பெட்டி: Articles + Shopping (விளம்பரம்) + Events — ஒரே ஒப்புதல் பலகை =====
   வகை சிப் (எல்லாம் / கட்டுரை / விளம்பரம் / நிகழ்வு) + நிலைத் தாவல் (காத்திருப்பு / ஏற்றவை / நிராகரித்தவை).
   ஒவ்வொரு பதிவும் அதன் சொந்த store மூலமே ஏற்கப்படும் / நிராகரிக்கப்படும் / நீக்கப்படும் (தரவு அமைப்பு மாறவில்லை). */
(function () {
  'use strict';
  var KINDS = ['article', 'shopping', 'events', 'book', 'card'];
  var KIND = { article: ['📝', 'Articles', 'Article'], shopping: ['🛒', 'Shopping', 'Ad'], events: ['🎪', 'Events', 'Event'], book: ['📚', 'Books', 'Book'], card: ['🗞️', 'News Cards', 'News Card'] };
  var STAT = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };
  var st = { box: null, typ: 'all', stat: 'pending', all: [], listed: false, onCount: null };
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function toast(m) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  var date = function (ms) { try { return new Date(ms).toLocaleString('ta-IN', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } };
  function S(k) { return window.ArticleStore.forKind(k); }
  function names() { try { return JSON.parse(lsGet('np_tabs') || '{}') || {}; } catch (e) { return {}; } }
  function label(k) { return names()[k] || KIND[k][1]; }
  function isAdmin() { return S('article').isAdmin(); }
  function pendingN(k) { return st.all.filter(function (a) { return a._k === k && a.status === 'pending'; }).length; }
  function totalPending() { return st.all.filter(function (a) { return a.status === 'pending'; }).length; }
  function notify() { if (st.onCount) try { st.onCount(totalPending()); } catch (e) {} }

  function load() {
    if (!isAdmin()) { st.all = []; st.listed = false; return render(); }
    var firstErr = null;
    return Promise.all(KINDS.map(function (k) {
      return S(k).listAll().then(function (l) { return l.map(function (a) { a._k = k; return a; }); }).catch(function (e) { firstErr = firstErr || e; return []; });
    })).then(function (lists) {
      st.all = [].concat.apply([], lists).sort(function (a, b) { return b.createdAt - a.createdAt; });
      st.listed = true; notify();
      if (firstErr) {
        if (/sign-in|Session|401|403|PERMISSION/i.test(firstErr.message)) S('article').logout(); else toast('⚠ ' + firstErr.message);
      }
      render();
    });
  }

  function render() {
    var box = st.box; if (!box) return; box.innerHTML = '';
    var c = h('div', 'sc'); c.appendChild(h('h2', '', '📥 Posts — admin approval'));
    c.appendChild(h('p', 'note', S('article').mode === 'cloud'
      ? 'Articles, Shopping and Events in one place. Pending posts arrive here; only approved ones show on the front page.'
      : '⚠ Test mode: data stays on this device only (localStorage).'));
    var det = document.createElement('details'); det.className = 'in';
    var sm = h('summary', '', '✏ Section names (shown on the front page; one-time)'); det.appendChild(sm);
    var nm = names(), bd = h('div', 'subb'); bd.style.cssText = 'display:grid;gap:10px;padding:10px 0 0';
    KINDS.forEach(function (k) {
      var l = h('label', '', KIND[k][0] + ' ' + KIND[k][1]), i = h('input'); i.type = 'text'; i.value = nm[k] || ''; i.placeholder = KIND[k][1];
      i.oninput = function () { var n = names(), v = i.value.trim(); if (v) n[k] = v; else delete n[k]; lsSet('np_tabs', JSON.stringify(n)); };
      i.onchange = function () { render(); };
      l.appendChild(i); bd.appendChild(l);
    });
    det.appendChild(bd); c.appendChild(det); box.appendChild(c);
    if (!isAdmin()) return login();
    panel();
  }

  function login() {
    var c = h('div', 'sc'); c.appendChild(h('h2', '', '🔐 Admin sign-in')); c.appendChild(h('p', 'note', 'Sign in with the lock screen (one sign-in for the whole admin panel).'));
    var go = h('button', '', '🔒 Open sign-in'); go.type = 'button'; go.onclick = function () { var l = document.getElementById('ownerLockBtn'); if (l) l.click(); else location.href = 'settings.html'; }; c.appendChild(go); st.box.appendChild(c);
  }

  function panel() {
    var box = st.box, head = h('div', 'sc');
    var types = h('div', 'st-row'); types.setAttribute('role', 'tablist'); types.setAttribute('aria-label', 'Type');
    function chip(key, txt, n) {
      var b = h('button', st.typ === key ? '' : 'alt', txt + (n ? ' · ' + n : '')); b.type = 'button'; b.setAttribute('aria-pressed', st.typ === key ? 'true' : 'false');
      b.onclick = function () { st.typ = key; render(); }; types.appendChild(b);
    }
    chip('all', 'All', totalPending());
    KINDS.forEach(function (k) { chip(k, KIND[k][0] + ' ' + KIND[k][2], pendingN(k)); });
    head.appendChild(types);
    var tabs = h('div', 'st-row');
    function inType(a) { return st.typ === 'all' || a._k === st.typ; }
    Object.keys(STAT).forEach(function (k) {
      var n = st.all.filter(function (a) { return inType(a) && a.status === k; }).length;
      var b = h('button', k === st.stat ? '' : 'alt', STAT[k] + ' (' + n + ')'); b.type = 'button';
      b.onclick = function () { st.stat = k; render(); }; tabs.appendChild(b);
    });
    var rf = h('button', 'alt', '↻ Refresh'); rf.type = 'button'; rf.onclick = load; tabs.appendChild(rf);
    if (S('article').mode === 'cloud') { var lo = h('button', 'warn', 'Sign out'); lo.type = 'button'; lo.onclick = function () { S('article').logout(); st.all = []; render(); }; tabs.appendChild(lo); }
    head.appendChild(tabs); box.appendChild(head);
    if (st.typ === 'shopping') box.appendChild(payCard());
    var out = h('div'); out.style.cssText = 'display:grid;gap:12px'; box.appendChild(out);
    var rows = st.all.filter(function (a) { return inType(a) && a.status === st.stat; });
    if (!st.listed) { out.appendChild(h('div', 'st-empty', 'Loading…')); return; }
    if (!rows.length) { out.appendChild(h('div', 'st-empty', 'No posts in this section.')); return; }
    rows.forEach(function (a) { out.appendChild(card(a)); });
  }

  /* Shopping: the page buyers see after they submit an ad (your own JPG price list / QR + contact) */
  function payCard() {
    var c = h('div', 'sc'); c.appendChild(h('h2', '', '💳 Ad payment page (shown after a visitor submits an ad)'));
    var CL = window.CLOUD, cur = { phone: '', fee: 'Ad fee ₹100 · valid 1 month', url: '' };
    var img = h('img'); img.alt = ''; img.style.cssText = 'max-width:100%;max-height:260px;border-radius:10px;display:none;margin:6px 0';
    var l1 = h('label', '', 'Fee text'), fee = h('input'); fee.type = 'text'; fee.maxLength = 120; l1.appendChild(fee);
    var l2 = h('label', '', 'Contact phone / WhatsApp (shown as Call + WhatsApp buttons)'), ph = h('input'); ph.type = 'tel'; ph.maxLength = 15; l2.appendChild(ph);
    var row = h('div', 'st-row'), up = h('button', '', '⬆ Upload JPG price list / QR'), sv = h('button', 'alt', '💾 Save text'), rm = h('button', 'warn', '🗑 Remove JPG'); [up, sv, rm].forEach(function (b) { b.type = 'button'; row.appendChild(b); });
    var f = h('input'); f.type = 'file'; f.accept = 'image/*'; f.hidden = true;
    c.append(img, l1, l2, row, f, h('p', 'note', 'Upload your own JPG (price list, GPay QR, contact). Visitors see it right after they submit an ad.'));
    function paint() { fee.value = cur.fee; ph.value = cur.phone; img.style.display = cur.url ? '' : 'none'; if (cur.url) img.src = cur.url; }
    paint();
    if (CL && CL.enabled) CL.kvGet('shopcfg').then(function (r) { if (r && r.value) { cur = Object.assign(cur, r.value); paint(); } }).catch(function () {});
    function save(extra) { cur.fee = fee.value; cur.phone = ph.value.replace(/[^\d+]/g, ''); if (extra) Object.assign(cur, extra); return CL.kvSet('shopcfg', cur).then(function () { toast('✔ Saved for everyone'); paint(); }).catch(function (e) { toast('⚠ ' + e.message); }); }
    up.onclick = function () { f.click(); };
    f.onchange = function () { var x = f.files[0]; if (!x) return; if (!(CL && CL.enabled && CL.isAdmin())) { toast('Sign in as admin'); return; } CL.putSlot('shoppay', x).then(function (row) { return save({ url: row && row.value && row.value.url || '' }); }).catch(function (e) { toast('⚠ ' + e.message); }); };
    sv.onclick = function () { if (CL && CL.isAdmin()) save(); else toast('Sign in as admin'); };
    rm.onclick = function () { if (CL && CL.isAdmin()) CL.clearSlot('shoppay').then(function () { return save({ url: '' }); }); };
    return c;
  }


  /* ✏ Edit: any post, pending or already published */
  var EF = {
    article: [['title', 'Title'], ['name', 'Writer name'], ['role', 'Designation'], ['summary', 'Summary', 'ta'], ['body', 'Article', 'tb']],
    shopping: [['title', 'Title'], ['name', 'Seller name'], ['role', 'Phone / contact'], ['extra', 'Price / category'], ['summary', 'Summary', 'ta'], ['body', 'Details', 'tb'], ['until', 'Show until', 'date']],
    events: [['title', 'Title'], ['name', 'Name'], ['summary', 'Caption', 'ta']],
    book: [['title', 'Title'], ['name', 'Author'], ['role', 'Publisher'], ['extra', 'Genre'], ['summary', 'Summary', 'ta'], ['body', 'Details (company · prices · WhatsApp · Website · Instagram lines)', 'tb']],
    card: [['title', 'Headline'], ['summary', 'Summary', 'ta']]
  };
  function shrink(file, max) {
    return new Promise(function (ok, no) {
      var r = new FileReader(); r.onerror = no; r.onload = function () {
        var im = new Image(); im.onerror = no; im.onload = function () {
          var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL(/png/i.test(file.type) ? 'image/png' : 'image/jpeg', .85));
        }; im.src = r.result;
      }; r.readAsDataURL(file);
    });
  }
  function editBtn(a, k, Sx, host) {
    var b = h('button', 'alt', '✏ Edit'); b.type = 'button';
    b.onclick = function () {
      if (host.querySelector('.ed-box')) { host.querySelector('.ed-box').remove(); return; }
      b.disabled = true;
      Sx.full(a).then(function () {
        b.disabled = false;
        var box = h('div', 'ed-box'); box.style.cssText = 'display:grid;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--s-line,#ccc)';
        var ins = {}; var photo = a.photo || '', photos = a.photos || '';
        (EF[k] || EF.article).forEach(function (f) {
          var l = h('label', '', f[1]), i = f[2] === 'ta' || f[2] === 'tb' ? h('textarea') : h('input');
          if (f[2] === 'ta' || f[2] === 'tb') i.rows = f[2] === 'tb' ? 8 : 3; if (f[2] === 'date') i.type = 'date'; else if (!i.rows) i.type = 'text';
          i.value = a[f[0]] || ''; if (f[0] === 'name' || f[0] === 'role') { if (i.value === '-') i.value = ''; }
          ins[f[0]] = i; l.appendChild(i); box.appendChild(l);
        });
        if (k !== 'card') {
          var pl = h('div', 'st-row'), pv = h('img'); pv.style.cssText = 'width:56px;height:70px;object-fit:contain;border-radius:8px;display:' + (photo && photo.indexOf('lazy:') !== 0 ? '' : 'none'); if (photo && photo.indexOf('lazy:') !== 0) pv.src = photo;
          var fi = h('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true;
          var up = h('button', 'alt', '🖼 Replace photo'), rm = h('button', 'alt', 'Remove photo'); up.type = rm.type = 'button';
          up.onclick = function () { fi.click(); };
          fi.onchange = function () { var x = fi.files[0]; if (!x) return; shrink(x, 1100).then(function (u) { photo = u; pv.src = u; pv.style.display = ''; }).catch(function () { toast('⚠ Could not read that image'); }); };
          rm.onclick = function () { photo = ''; pv.style.display = 'none'; };
          pl.append(pv, up, rm, fi); box.appendChild(pl);
          if (k === 'book') {
            var bl = h('div', 'st-row'), bv = h('img'); bv.style.cssText = 'width:56px;height:70px;object-fit:contain;border-radius:8px;display:' + (photos && photos.indexOf('lazy:') !== 0 ? '' : 'none'); if (photos && photos.indexOf('lazy:') !== 0) bv.src = photos;
            var bf = h('input'); bf.type = 'file'; bf.accept = 'image/*'; bf.hidden = true;
            var bu = h('button', 'alt', '🖼 Replace back cover'), br = h('button', 'alt', 'Remove back cover'); bu.type = br.type = 'button';
            bu.onclick = function () { bf.click(); };
            bf.onchange = function () { var x = bf.files[0]; if (!x) return; shrink(x, 1100).then(function (u) { photos = u; bv.src = u; bv.style.display = ''; }).catch(function () { toast('⚠ Could not read that image'); }); };
            br.onclick = function () { photos = ''; bv.style.display = 'none'; };
            bl.append(bv, bu, br, bf); box.appendChild(bl);
          }
        }
        var ar = h('div', 'st-row'), sv = h('button', '', '💾 Save changes'), cn = h('button', 'alt', 'Cancel'); sv.type = cn.type = 'button';
        cn.onclick = function () { box.remove(); };
        sv.onclick = function () {
          var f = {}; Object.keys(ins).forEach(function (n) { var v = ins[n].value.trim(); if ((n === 'name' || n === 'role') && !v) v = '-'; f[n] = v; });
          if (!f.title) { toast('Title is required'); return; }
          if (k !== 'card') { f.photo = photo; if (photo !== a.photo && k === 'article') f.cutout = false; }
          if (k === 'book') f.photos = photos;
          sv.disabled = true;
          Sx.update(a, f).then(function () { toast('✔ Saved' + (a.status === 'approved' ? ' — live on the front page' : '')); load(); }).catch(function (e) { toast('⚠ ' + e.message); sv.disabled = false; });
        };
        ar.append(sv, cn); box.appendChild(ar); host.appendChild(box);
      });
    };
    return b;
  }
  function card(a) {
    var k = a._k, Sx = S(k), c = h('div', 'sc'), top = h('div'); top.style.cssText = 'display:flex;gap:12px;align-items:flex-start';
    var im = h('div'); im.style.cssText = 'width:64px;height:80px;flex:none;border-radius:10px;overflow:hidden;display:grid;place-items:center;font-weight:800;font-size:26px;background:repeating-conic-gradient(rgba(128,128,128,.18) 0 25%,transparent 0 50%) 0 0/12px 12px';
    if (a.photo) { var p = h('img'); p.src = a.photo; p.alt = ''; p.style.cssText = 'width:100%;height:100%;object-fit:contain;object-position:bottom'; im.appendChild(p); } else im.textContent = (a.name && a.name !== '-' ? a.name : a.title || '✍').charAt(0);
    var tx = h('div'); tx.style.cssText = 'min-width:0;display:grid;gap:2px';
    var badge = h('span', 'note', KIND[k][0] + ' ' + label(k)); badge.style.fontWeight = '800';
    var t = h('strong', '', a.title); t.style.overflowWrap = 'anywhere';
    var by = h('span', 'note', (a.name && a.name !== '-' ? a.name : '') + (a.role && a.role !== '-' ? ' · ' + a.role : '') + (a.extra ? ' · ' + a.extra : '') + (a.photo && k === 'article' ? (a.cutout ? ' · ✂ cut-out' : ' · (original photo)') : ''));
    var dt = h('span', 'note', date(a.createdAt)); tx.append(badge, t, by, dt); top.append(im, tx); c.appendChild(top);
    c.appendChild(h('p', 'note', a.summary));
    var det = document.createElement('details'), sm = h('summary', '', 'Read full details'), bd = h('div', 'body'); bd.style.cssText = 'white-space:pre-wrap;line-height:1.8;overflow-wrap:anywhere';
    bd.textContent = a.body; det.append(sm, bd); c.appendChild(det);
    var row = h('div', 'st-row');
    function btn(txt, cls, fn) { var b = h('button', cls, txt); b.type = 'button'; b.onclick = function () { b.disabled = true; fn().then(load).catch(function (e) { toast('⚠ ' + e.message); b.disabled = false; if (/sign-in|Session/i.test(e.message)) render(); }); }; row.appendChild(b); }
    /* Books: Edit opens the Books settings directly and loads this book there for changes (no inline form) */
    if (k === 'book') {
      var ob = h('button', '', '✏ Edit in Books'); ob.type = 'button';
      ob.onclick = function () { try { localStorage.setItem('bk_import', JSON.stringify({ id: a.id, title: a.title, author: a.name, publisher: a.role, genre: a.extra, body: a.body, photo: a.photo, photos: a.photos })); } catch (e) { toast('⚠ Storage full'); return; } openBookImport(); };
      row.appendChild(ob);
    } else if (k === 'article' || k === 'shopping') {
      /* கட்டுரை / விளம்பரம்: அவற்றின் சொந்த எழுதும் திரை நிரப்பப்பட்டுத் திறக்கும் */
      var eb = h('button', '', '✏ Edit'); eb.type = 'button';
      eb.onclick = function () { try { localStorage.setItem('np_edit', JSON.stringify({ kind: k, id: a.id })); } catch (e) { toast('⚠ Storage full'); return; } location.href = 'index.html#' + k; };
      row.appendChild(eb);
    } else row.appendChild(editBtn(a, k, Sx, c));
    if (k === 'card') {
      var oc = h('button', '', '🗞️ Edit card (re-draw) · Save · Download / Share'); oc.type = 'button';
      oc.onclick = function () { var j = {}; try { j = JSON.parse(a.body || '{}'); } catch (e) {} j.photo = a.photos || a.photo || ''; j.__id = a.id; j.__ph = a.photos ? 1 : 0; if (!j.headline) j.headline = a.title; try { localStorage.setItem('nc_import', JSON.stringify(j)); } catch (e) { toast('⚠ Storage full'); return; } location.href = 'settings.html#card'; };
      row.appendChild(oc);
    }
    /* Books: Inbox-இல் publish பொத்தான் இல்லை — Book 1-இல் உள்ள Publish மட்டும். Inbox-இல் edit + delete */
    if (k !== 'book') {
    if (a.status !== 'approved') btn('✔ Approve (show on front page)', '', function () { return Promise.resolve().then(function () { return Sx.setStatus(a.id, 'approved'); }).then(function () { toast('✔ Approved'); }); });
    if (a.status === 'approved') btn('⏸ Take off front page', 'alt', function () { return Sx.setStatus(a.id, 'pending').then(function () { toast('Moved back to pending'); }); });
    if (a.status === 'pending') btn('✖ Reject', 'alt', function () { return Sx.setStatus(a.id, 'rejected').then(function () { toast('Rejected'); }); });
    }
    btn('🗑 Delete', 'warn', function () { if (!confirm('Delete this post permanently?')) return Promise.reject(new Error('Cancelled')); return Sx.remove(a.id).then(function () { toast('Deleted'); }); });
    c.appendChild(row); return c;
  }

  /* Books: Settings பக்கத்திலேயே இருந்தால் புத்தக iframe-க்கு நேரடியாகச் சொல்லு (பக்கம் மீண்டும் ஏற்றப்படாது); இல்லையெனில் Settings-க்குப் போ */
  function openBookImport() {
    var f = document.querySelector('#s-books iframe');
    if (/settings\.html$/.test(location.pathname) && f && f.contentWindow) { location.hash = 'shelf'; try { f.contentWindow.postMessage({ bkImport: 1 }, '*'); } catch (e) {} return; }
    location.href = 'settings.html#shelf';
  }
  var A = window.ArticleAdmin = window.ArticleAdmin || {};
  /* el-க்குள் ஒருங்கிணைந்த பெட்டியைக் காட்டும்; preset: 'article' | 'shopping' | 'events' (பழைய இணைப்புகளுக்கு) */
  A.mountAll = function (el, preset) { st.box = el; if (preset && KINDS.indexOf(preset) >= 0) st.typ = preset; if (isAdmin()) load(); else render(); };
  /* செட்டிங்ஸ் தலைப்பில் காத்திருப்பு எண்ணிக்கை காட்ட */
  A.watchPending = function (fn) { st.onCount = fn; if (isAdmin()) { var keep = st.box; Promise.all(KINDS.map(function (k) { return S(k).listAll().catch(function () { return []; }); })).then(function (ls) { var n = 0; ls.forEach(function (l) { l.forEach(function (a) { if (a.status === 'pending') n++; }); }); try { fn(n); } catch (e) {} }); } };
})();
