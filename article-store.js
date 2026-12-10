/* Articles / Shopping / Events சேமிப்பு — Supabase (cloud.js) அல்லது சோதனை முறை (localStorage).
   கட்டுரை நிலை: pending (காத்திருப்பு) → approved (ஏற்றது) / rejected (நிராகரித்தது)
   பொது பக்கத்தில் approved மட்டுமே தெரியும். ஒப்புதல் / நீக்கம் அட்மினுக்கு மட்டும் (Supabase Row Level Security + மின்னஞ்சல் உள்நுழைவு). */
(function () {
  'use strict';
  var LKEYS = { article: 'np_articles_local_v1', shopping: 'np_shopping_local_v1', events: 'np_events_local_v1', book: 'np_book_local_v1', card: 'np_card_local_v1' };
  var LIM = { name: 80, role: 120, title: 200, summary: 400, body: 30000, extra: 120 };
  var KINDS = ['article', 'shopping', 'events', 'book', 'card'];
  var kindOf = function (a) { return a.kind || 'article'; };

  function jget(k, s) { try { return JSON.parse((s ? sessionStorage : localStorage).getItem(k) || 'null'); } catch (e) { return null; } }
  function jset(k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /* ---------- Supabase (CLOUD) — table 'submissions' ---------- */
  var CL = window.CLOUD;
  var cloud = !!(CL && CL.enabled);
  var FIELDS = ['name', 'role', 'title', 'summary', 'extra', 'body', 'photo', 'photos', 'cutout', 'until', 'rev', 'hide'];
  function toRow(a) { var d = {}; FIELDS.forEach(function (k) { d[k] = a[k]; }); return { id: a.id || uid(), kind: a.kind || 'article', status: a.status, data: d, created_at: a.createdAt ? +a.createdAt : Date.now() }; }
  function fromRow(r) {
    var d = r.data || {}, o = { id: r.id, kind: r.kind, status: r.status || 'pending', createdAt: (typeof r.created_at === 'number' ? r.created_at : Date.parse(r.created_at)) || 0 };
    FIELDS.forEach(function (k) { o[k] = d[k] != null ? d[k] : (k === 'cutout' ? false : k === 'hide' ? [] : ''); }); o.cutout = !!o.cutout; return o;
  }
  /* பொது பட்டியல்: படங்கள் இல்லாத இலகு பார்வை (submissions_list) — படங்கள் தேவையானபோது மட்டும் தனியாக */
  var LZ = 'lazy:';
  function fromLite(r) {
    var o = fromRow(r); o.photo = r.has_photo ? LZ + r.id : ''; o.photos = r.has_photos ? LZ + r.id : ''; o.body = r.has_body ? LZ + r.id : '';
    return o;
  }
  var MEM = {}, IMGC = 'np-img-v1';
  function getData(id, rev) {
    var mk = id + '~' + (rev || '');
    if (MEM[mk]) return MEM[mk];
    var url = 'https://np.local/d/' + encodeURIComponent(id) + (rev ? '~' + encodeURIComponent(rev) : '');
    return MEM[mk] = (window.caches ? caches.open(IMGC).then(function (c) { return c.match(url); }).then(function (m) { return m ? m.json() : null; }).catch(function () { return null; }) : Promise.resolve(null))
      .then(function (d) {
        if (d) return d;
        return CL.rest('submissions?id=eq.' + encodeURIComponent(id) + '&select=data', { cache: 'force-cache' }).then(function (r) {
          var dd = (r && r[0] && r[0].data) || {};
          try { if (window.caches) caches.open(IMGC).then(function (c) { c.put(url, new Response(JSON.stringify(dd), { headers: { 'Content-Type': 'application/json' } })); }).catch(function () {}); } catch (e) {}
          return dd;
        });
      }).catch(function (e) { delete MEM[mk]; throw e; });
  }
  var isLz = function (v) { return typeof v === 'string' && v.indexOf(LZ) === 0; };
  function query(kind, status, admin) {
    if (!admin && status === 'approved') {
      return CL.rest('submissions_list?kind=eq.' + encodeURIComponent(kind) + '&status=eq.approved&order=created_at.desc&limit=60&select=*', {}).then(function (rows) { return (rows || []).map(fromLite); });
    }
    var q = 'submissions?kind=eq.' + encodeURIComponent(kind) + (status ? '&status=eq.' + status : '') + '&order=created_at.desc&limit=200&select=*';
    return CL.rest(q, { cache: 'no-store' }, !!admin).then(function (rows) { return (rows || []).map(fromRow); });
  }
  var byNew = function (a, b) { return b.createdAt - a.createdAt; };

  function make(kind) {
  var LKEY = LKEYS[kind] || LKEYS.article, CKEY = 'np_' + kind + '_cache_v1';
    /* "Successfully submitted" — shown on every public page after a post really reached the owner */
  function notice() {
    try {
      var d = document, o = d.createElement('div');
      o.setAttribute('role', 'status'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(0,0,0,.45);padding:20px';
      o.innerHTML = '<div style="background:#fff;color:#1b1b1b;border-radius:20px;padding:24px 22px;max-width:320px;width:100%;text-align:center;font-family:system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4)"><div style="width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:#16a34a;color:#fff;font-size:38px;line-height:64px;box-shadow:0 0 0 8px rgba(22,163,74,.18)">✔</div><div style="font:800 20px system-ui">Successfully submitted</div><div style="font:500 14px/1.45 system-ui;color:#555;margin:6px 0 16px">Sent to the admin. It will appear here once approved.</div><button type="button" style="min-height:44px;padding:0 28px;border:0;border-radius:12px;background:#16a34a;color:#fff;font:800 15px system-ui;cursor:pointer">OK</button></div>';
      var close = function () { if (o.parentNode) o.remove(); };
      o.querySelector('button').onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
      d.body.appendChild(o); setTimeout(close, 6000);
    } catch (e) {}
  }
  var Store = {
    kind: kind,
    mode: cloud ? 'cloud' : 'local',
    limits: LIM,

    /* பொது: ஏற்கப்பட்ட கட்டுரைகள் */
    listApproved: function () {
      var live = function (a) { return !a.until || a.until >= new Date().toISOString().slice(0, 10); };
      if (!cloud) return Promise.resolve((jget(LKEY) || []).filter(function (a) { return a.status === 'approved' && live(a); }).sort(byNew));
      return query(kind, 'approved').then(function (l) { l = l.filter(live); l.sort(byNew); jset(CKEY, l.slice(0, 40)); return l; })
        .catch(function (e) { var c = jget(CKEY); if (c) return c; throw e; });
    },
    /* படத்தை தேவைப்படும்போது ஏற்று (el.src) */
    img: function (el, a, field) {
      field = field || 'photo'; var v = a[field];
      if (!isLz(v)) { if (v) el.src = v; return; }
      getData(a.id, a.rev).then(function (d) { a[field] = d[field] || ''; if (a[field]) el.src = a[field]; }).catch(function () {});
    },
    /* முழு தரவு (body, photo, photos) */
    full: function (a) {
      if (![a.photo, a.photos, a.body].some(isLz)) return Promise.resolve(a);
      return getData(a.id, a.rev).then(function (d) { ['photo', 'photos', 'body'].forEach(function (k) { if (isLz(a[k])) a[k] = d[k] != null ? d[k] : ''; }); return a; }).catch(function () { ['photo', 'photos', 'body'].forEach(function (k) { if (isLz(a[k])) a[k] = ''; }); return a; });
    },
    /* பொது: புதிய கட்டுரை → எப்போதும் pending */
    submit: function (a) {
      var r = {
        name: String(a.name || '').trim().slice(0, LIM.name), role: String(a.role || '').trim().slice(0, LIM.role),
        title: String(a.title || '').trim().slice(0, LIM.title), summary: String(a.summary || '').trim().slice(0, LIM.summary), extra: String(a.extra || '').trim().slice(0, LIM.extra),
        body: (function (b) { b = String(b || '').trim(); return b.indexOf('<!--rb-->') === 0 ? b.slice(0, 380000) : b.slice(0, LIM.body); })(a.body), photo: a.photo || '', photos: typeof a.photos === 'string' ? a.photos.slice(0, 600000) : '', cutout: !!a.cutout,
        kind: KINDS.indexOf(a.kind) >= 0 ? a.kind : 'article', extra: String(a.extra || '').trim().slice(0, LIM.extra),
        status: 'pending', createdAt: Date.now()
      };
      if (r.kind !== 'article' && !r.body) r.body = r.summary;
      if (r.kind !== 'article' && !r.role) r.role = '-';
      if (r.kind !== 'article') { if (!r.name) r.name = '-'; if (!r.summary) r.summary = r.title; if (!r.body) r.body = r.summary; }
      if (!r.name || !r.role || !r.title || !r.summary || !r.body) return Promise.reject(new Error('Please fill in all fields'));
      /* spam guard: at most 10 SUCCESSFUL submissions per device per hour (all sections together).
         Only the check happens here; a submission is counted after it has really reached the owner (see below). */
      var SL = 'np_sub_log', LIMN = 10, recent = function () { try { var now = Date.now(); return (JSON.parse(localStorage.getItem(SL) || '[]') || []).filter(function (t) { return now - t < 3600000; }); } catch (e) { return []; } };
      var counted = function () { try { var lg = recent(); lg.push(Date.now()); localStorage.setItem(SL, JSON.stringify(lg)); } catch (e) {} };
      if (recent().length >= LIMN) return Promise.reject(new Error('Too many submissions from this device — please try again in an hour'));
      if (Store._busy) return Promise.reject(new Error('Still sending the previous one — please wait a moment'));
      Store._busy = true; var free = function () { Store._busy = false; };
      if (!cloud) {
        var l = jget(LKEY) || []; r.id = uid(); l.push(r); free();
        if (jset(LKEY, l)) { counted(); notice(); return Promise.resolve(r.id); }
        return Promise.reject(new Error('Not enough storage — use a smaller image'));
      }
      var row = toRow(Object.assign({ id: uid() }, r));
      return CL.rest('submissions', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(function () { free(); counted(); notice(); return row.id; }, function (e) { free(); throw e; });
    },

    /* அட்மின் */
    isAdmin: function () { return cloud ? CL.isAdmin() : true; },
    adminName: function () { return cloud ? CL.email() : ''; },
    login: function (email, pass) { return cloud ? CL.login(email, pass) : Promise.resolve(); },
    logout: function () { if (cloud) CL.logout(); },
    listAll: function () {
      if (!cloud) return Promise.resolve((jget(LKEY) || []).slice().sort(byNew));
      return query(kind, '', true);
    },
    setUntil: function (a, until) {
      if (!cloud) { var l = jget(LKEY) || []; l.forEach(function (x) { if (x.id === a.id) x.until = until; }); jset(LKEY, l); return Promise.resolve(); }
      var o = Object.assign({}, a, { until: until || '' });
      return CL.rest('submissions?id=eq.' + encodeURIComponent(a.id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ data: toRow(o).data }) }, true);
    },
    /* public-ல் மறைக்க வேண்டிய பகுதிகள் (எ.கா. ['phone','photo']) — அட்மின் மட்டும் மாற்றலாம் */
    setHide: function (a, keys) { return Store.update(a, { hide: (keys || []).slice() }); },
    /* edit any field of a post (also after it is published); rev changes so other devices drop their cached copy */
    update: function (a, f) {
      var o = Object.assign({}, a, f, { rev: String(Date.now()) });
      if (!cloud) { var l = jget(LKEY) || []; l.forEach(function (x) { if (x.id === a.id) Object.assign(x, f, { rev: o.rev }); }); return jset(LKEY, l) ? Promise.resolve() : Promise.reject(new Error('Not enough storage')); }
      return CL.rest('submissions?id=eq.' + encodeURIComponent(a.id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ data: toRow(o).data }) }, true);
    },
    setStatus: function (id, status) {
      if (!cloud) {
        var l = jget(LKEY) || []; l.forEach(function (a) { if (a.id === id) a.status = status; }); jset(LKEY, l); return Promise.resolve();
      }
      return CL.rest('submissions?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status: status }) }, true);
    },
    remove: function (id) {
      if (!cloud) { jset(LKEY, (jget(LKEY) || []).filter(function (a) { return a.id !== id; })); return Promise.resolve(); }
      return CL.rest('submissions?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }, true);
    }
  };
  return Store;
  }
  var cache = {};
  var Main = make('article');
  Main.forKind = function (k) { return cache[k] || (cache[k] = k === 'article' ? Main : make(k)); };
  /* அட்மின் ✏ Edit → பொது எழுதும் திரை: இணைப்பு ஒருமுறை மட்டும் படிக்கப்படும் (np_edit) */
  Main.takeEdit = function (kind) {
    try { var raw = localStorage.getItem('np_edit'); if (!raw) return null; var o = JSON.parse(raw); if (o && o.kind === kind && o.id) { localStorage.removeItem('np_edit'); return o; } } catch (e) {}
    return null;
  };
  Main.findForEdit = function (kind, id) {
    var St = Main.forKind(kind);
    return St.listAll().then(function (l) { var a = l.filter(function (x) { return x.id === id; })[0]; if (!a) throw new Error('not found'); return St.full(a); });
  };
  window.ArticleStore = Main;
})();
