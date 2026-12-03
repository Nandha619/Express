/* Owner sign-in — index.html (app) மற்றும் settings.html இரண்டிலும் பகிரப்படும்.
   இது ஒரு வசதிக்கான பூட்டு மட்டுமே (tamper-proof DRM அல்ல).
   ஒரே tab-ல் app ↔ settings மாறும்போது மீண்டும் கேட்காது; பக்கத்தை reload செய்தால் / புதிய tab-ல் கேட்கும். */
(function () {
  'use strict';
  var css = '' +
    '#ownerGate{position:fixed;inset:0;z-index:999999;background:radial-gradient(ellipse at top,#4C1D95 0%,#1E1033 60%,#0E0618 100%);display:flex;align-items:center;justify-content:center;padding:20px;font-family:"Noto Sans Tamil","Latha","Nirmala UI",system-ui,sans-serif;color:#13233c;box-sizing:border-box}' +
    '#ownerGate *{box-sizing:border-box}' +
    '#ownerGate[hidden]{display:none!important}' +
    '#ownerCard{width:min(100%,420px);background:#fff;border-radius:22px;padding:28px 24px;box-shadow:0 25px 80px #0008;text-align:center}' +
    '#ownerLogo{width:84px;height:84px;border-radius:20px;margin:0 auto 12px;display:block;object-fit:cover;box-shadow:0 8px 24px #0003}' +
    '#ownerCard h1{font-size:23px;margin:8px 0 4px;color:#101b31;font-weight:800}' +
    '#ownerCard .sub{font-size:13px;color:#65718a;margin:0 0 22px}' +
    '#ownerCard label{display:grid;text-align:left;color:#33415b;font-weight:700;margin:12px 0;gap:6px;font-size:14px}' +
    '#ownerCard input{width:100%;font:inherit;background:#f7f9fc;border:1px solid #d5deed;border-radius:10px;padding:12px;color:#17233a}' +
    '#ownerCard button{width:100%;margin-top:12px;border:0;font:inherit;font-weight:800;cursor:pointer;border-radius:10px;background:#6D28D9;color:#fff;padding:13px}' +
    '#ownerCard .hint{font-size:12px;color:#66738b;margin-top:15px;line-height:1.6}' +
    '#ownerMsg{min-height:22px;font-size:13px;color:#c51c2c;margin-top:8px}' +
    '#ownerLockBtn{position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:99990;width:38px;height:38px;border:0;border-radius:50%;padding:0;display:grid;place-items:center;box-shadow:0 3px 12px #0003;font:inherit;font-size:17px;line-height:1;opacity:.75;background:var(--accent,#B3121A);color:var(--on,#fff);cursor:pointer}' +
    '#ownerLockBtn:hover,#ownerLockBtn:focus-visible{opacity:1}' +
    '#ownerLockBtn[hidden]{display:none!important}' +
    '#ownerLockBtn.slotted{position:static;flex:none;width:38px;height:46px;border-radius:11px;background:transparent;box-shadow:none;opacity:.9;font-size:18px;margin-left:2px}' +
    '.st-head #ownerLockBtn.slotted{height:40px;border-radius:99px;background:rgba(0,0,0,.2);border:1px solid rgba(255,255,255,.55)}';
  var html = '' +
    '<div id="ownerGate" role="dialog" aria-modal="true" aria-labelledby="ownerTitle">' +
    '<section id="ownerCard">' +
    '<img id="ownerLogo" src="icon-192.png" alt="Express Media">' +
    '<h1 id="ownerTitle">Express Media</h1>' +
    '<p class="sub" id="ownerSubtitle">Owner sign-in</p>' +
    '<form id="ownerForm" autocomplete="on">' +
    '<label>Username<input id="ownerUser" name="username" autocomplete="username" required maxlength="50" placeholder="Your username"></label>' +
    '<label>Password<input id="ownerPass" name="password" type="password" autocomplete="current-password" required minlength="8" placeholder="At least 8 characters"></label>' +
    '<label id="ownerConfirmWrap" hidden>Re-enter password<input id="ownerConfirm" type="password" autocomplete="new-password" minlength="8" placeholder="Confirm"></label>' +
    '<button id="ownerSubmit" type="submit">Sign in</button>' +
    '<div id="ownerMsg" role="status" aria-live="polite"></div>' +
    '</form>' +
    '<button id="ownerGoogle" type="button" hidden style="margin-top:10px;background:#fff;color:#33415b;border:1px solid #d5deed">Google-ல் தொடரவும்</button>' +
    '<p class="hint" id="ownerHint">Sign-in details are stored on this device only. Keep a backup in advance so you do not lose data if you forget the password.</p>' +
    '</section></div>' +
    '<button id="ownerLockBtn" type="button" hidden title="Lock / sign out" aria-label="Lock / sign out">🔒</button>';

  function boot() {
    /* பொதுமக்கள்: Settings பக்கம் திறக்காது. இந்த சாதனம் owner-ஆல் முன்பு unlock செய்யப்பட்டிருந்தால் அல்லது ?owner என்று திறந்தால் மட்டுமே login திரை காட்டும். */
    try {
      var cloudOn = window.CLOUD && window.CLOUD.enabled;
      var ownerDevice = localStorage.getItem('np_admin_device') === '1';
      var hasSession = !!(window.CLOUD && window.CLOUD.isAdmin && window.CLOUD.isAdmin());
      var wantsOwner = /[?&]owner(=|&|$)/.test(location.search);
      if (cloudOn && !ownerDevice && !hasSession && !wantsOwner) { location.replace('index.html'); return; }
    } catch (e) {}
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div'); box.innerHTML = html;
    while (box.firstChild) document.body.appendChild(box.firstChild);

    var $ = function (id) { return document.getElementById(id); };
    var slotEl = document.querySelector('[data-owner-slot]');
    var gate = $('ownerGate'), form = $('ownerForm'), user = $('ownerUser'), pass = $('ownerPass'), confirm = $('ownerConfirm'),
      confirmWrap = $('ownerConfirmWrap'), submit = $('ownerSubmit'), msg = $('ownerMsg'), subtitle = $('ownerSubtitle'),
      hint = $('ownerHint'), lock = $('ownerLockBtn');
    var KEY = 'tk_owner_auth_v1', SESS = 'tk_owner_session_v1', setup = false, failures = 0, nextTry = 0;
    var read = function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
    var bytesToHex = function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); };
    var hexToBytes = function (h) { return new Uint8Array((h.match(/.{1,2}/g) || []).map(function (x) { return parseInt(x, 16); })); };
    async function digest(password, salt) {
      if (!crypto.subtle) throw new Error('This WebView does not support secure password checks. Update Android System WebView.');
      var enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
      return bytesToHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(salt), iterations: 210000, hash: 'SHA-256' }, key, 256));
    }
    var CL = window.CLOUD && window.CLOUD.enabled ? window.CLOUD : null;
    function show() {
      setup = CL ? false : !read(); gate.hidden = false; lock.hidden = true; confirmWrap.hidden = !setup;
      subtitle.textContent = setup ? 'First time — create the owner account' : 'Owner sign-in';
      submit.textContent = setup ? 'Create account and unlock' : 'Sign in';
      hint.textContent = setup ? 'Set a username and a strong password of at least 8 characters. They are stored on this device.' : 'Sign-in for private use. Do not share the password with anyone.';
      if (CL) {
        subtitle.textContent = 'Admin sign-in'; submit.textContent = 'Sign in'; user.type = 'email'; user.placeholder = 'Admin email'; user.removeAttribute('maxlength');
        hint.textContent = 'Only the website owner can sign in here, with their Google account. Visitors do not need this page.';
        /* Google மட்டும்: email/password புலங்களை மறைக்கிறோம்; Gmail கடவுச்சொல்லை Google தான் சரிபார்க்கும் */
        user.parentNode.hidden = true; pass.parentNode.hidden = true; submit.hidden = true;
      }
      if (CL) { var gb = $('ownerGoogle'); gb.hidden = false; gb.onclick = function () { CL.loginGoogle(); }; }
      msg.textContent = CL && CL.oauthError() || ''; pass.value = ''; confirm.value = ''; setTimeout(function () { (CL && user.value ? pass : user).focus(); }, 100);
    }
    function finishUnlock() { gate.hidden = true; lock.hidden = false; try { sessionStorage.setItem(SESS, '1'); localStorage.setItem('np_admin_device', '1'); } catch (e) {} }

    /* ---------- Pattern lock: Google/password-ku piragu, oru tab-ku oru mura ---------- */
    var PKEY = 'np_pattern_v1', patFails = 0, patNext = 0;
    var patBox = null;
    function patRead() { try { return JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { return null; } }
    var patSt = { mode: 'set', onOk: null, seq: [], first: null, drawing: false };
    function patPaint() {
      var grid = $('patGrid'), poly = patBox.querySelector('polyline');
      poly.setAttribute('points', patSt.seq.map(function (i) { return (40 + (i % 3) * 80) + ',' + (40 + Math.floor(i / 3) * 80); }).join(' '));
      [].forEach.call(grid.querySelectorAll('.pd'), function (d) { d.style.background = patSt.seq.indexOf(+d.dataset.i) >= 0 ? '#6D28D9' : '#fff'; });
    }
    function patClear() { patSt.seq = []; patPaint(); }
    function patClose() { patBox.hidden = true; form.hidden = false; $('ownerGoogle').hidden = !CL; }
    async function patFinish() {
      var msgEl = $('patMsg'), p = patSt.seq.join('-');
      if (patSt.seq.length < 4) { msgEl.textContent = 'Connect at least 4 dots.'; patClear(); return; }
      if (patSt.mode === 'set') {
        if (patSt.first === null) { patSt.first = p; msgEl.textContent = 'Draw it again to confirm.'; patClear(); return; }
        if (p !== patSt.first) { patSt.first = null; msgEl.textContent = 'The two patterns do not match. Start again.'; patClear(); return; }
        var salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        try { localStorage.setItem(PKEY, JSON.stringify({ salt: salt, hash: await digest(p, salt), version: 1 })); } catch (e) {}
        patClose(); patSt.onOk(); return;
      }
      var rec = patRead();
      if (rec && await digest(p, rec.salt) === rec.hash) { patFails = 0; patClose(); patSt.onOk(); return; }
      patFails++; if (patFails >= 5) { patNext = Date.now() + 30000; patFails = 0; }
      msgEl.textContent = 'Wrong pattern.'; patClear();
    }
    function patDotAt(x, y) { var el = document.elementFromPoint(x, y); return el && el.classList && el.classList.contains('pd') ? el : null; }
    function patternStep(onOk) {
      if (!patBox) {
        patBox = document.createElement('div'); patBox.id = 'ownerPat'; patBox.hidden = true;
        patBox.innerHTML = '<h1 id="patTitle"></h1><p class="sub" id="patSub"></p>' +
          '<div id="patGrid" style="position:relative;width:240px;height:240px;margin:14px auto;touch-action:none;user-select:none">' +
          '<svg id="patLines" width="240" height="240" style="position:absolute;left:0;top:0;pointer-events:none"><polyline fill="none" stroke="#6D28D9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" points=""></polyline></svg>' +
          [0,1,2,3,4,5,6,7,8].map(function (i) { return '<span class="pd" data-i="' + i + '" style="position:absolute;left:' + (40 + (i % 3) * 80) + 'px;top:' + (40 + Math.floor(i / 3) * 80) + 'px;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid #6D28D9;background:#fff;box-sizing:border-box"></span>'; }).join('') +
          '</div><div id="patMsg" role="status" aria-live="polite" style="min-height:22px;font-size:13px;color:#c51c2c"></div>';
        $('ownerCard').appendChild(patBox);
        var grid = $('patGrid');
        grid.addEventListener('pointerdown', function (e) {
          if (Date.now() < patNext) { $('patMsg').textContent = 'Please try again in a moment.'; return; }
          patSt.drawing = true; patSt.seq = []; try { grid.setPointerCapture(e.pointerId); } catch (x) {}
          var d = patDotAt(e.clientX, e.clientY); if (d) { patSt.seq.push(+d.dataset.i); patPaint(); }
        });
        grid.addEventListener('pointermove', function (e) {
          if (!patSt.drawing) return; var d = patDotAt(e.clientX, e.clientY);
          if (d && patSt.seq.indexOf(+d.dataset.i) < 0) { patSt.seq.push(+d.dataset.i); patPaint(); }
        });
        grid.addEventListener('pointerup', function () { if (!patSt.drawing) return; patSt.drawing = false; patFinish(); });
        grid.addEventListener('pointercancel', function () { patSt.drawing = false; patClear(); });
      }
      patSt.mode = patRead() ? 'check' : 'set'; patSt.onOk = onOk; patSt.seq = []; patSt.first = null; patSt.drawing = false;
      $('patTitle').textContent = patSt.mode === 'set' ? 'Draw a pattern' : 'Draw your pattern';
      $('patSub').textContent = patSt.mode === 'set' ? 'Connect at least 4 dots. You will draw it again to confirm.' : 'Draw your pattern to open.';
      $('patMsg').textContent = '';
      form.hidden = true; $('ownerGoogle').hidden = true; patBox.hidden = false;
      patPaint();
    }
    /* Owner settings-ல் இருந்து pattern reset: Google மறு-login தேவை (reload செய்தால்) */
    window.OwnerPattern = { reset: function () { try { localStorage.removeItem(PKEY); sessionStorage.removeItem(SESS); } catch (e) {} if (CL) CL.logout(); location.reload(); } };
    function unlock() { patternStep(finishUnlock); }
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); msg.textContent = '';
      if (Date.now() < nextTry) { msg.textContent = 'Please try again in a moment.'; return; }
      var u = user.value.trim(), p = pass.value;
      if (!u || p.length < 8) { msg.textContent = 'Enter a username and a password of at least 8 characters.'; return; }
      submit.disabled = true;
      try {
        if (CL) {
          await CL.login(u, p); failures = 0; unlock();
        } else if (setup) {
          if (p !== confirm.value) { msg.textContent = 'The two passwords do not match.'; return; }
          var salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16))), hash = await digest(p, salt);
          localStorage.setItem(KEY, JSON.stringify({ username: u, salt: salt, hash: hash, version: 1 })); unlock();
        } else {
          var rec = read();
          if (!rec || u !== rec.username || await digest(p, rec.salt) !== rec.hash) {
            failures++; if (failures >= 5) { nextTry = Date.now() + 30000; failures = 0; }
            msg.textContent = 'Wrong username or password.'; return;
          }
          failures = 0; unlock();
        }
      } catch (err) { if (CL) { failures++; if (failures >= 5) { nextTry = Date.now() + 30000; failures = 0; } msg.textContent = err.message || 'Sign-in failed'; } else { msg.textContent = 'Error: ' + (err.message || 'Sign-in failed'); if (setup) localStorage.removeItem(KEY); } }
      finally { submit.disabled = false; }
    });
    if (slotEl) { slotEl.appendChild(lock); lock.classList.add('slotted'); }
    lock.addEventListener('click', function () { try { sessionStorage.removeItem(SESS); } catch (e) {} if (CL) CL.logout(); show(); });

    /* reload செய்தால் / புதிய tab-ல் எப்போதும் கேட்கும்; app ↔ settings மாறும்போது கேட்காது */
    var navType = ''; try { var n = performance.getEntriesByType('navigation')[0]; navType = n ? n.type : ''; } catch (e) {}
    var ok = false; try { ok = sessionStorage.getItem(SESS) === '1'; } catch (e) {}
    if (CL && CL.justSignedIn()) { unlock(); } else
    if (ok && (CL ? CL.isAdmin() : read()) && navType !== 'reload') { gate.hidden = true; lock.hidden = false; } else show();

    /* சிறிது நேரம் பின்னணியில் இருந்து திரும்பினால் மீண்டும் பூட்டும் */
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 120000 && gate.hidden) { try { sessionStorage.removeItem(SESS); } catch (e) {} if (CL) CL.logout(); show(); }
    });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
