/* CLOUD — இலவச Supabase (REST, SDK இல்லை). பொதுமக்கள்: படிக்க மட்டும் (+ கட்டுரை/போஸ்டர் சமர்ப்பிப்பு pending).
   அட்மின்: மின்னஞ்சல் + கடவுச்சொல் உள்நுழைவு → எழுதும் உரிமை (Row Level Security சர்வரிலேயே சரிபார்க்கும்).
   அமைக்காவிட்டால் enabled=false — ஆப் பழையபடி சாதனத்தில் மட்டும் இயங்கும். */
(function () {
  'use strict';
  var C = window.CLOUD_CFG || {}, BUCKET = 'public-files', SK = 'np_sb_sess_v1';
  var URL_ = String(C.url || '').replace(/\/+$/, ''), enabled = !!(URL_ && C.anonKey);

  function jget(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function jset(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sess() { var s = jget(SK); return s && s.access ? s : null; }

  function http(path, opt, tok) {
    opt = opt || {}; var h = Object.assign({ apikey: C.anonKey }, opt.headers || {});
    if (opt.json !== false && opt.body && typeof opt.body === 'string') h['Content-Type'] = h['Content-Type'] || 'application/json';
    if (tok) h.Authorization = 'Bearer ' + tok;
    opt.headers = h; delete opt.json;
    return fetch(URL_ + path, opt).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) {
          var m = j && (j.message || j.msg || j.error_description || j.error || j.hint) || ('HTTP ' + r.status);
          var e = new Error(String(m)); e.status = r.status; throw e;
        }
        return j;
      });
    });
  }

  /* ---------- அட்மின் உள்நுழைவு ---------- */
  function token() {
    var s = sess(); if (!s) return Promise.reject(new Error('Admin sign-in required'));
    if (Date.now() < s.exp - 60000) return Promise.resolve(s.access);
    return http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh }) })
      .then(function (j) { save(j, s.email); return j.access_token; })
      .catch(function () { try { sessionStorage.removeItem(SK); } catch (e) {} throw new Error('Session expired — sign in again'); });
  }
  function save(j, email) { jset(SK, { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000, email: (j.user && j.user.email) || email || '' }); }
  /* Google உள்நுழைவு: Supabase வழியாக Google-க்கு அனுப்பும். திரும்பி வரும்போது அதை இங்கே எடுத்துக்கொள்கிறோம். */
  var oauthError = '', justSignedIn = false;
  function loginGoogle() {
    if (!enabled) return;
    var back = location.origin + location.pathname;
    location.href = URL_ + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(back);
  }
  function takeOAuthReturn() {
    var h = location.hash || ''; if (h.indexOf('access_token=') < 0) return;
    var q = new URLSearchParams(h.replace(/^#/, ''));
    var at = q.get('access_token') || '', rt = q.get('refresh_token') || '', exp = q.get('expires_in') || '3600';
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    var email = '';
    try { email = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch (e) {}
    if (!email || email.toLowerCase() !== String(C.adminEmail || '').toLowerCase()) {
      oauthError = 'This Google account is not the owner account.'; return;
    }
    save({ access_token: at, refresh_token: rt, expires_in: exp, user: { email: email } }, email);
    justSignedIn = true;
  }
  takeOAuthReturn();
  /* Email + password உள்நுழைவு: உரிமையாளர் email-ஐ நேரடியாக டைப் செய்யலாம். adminEmail-உடன் ஒத்தால் மட்டுமே ஏற்கும். */
  function login(email, password) {
    if (!enabled) return Promise.reject(new Error('Cloud is not set up'));
    email = String(email || '').trim();
    if (email.toLowerCase() !== String(C.adminEmail || '').toLowerCase()) {
      return Promise.reject(new Error('This email is not the owner account.'));
    }
    return http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: password }) })
      .then(function (j) {
        var em = (j.user && j.user.email) || email;
        if (em.toLowerCase() !== String(C.adminEmail || '').toLowerCase()) throw new Error('This email is not the owner account.');
        save(j, em);
      })
      .catch(function (e) {
        if (/invalid login|invalid_grant|invalid credentials/i.test(e.message)) throw new Error('Wrong email or password.');
        if (/provider.*not enabled|email.*disabled|signups? not allowed/i.test(e.message)) throw new Error('Email sign-in is switched off in Supabase Auth settings.');
        throw e;
      });
  }
  function logout() { try { sessionStorage.removeItem(SK); } catch (e) {} }
  function isAdmin() { return !!sess(); }
  function auth() { return isAdmin() ? token() : Promise.resolve(null); }

  /* ---------- REST (tables) ---------- */
  function rest(path, opt, needAdmin) {
    return (needAdmin ? token() : auth()).then(function (t) { return http('/rest/v1/' + path, opt, t); });
  }

  /* kv — ஒற்றை இடம் (E-Paper, YouTube, Books…) */
  function kvGet(key) {
    return rest('kv?key=eq.' + encodeURIComponent(key) + '&select=value,updated_at&limit=1', { cache: 'no-store' }).then(function (a) { return a && a[0] || null; });
  }
  /* publish log: every public save is recorded, so Settings can show whether visitors really got it */
  function plog(key, ok, err) { try { var l = JSON.parse(localStorage.getItem('np_pub_log') || '{}'); l[key] = { t: Date.now(), ok: ok, err: err || '' }; localStorage.setItem('np_pub_log', JSON.stringify(l)); } catch (e) {} }
  function kvSet(key, value) {
    return rest('kv?on_conflict=key', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ key: key, value: value, updated_at: new Date().toISOString() }) }, true)
      .then(function (r) { plog(key, true); return r; }, function (e) { plog(key, false, e.message); throw e; });
  }
  function kvDel(key) { return rest('kv?key=eq.' + encodeURIComponent(key), { method: 'DELETE' }, true); }

  /* ---------- Storage ---------- */
  var pubUrl = function (p) { return URL_ + '/storage/v1/object/public/' + BUCKET + '/' + p.split('/').map(encodeURIComponent).join('/'); };
  function upload(path, blob, type) {
    return token().then(function (t) {
      return http('/storage/v1/object/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'),
        { method: 'POST', headers: { 'Content-Type': type || blob.type || 'application/octet-stream', 'x-upsert': 'true', 'Cache-Control': '3600' }, body: blob, json: false }, t);
    }).then(function () { return pubUrl(path); }, function (e) {
      /* the app puts no size limit of its own — only the storage plan does; if the server refuses a file, say that plainly */
      if (e && (e.status === 413 || /exceeded the maximum allowed size|payload too large/i.test(e.message || ''))) { var m = new Error('Storage refused this file — it is bigger than the current Supabase plan allows (Free plan: 50 MB per file).'); m.status = 413; throw m; }
      throw e;
    });
  }
  function removeFiles(paths) {
    paths = (paths || []).filter(Boolean); if (!paths.length) return Promise.resolve();
    return token().then(function (t) { return http('/storage/v1/object/' + BUCKET, { method: 'DELETE', body: JSON.stringify({ prefixes: paths }) }, t); }).catch(function () {});
  }
  var safe = function (n) { return String(n || 'file').replace(/[^\w.\-]+/g, '_').slice(-60); };

  /* ஒரு கோப்பு இடம் ("slot"): புதியது ஏற்றினால் பழையது நீங்கும் */
  function putSlot(slot, file, extra) {
    var path = slot + '/' + Date.now().toString(36) + '-' + safe(file.name);
    return kvGet(slot).then(function (old) {
      return upload(path, file, file.type).then(function (url) {
        var val = Object.assign({ url: url, path: path, name: file.name || '', size: file.size, type: file.type || '' }, extra || {});
        return kvSet(slot, val).then(function () {
          if (old && old.value && old.value.path && old.value.path !== path) removeFiles([old.value.path]);
          return kvGet(slot);
        });
      });
    });
  }
  function clearSlot(slot) {
    return kvGet(slot).then(function (old) {
      return kvDel(slot).then(function () { if (old && old.value && old.value.path) return removeFiles([old.value.path]); });
    });
  }

  window.CLOUD = {
    enabled: enabled, adminEmail: C.adminEmail || '', loginGoogle: loginGoogle, login: login, logout: logout, justSignedIn: function () { var v = justSignedIn; justSignedIn = false; return v; }, oauthError: function () { return oauthError; }, isAdmin: isAdmin, email: function () { var s = sess(); return s ? s.email : ''; },
    token: token, rest: rest, kvGet: kvGet, kvSet: kvSet, kvDel: kvDel,
    upload: upload, removeFiles: removeFiles, publicUrl: pubUrl, putSlot: putSlot, clearSlot: clearSlot
  };
})();
