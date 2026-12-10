/* Articles — தமிழ் ஓலைச்சுவடி பாணி: Top 5 எழுத்தாளர்கள் (அதிக ஏற்கப்பட்ட கட்டுரைகள்) + 6-வது "மேலும் கட்டுரைகள்" பட்டியல்,
   பழங்காலத் தாள் வாசிப்பு, பொது எழுதும் படிவம். index.html-ன் #sec உள்ளே: ArticleShelf.mount(secEl, hostEl)
   ஏற்கப்பட்ட (approved) கட்டுரைகள் மட்டுமே தெரியும். */
(function () {
  'use strict';
  var RB0 = function (t) { return window.RichBox ? RichBox.strip(t) : String(t == null ? '' : t); };
  var S = window.ArticleStore, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ls = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var TOP = 5;
  var root, host, arts = [], items = [], more = [], pos = 0, shown = -1, drag = false, SP = 120, els = [], loading = false, failed = false;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var initial = function (n) { return (String(n || '').trim().charAt(0) || '✍'); };
  function dateTa(ms) { try { return new Date(ms).toLocaleDateString('ta-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function portrait(a, cls) {
    if (!a.photo) return null;
    var im = h('img', a.cutout ? cls || '' : ((cls || '') + ' flat').trim()); im.alt = a.name; S.img(im, a, 'photo'); im.draggable = false; return im;
  }

  /* ---------- எழுத்தாளர் குழுவாக்கம்: அதிக கட்டுரை → Top 5; மற்றவை → "மேலும்" ---------- */
  function group() {
    var m = {}, order = [];
    arts.forEach(function (a) {                       /* arts: புதியது முதலில் */
      var k = a.name.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!m[k]) { m[k] = { key: k, name: a.name, role: a.role, photo: '', cutout: false, arts: [], latest: a.createdAt }; order.push(m[k]); }
      var w = m[k]; w.arts.push(a);
      if (!w.photo && a.photo) { w.photo = a.photo; w.id = a.id; w.cutout = a.cutout; }
    });
    order.sort(function (x, y) { return y.latest - x.latest || y.arts.length - x.arts.length; });
    var top = order.slice(0, TOP); more = [];
    order.slice(TOP).forEach(function (w) { w.arts.forEach(function (a) { more.push(a); }); });
    more.sort(function (x, y) { return y.createdAt - x.createdAt; });
    items = top.map(function (w) { return { w: w }; });
    if (more.length) items.push({ more: true });
  }

  /* ---------- அமைப்பு ---------- */
  function build() {
    root.innerHTML = '';
    var as = h('div', 'as');
    as.innerHTML =
      '<div class="orn">❖ ❖ ❖</div><h1>கட்டுரைக் களஞ்சியம்</h1>' +
      '<button class="wr" id="aW" type="button">✍ நீங்களும் கட்டுரை எழுதுங்கள்</button>' +
      '<section class="stage" id="aS" aria-label="எழுத்தாளர்கள்"><div class="row" id="aRow"></div></section>' +
      '<div class="ctl"><button class="arrow" id="aP" type="button" aria-label="முந்தைய எழுத்தாளர்">‹</button><div class="cnt" id="aC"></div><button class="arrow" id="aX" type="button" aria-label="அடுத்த எழுத்தாளர்">›</button></div>' +
      '<div class="cards" id="aCards"></div>' +
      '<div class="msg" id="aM" hidden></div>';
    root.appendChild(as);
    $('#aW').onclick = function () { openForm(); };
    $('#aP').onclick = function () { go(Math.round(pos) - 1); };
    $('#aX').onclick = function () { go(Math.round(pos) + 1); };
    var stg = $('#aS'), sx = 0, sp0 = 0, moved = 0;
    stg.addEventListener('pointerdown', function (e) { drag = true; moved = 0; sx = e.clientX; sp0 = pos; stg.classList.add('drag'); try { stg.setPointerCapture(e.pointerId); } catch (x) {} });
    stg.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); pos = clamp(sp0 - dx / SP, -.3, items.length - .7); layout(); });
    function end(e) {
      if (!drag) return; drag = false; stg.classList.remove('drag');
      if (moved < 8) { var t = e.target.closest && e.target.closest('.bk'), k = t ? +t.dataset.i : Math.round(sp0); if (t && k === Math.round(sp0)) { go(k); tapItem(k); return; } pos = k; }
      go(Math.round(pos));
    }
    stg.addEventListener('pointerup', end); stg.addEventListener('pointercancel', end);
    addEventListener('resize', function () { if (root && root.isConnected && $('#aS') && root.offsetParent) layout(); });
  }
  function tapItem(k) {
    var it = items[k]; if (!it) return;
    if (it.more) openList(); else if (it.w.arts.length === 1) openReader(it.w.arts[0]);
  }

  function fill() {
    var row = $('#aRow'); row.innerHTML = ''; els = [];
    items.forEach(function (it, i) {
      var d = h('div', 'bk'); d.dataset.i = i; var lf = h('div', 'lf');
      if (it.more) {
        lf.classList.add('mo'); lf.appendChild(h('div', 'mi', '📜')); lf.appendChild(h('div', 'mt', 'மேலும் கட்டுரைகள்')); lf.appendChild(h('div', 'mn', more.length + ' தலைப்புகள்'));
      } else {
        var w = it.w, pt = h('div', 'pt'), im = portrait(w);
        if (im) { im.classList.add('full'); pt.appendChild(im); } else pt.appendChild(h('div', 'ph', initial(w.name)));
        lf.appendChild(pt);
      }
      d.appendChild(lf); row.appendChild(d); els.push(d);
    });
    var has = items.length > 0;
    ['#aS', '.ctl', '#aCards'].forEach(function (s) { var e = $(s); if (e) e.hidden = !has; });
    var m = $('#aM');
    if (!has) {
      m.hidden = false; m.innerHTML = '';
      if (loading) m.textContent = 'ஏற்றுகிறது…';
      else if (failed) { m.append('கட்டுரைகளை ஏற்ற முடியவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.'); var r = h('button', '', '↻ மீண்டும் முயற்சி'); r.onclick = refresh; m.appendChild(document.createElement('br')); m.appendChild(r); }
      else { m.appendChild(h('b', '', 'இன்னும் கட்டுரைகள் இல்லை')); m.appendChild(document.createElement('br')); m.append('முதல் கட்டுரையை நீங்களே எழுதுங்கள் — நிர்வாகி ஒப்புதல் அளித்ததும் இங்கே தோன்றும்.'); }
    } else m.hidden = true;
    pos = clamp(Math.round(pos), 0, Math.max(0, items.length - 1)); shown = -1; layout();
  }
  function size() {
    var sw = $('#aS').clientWidth || 360, bw = clamp(sw * .5, 140, 210);
    SP = clamp(sw * .34, 84, 170); var st = $('#aS').style; st.setProperty('--bw', bw + 'px'); st.setProperty('--bh', (bw * 1.3) + 'px');
  }
  function layout() {
    if (!$('#aS')) return; size(); var n = items.length;
    els.forEach(function (el, i) {
      var d = i - pos, a = Math.abs(d), sg = d < 0 ? -1 : 1, m = Math.min(a, 1);
      var x = sg * (m * SP + Math.max(0, a - 1) * SP * .7), s = Math.max(.5, 1 - .3 * m - .08 * Math.max(0, a - 1)), ry = clamp(-d * 30, -45, 45);
      el.style.transform = 'translateX(calc(-50% + ' + x + 'px)) rotateY(' + ry + 'deg) scale(' + s + ')';
      el.style.zIndex = 100 - Math.round(a * 10); el.style.filter = 'brightness(' + (1 - .32 * m) + ')';
      el.classList.toggle('on', Math.round(pos) === i);
    });
    if (!n) return; var c = clamp(Math.round(pos), 0, n - 1); if (c !== shown) { shown = c; show(c); }
  }
  function artCard(a, showWho, big) {
    var c = h('button', 'card' + (big ? ' lead' : '')); c.type = 'button';
    if (a.photos) { var pi = h('img', 'ci'); S.img(pi, a, 'photos'); pi.alt = ''; pi.loading = 'lazy'; pi.draggable = false; c.appendChild(pi); }
    var tw = h('div', 'cw'); tw.appendChild(h('div', 'ct', a.title)); tw.appendChild(h('p', '', a.summary)); c.appendChild(tw);
    c.appendChild(h('div', 'k', 'கட்டுரை · ' + (showWho ? a.name + ' · ' : '') + dateTa(a.createdAt)));
    c.onclick = function () { openReader(a); }; return c;
  }
  function show(i) {
    var it = items[i]; if (!it) return;
    var box = $('#aCards'); box.innerHTML = '';
    if (it.more) {
      box.appendChild(h('div', 'cnt2', '📜 ' + more.length + ' தலைப்புகள் · பிற எழுத்தாளர்களின் கட்டுரைகள்'));
      var b = h('button', 'card morebtn'); b.type = 'button'; b.appendChild(h('div', 'ct', '📜 தலைப்புகளின் பட்டியலைக் காண்க')); b.onclick = openList; box.appendChild(b);
    } else {
      var w = it.w, n = w.arts.length;
      box.appendChild(h('div', 'cnt2', '✍ ' + w.name + ' · ' + n + ' கட்டுரை' + (n > 1 ? 'கள்' : '')));
      if (w.role && w.role !== '-') box.appendChild(h('div', 'wrole', w.role));
      box.appendChild(artCard(w.arts[0], false, true));            /* புதிய கட்டுரை முதலில் */
      if (n > 1) {
        var sg = h('div', 'sug'); sg.appendChild(h('div', 'sgh', 'இவரின் பிற கட்டுரைகள்'));
        w.arts.slice(1).forEach(function (a) { var r = h('button', 'sgr'); r.type = 'button'; r.appendChild(h('span', 'sgt', a.title)); r.appendChild(h('span', 'sgd', dateTa(a.createdAt))); r.onclick = function () { openReader(a); }; sg.appendChild(r); });
        box.appendChild(sg);
      }
    }
    $('#aC').textContent = (i + 1) + ' / ' + items.length; $('#aP').disabled = i <= 0; $('#aX').disabled = i >= items.length - 1;
  }
  function go(i) { pos = clamp(i, 0, Math.max(0, items.length - 1)); layout(); }
  function refresh() {
    loading = true; failed = false; items = []; fill();
    return S.listApproved().then(function (l) { arts = l; group(); }).catch(function () { failed = true; arts = []; items = []; })
      .then(function () { loading = false; fill(); });
  }

  /* ---------- "மேலும் கட்டுரைகள்" தலைப்புப் பட்டியல் ---------- */
  function openList() {
    closeOverlays();
    var rd = h('div', 'rd ls'), bar = h('div', 'rd-bar'), back = h('button', 'back', '← திரும்பு'); bar.appendChild(back);
    var pg = h('div', 'rd-pg'); pg.appendChild(h('div', 'rd-orn', '❖ ❖ ❖')); pg.appendChild(h('h1', 'rd-h', 'மேலும் கட்டுரைகள்'));
    var ul = h('div', 'tl');
    more.forEach(function (a) {
      var r = h('button', 'tr'); r.type = 'button'; r.appendChild(h('span', 'tt', a.title)); r.appendChild(h('span', 'tw', a.name + ' · ' + a.role)); r.onclick = function () { openReader(a, openList); }; ul.appendChild(r);
    });
    pg.appendChild(ul); rd.append(bar, pg); host.appendChild(rd); back.onclick = closeOverlays;
  }

/* ---------- வாசிப்புப் பக்கம் (பழங்காலத் தாள்) ---------- */
  function openReader(a, from) { if (!a) return; S.full(a).then(function () { openReader0(a, from); }); }
  function openReader0(a, from) {
    closeOverlays();
    var rf = clamp(+ls.g('np_art_fs') || 19, 15, 30);
    var rd = h('div', 'rd'); rd.setAttribute('role', 'dialog'); rd.setAttribute('aria-label', a.title); rd.style.setProperty('--rf', rf + 'px');
    var bar = h('div', 'rd-bar'), back = h('button', 'back', '← திரும்பு'), sp = h('span', 'sp'), mi = h('button', '', 'A−'), pl = h('button', '', 'A+');
    mi.setAttribute('aria-label', 'எழுத்தைச் சிறிதாக்கு'); pl.setAttribute('aria-label', 'எழுத்தைப் பெரிதாக்கு');
    var dlb = h('button', '', '⬇'), shb = h('button', '', '⤴'); dlb.setAttribute('aria-label', 'Download'); shb.setAttribute('aria-label', 'Share');
    var ainfo = function () { return { title: a.title, text: a.name + (a.role ? ' · ' + a.role : '') + '\n' + (a.summary || RB0(a.body).slice(0, 200)), view: 'article' }; };
    var acard = function () { return window.ShareKit.card({ title: a.title, by: Vis.shown(a, 'name') ? a.name : '', role: Vis.shown(a, 'role') ? a.role : '', body: Vis.shown(a, 'body') ? (a.summary || RB0(a.body).slice(0, 400)) : '', photo: Vis.shown(a, 'photo') ? a.photo : '', hero: Vis.shown(a, 'photo') && /^data:image/.test(a.photos || '') ? a.photos : '', view: 'article' }); };
    dlb.onclick = function () { if (window.ShareKit) acard().then(function (b) { ShareKit.saved(b, 'article-' + Date.now() + '.jpg', ainfo()); }); };
    shb.onclick = function () { if (window.ShareKit) acard().then(function (b) { var o = ainfo(); o.blob = b; o.filename = 'article.jpg'; ShareKit.share(o); }); };
    bar.append(back, sp, dlb, shb, mi, pl);
    var pg = h('div', 'rd-pg');
    var hero = Vis.shown(a, 'photo') && /^data:image/.test(a.photos || '') ? a.photos : '';
    if (hero) { var hi = h('img', 'rd-hero'); hi.src = hero; hi.alt = a.title; hi.draggable = false; pg.appendChild(hi); } else pg.appendChild(h('div', 'rd-orn', '❦ ❦ ❦'));
    pg.appendChild(h('h1', 'rd-h', a.title));
    pg.appendChild(h('div', 'rd-dt', dateTa(a.createdAt)));
    var body = h('div', 'rd-body');
    if (Vis.shown(a, 'body')) if (window.RichBox && RichBox.isHtml(a.body)) { var rv = h('div'); RichBox.fill(rv, a.body); body.appendChild(rv); } else String(a.body).replace(/\r/g, '').split(/\n\s*\n/).forEach(function (p) { p = p.trim(); if (p) { var e = h('p'); if (window.RichBox) RichBox.fill(e, p); else e.textContent = p; body.appendChild(e); } });
    pg.appendChild(body); pg.appendChild(h('div', 'rd-end', '❦'));
    var by = h('div', 'rd-by'), av = h('div', 'av'), im = Vis.shown(a, 'photo') ? portrait(a) : null; if (im) av.appendChild(im); else if (Vis.shown(a, 'name')) av.textContent = initial(a.name);
    var who = h('div'); if (Vis.shown(a, 'name')) who.appendChild(h('div', 'nm', a.name)); if (Vis.shown(a, 'role')) who.appendChild(h('div', 'rl', a.role)); by.append(av, who);
    if (Vis.shown(a, 'name') || Vis.shown(a, 'role') || im) pg.appendChild(by);
    var fin = h('div', 'rd-fin'); fin.appendChild(h('p', '', 'இந்தக் கட்டுரையைப் பகிருங்கள்'));
    var fr = h('div', 'rd-fr'), fd = h('button', 'rd-fb', '⬇ Download'), fs = h('button', 'rd-fb on', '⤴ Share'); fd.type = fs.type = 'button';
    fd.onclick = function () { dlb.onclick(); }; fs.onclick = function () { shb.onclick(); }; fr.append(fd, fs); fin.appendChild(fr); pg.appendChild(fin);
    rd.append(bar, pg); host.appendChild(rd);
    function setF(v) { rf = clamp(v, 15, 30); rd.style.setProperty('--rf', rf + 'px'); ls.s('np_art_fs', String(rf)); }
    mi.onclick = function () { setF(rf - 2); }; pl.onclick = function () { setF(rf + 2); };
    back.onclick = function () { closeOverlays(); if (from) from(); }; rd.scrollTop = 0; back.focus({ preventScroll: true });
  }
  function closeOverlays() { if (!host) return; [].forEach.call(host.querySelectorAll('.rd,.fm'), function (e) { e.remove(); }); }

  /* ---------- எழுதும் படிவம் ---------- */
  function openForm(pre) {
    closeOverlays(); var L = S.limits, photo = '', artImg = '', cut = false, busy = false, t0 = Date.now();
    var fm = h('div', 'fm'), box = h('div', 'fm-box'); fm.appendChild(box);
    box.innerHTML =
      '<div class="fm-hd"><h2>✍ கட்டுரை எழுதுங்கள்</h2><button class="fm-x" type="button" aria-label="மூடு">✕</button></div>' +
      '<p class="fm-note">யார் வேண்டுமானாலும் எழுதலாம். சமர்ப்பித்த பின் நிர்வாகி ஒப்புதல் அளித்தால் மட்டுமே முதன்மைப் பக்கத்தில் தெரியும்.</p>' +
      '<div id="fF">' +
      '<label>எழுத்தாளர் பெயர் *<input type="text" id="fN" maxlength="' + L.name + '" autocomplete="name"></label>' +
      '<label>பதவி *<small>எ.கா. ஆசிரியர், மாணவர், பத்திரிகையாளர்</small><input type="text" id="fR" maxlength="' + L.role + '"></label>' +
      '<div class="fm-ph"><div class="fm-prev" id="fPv">படம் இல்லை</div><div class="fm-pt"><div>உங்கள் புகைப்படம் (JPG) — zoom / crop செய்து, விரும்பினால் உருவம் மட்டும் வெட்டலாம்</div>' +
      '<label class="fm-btn" for="fP" style="margin:0">📷 புகைப்படம் தேர்வு</label><input type="file" id="fP" accept="image/jpeg,image/png,image/webp,image/*" data-lib="image" hidden>' +
      '<div class="fm-bar" id="fB" hidden><i></i></div><div id="fS"></div></div></div>' +
      '<div class="fm-ed" id="fEd" hidden></div>' +
      '<label>கட்டுரைத் தலைப்பு *<input type="text" id="fT" maxlength="' + L.title + '"></label>' +
      '<div class="fm-ph"><div class="fm-prev" id="fAv">கட்டுரை படம்</div><div class="fm-pt"><div>கட்டுரைக்கான படம் (விருப்பம்) — கட்டுரையின் மேலே தெரியும்</div><label class="fm-btn" for="fA" style="margin:0">🖼 படம் தேர்வு</label><input type="file" id="fA" accept="image/*" data-lib="image" hidden></div></div>' +
      '<label>கட்டுரை குறித்த சில வரிகள் *<small>முகப்பில் கட்டத்தில் தெரியும் (அதிகபட்சம் ' + L.summary + ' எழுத்துகள்)</small><textarea id="fU" maxlength="' + L.summary + '"></textarea></label>' +
      '<label>முழுக் கட்டுரை *<small>பத்திகளுக்கு இடையே ஒரு வெற்று வரி விடவும்</small><textarea class="lg" id="fG" maxlength="' + L.body + '"></textarea></label>' +
      '<input class="fm-hp" id="fH" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="fm-err" id="fE" role="alert"></div>' +
      '<button class="fm-btn pri" id="fSub" type="button">சமர்ப்பிக்கவும்</button>' +
      (S.mode === 'local' ? '<div class="fm-mode">சோதனை முறை: கட்டுரை இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்படும். (README → Articles அமைப்பு)</div>' : '') +
      '</div>';
    host.appendChild(fm);
    if (window.RichBox) RichBox.attach(fm.querySelector('#fG'), { mode: 'rich' });
    var q = function (s) { return box.querySelector(s); }, err = function (m) { q('#fE').textContent = m || ''; };
    q('.fm-x').onclick = closeOverlays;
    q('#fA').onchange = function () {
      var f = this.files[0]; if (!f) return;
      var abad = window.NPFile ? NPFile.check(f, 'image') : ''; if (abad) { err(abad); this.value = ''; return; }
      var im = new Image(), u = URL.createObjectURL(f);
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var qq = .85, d = c.toDataURL('image/jpeg', qq); while (d.length * .75 > 350000 && qq > .4) { qq -= .1; d = c.toDataURL('image/jpeg', qq); }
        artImg = d; var pv = q('#fAv'); pv.innerHTML = ''; var i2 = h('img'); i2.src = d; i2.alt = ''; i2.style.cssText = 'width:100%;height:100%;object-fit:cover'; pv.appendChild(i2); URL.revokeObjectURL(u);
      };
      im.onerror = function () { err('படத்தைப் படிக்க முடியவில்லை'); }; im.src = u;
    };
    /* ---------- புகைப்பட எடிட்டர்: இழு (நகர்த்து) · zoom in/out · சட்டத்துக்குள் crop · cut-out அல்லது அப்படியே ---------- */
    var FW = 300, FH = 400, ed = null;
    function openEditor(file) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var host2 = q('#fEd'); host2.hidden = false; host2.innerHTML =
          '<div class="ed-hint">படத்தை இழுத்து நகர்த்துங்கள் · இரு விரலால் அல்லது கீழே zoom செய்யுங்கள்</div>' +
          '<canvas id="eC" width="' + FW + '" height="' + FH + '"></canvas>' +
          '<div class="ed-z"><button type="button" class="fm-btn" id="eM" aria-label="Zoom out">−</button><input type="range" id="eZ" min="0" max="100" value="0" aria-label="Zoom"><button type="button" class="fm-btn" id="eP" aria-label="Zoom in">+</button></div>' +
          '<div class="ed-mode"><label><input type="radio" name="eMd" value="cut" checked> ✂ உருவம் மட்டும் வெட்டு (cut-out)</label><label><input type="radio" name="eMd" value="keep"> 🖼 அப்படியே வை (பின்னணியுடன்)</label></div>' +
          '<div class="ed-b"><button type="button" class="fm-btn" id="eX">✕ ரத்து</button><button type="button" class="fm-btn pri" id="eOk" style="width:auto;margin:0;padding:10px 18px;font-size:15px">✔ பயன்படுத்து</button></div>';
        var cv = host2.querySelector('#eC'), g = cv.getContext('2d'), zr = host2.querySelector('#eZ');
        var iw = img.naturalWidth, ih = img.naturalHeight, cover = Math.max(FW / iw, FH / ih), contain = Math.min(FW / iw, FH / ih);
        var maxS = cover * 4, sc = cover, ox = (FW - iw * sc) / 2, oy = (FH - ih * sc) / 2;
        function clampPos() {
          var w = iw * sc, hh = ih * sc;
          ox = w <= FW ? (FW - w) / 2 : Math.min(0, Math.max(FW - w, ox));
          oy = hh <= FH ? (FH - hh) / 2 : Math.min(0, Math.max(FH - hh, oy));
        }
        function draw(k) {   /* k: வெளியீட்டுப் பெருக்கல் */
          g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#F4EAD0'; g.fillRect(0, 0, FW, FH); g.drawImage(img, ox, oy, iw * sc, ih * sc);
        }
        function sync() { clampPos(); draw(1); zr.value = Math.round((Math.log(sc / contain) / Math.log(maxS / contain)) * 100); }
        function zoomTo(ns, cx, cy) {
          ns = Math.min(maxS, Math.max(contain, ns)); var r = ns / sc; ox = cx - (cx - ox) * r; oy = cy - (cy - oy) * r; sc = ns; sync();
        }
        zr.oninput = function () { zoomTo(contain * Math.pow(maxS / contain, zr.value / 100), FW / 2, FH / 2); };
        host2.querySelector('#eM').onclick = function () { zoomTo(sc / 1.2, FW / 2, FH / 2); };
        host2.querySelector('#eP').onclick = function () { zoomTo(sc * 1.2, FW / 2, FH / 2); };
        var pts = {}, last = null, dist0 = 0, sc0 = 1;
        var pos = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * FW / r.width, y: (e.clientY - r.top) * FH / r.height }; };
        cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = pos(e); var ks = Object.keys(pts); if (ks.length === 2) { var a = pts[ks[0]], b = pts[ks[1]]; dist0 = Math.hypot(a.x - b.x, a.y - b.y); sc0 = sc; } last = pos(e); });
        cv.addEventListener('pointermove', function (e) {
          if (!pts[e.pointerId]) return; var p = pos(e), ks = Object.keys(pts); pts[e.pointerId] = p;
          if (ks.length >= 2) { var a = pts[ks[0]], b = pts[ks[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (dist0 > 0) zoomTo(sc0 * d / dist0, (a.x + b.x) / 2, (a.y + b.y) / 2); }
          else { ox += p.x - last.x; oy += p.y - last.y; last = p; sync(); }
        });
        var up = function (e) { delete pts[e.pointerId]; last = pos(e); dist0 = 0; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.addEventListener('wheel', function (e) { e.preventDefault(); var p = pos(e); zoomTo(sc * (e.deltaY < 0 ? 1.1 : 1 / 1.1), p.x, p.y); }, { passive: false });
        sync(); ed = true;
        host2.querySelector('#eX').onclick = function () { host2.hidden = true; host2.innerHTML = ''; ed = null; };
        host2.querySelector('#eOk').onclick = function () {
          var mode = host2.querySelector('input[name=eMd]:checked').value;
          var out = document.createElement('canvas'); out.width = FW * 2; out.height = FH * 2;
          var og = out.getContext('2d'); og.fillStyle = '#F4EAD0'; og.fillRect(0, 0, out.width, out.height); og.drawImage(img, ox * 2, oy * 2, iw * sc * 2, ih * sc * 2);
          host2.hidden = true; host2.innerHTML = ''; ed = null;
          err(''); busy = true; photo = ''; cut = false; q('#fSub').disabled = true;
          var pv = q('#fPv'), bar = q('#fB'), fill = bar.firstChild;
          function done(d, c, msg) { photo = d; cut = c; var im = h('img'); im.src = d; im.alt = ''; pv.innerHTML = ''; pv.appendChild(im); q('#fS').textContent = msg; }
          function fin() { busy = false; bar.hidden = true; q('#fSub').disabled = false; }
          if (mode === 'keep') {
            var d = out.toDataURL('image/jpeg', 0.85), qq = .85; while (d.length * .75 > 600000 && qq > .4) { qq -= .1; d = out.toDataURL('image/jpeg', qq); }
            done(d, false, '✔ படம் அப்படியே சேர்க்கப்பட்டது'); fin(); return;
          }
          bar.hidden = false; pv.textContent = '…';
          out.toBlob(function (blob) {
            PhotoCutout.process(blob, function (msg, frac) { q('#fS').textContent = msg; fill.style.width = Math.round((frac || 0) * 100) + '%'; }).then(function (r) {
              done(r.dataUrl, r.cutout, r.cutout ? '✔ உருவம் மட்டும் வெட்டப்பட்டது' : '⚠ தானாக வெட்ட முடியவில்லை (இணையம் தேவை) — அசல் படம் பயன்படும்');
            }).catch(function (x) { err(x.message || 'படத்தைச் செயல்படுத்த முடியவில்லை'); pv.textContent = 'படம் இல்லை'; q('#fS').textContent = ''; }).then(fin);
          }, 'image/png');
        };
        host2.scrollIntoView({ block: 'nearest' });
      };
      img.onerror = function () { URL.revokeObjectURL(url); err('படத்தைப் படிக்க முடியவில்லை'); };
      img.src = url;
    }
    q('#fP').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = ''; if (!f) return;
      var pbad = window.NPFile ? NPFile.check(f, 'image') : (/^image\//.test(f.type) ? '' : 'படக் கோப்பை மட்டும் தேர்வு செய்யவும்');
      if (pbad) { err(pbad); return; }
      err(''); openEditor(f);
    };
    q('#fSub').onclick = function () {
      err(''); if (busy) { err('படம் செயல்படுகிறது, சற்று காத்திருக்கவும்'); return; }
      if (q('#fH').value) { closeOverlays(); return; }                       /* bot trap */
      if (!pre && Date.now() - t0 < 4000) { err('சிறிது நேரம் கழித்து மீண்டும் அழுத்தவும்'); return; }
      var last = +ls.g('np_art_last') || 0; if (!pre && Date.now() - last < 30000) { err('அடுத்த கட்டுரையை சிறிது நேரம் கழித்து அனுப்பவும்'); return; }
      var a = { name: q('#fN').value, role: q('#fR').value, title: q('#fT').value, summary: q('#fU').value, body: q('#fG').value, photo: photo, photos: artImg, cutout: cut };
      if (!a.name.trim() || !a.role.trim() || !a.title.trim() || !a.summary.trim() || !a.body.trim()) { err('* குறித்த எல்லா புலங்களையும் நிரப்பவும்'); return; }
      q('#fSub').disabled = true; q('#fSub').textContent = 'அனுப்புகிறது…';
      (pre ? S.update(pre, { name: a.name, role: a.role, title: a.title, summary: a.summary, body: a.body, photo: a.photo, photos: artImg, cutout: cut }) : S.submit(a)).then(function () {
        if (!pre) ls.s('np_art_last', String(Date.now()));
        var f = q('#fF'); f.innerHTML = ''; var ok = h('div', 'fm-ok'); ok.appendChild(h('b', '', '✔ நன்றி!'));
        ok.append(pre ? 'மாற்றங்கள் சேமிக்கப்பட்டன. தேவைப்பட்டால் Inbox-இல் ஒப்புதல் கொடுக்கவும்.' : 'உங்கள் கட்டுரை நிர்வாகியின் ஒப்புதலுக்கு அனுப்பப்பட்டது. ஒப்புதல் கிடைத்ததும் அலமாரியில் தோன்றும்.'); f.appendChild(ok);
        var c = h('button', 'fm-btn pri', 'சரி'); c.onclick = function () { closeOverlays(); if (S.mode === 'local') refresh(); }; f.appendChild(c);
      }).catch(function (x) { err('அனுப்ப முடியவில்லை: ' + (x.message || '')); q('#fSub').disabled = false; q('#fSub').textContent = 'சமர்ப்பிக்கவும்'; });
    };
    if (pre) {   /* அட்மின் திருத்தம்: ஏற்கனவே உள்ள கட்டுரை நிரப்பப்பட்டு, சேமிக்கும்போது அதே பதிவு மாறும் */
      q('#fN').value = pre.name && pre.name !== '-' ? pre.name : ''; q('#fR').value = pre.role && pre.role !== '-' ? pre.role : '';
      q('#fT').value = pre.title || ''; q('#fU').value = pre.summary || ''; q('#fG').value = pre.body || '';
      if (pre.photo && /^data:/.test(pre.photo)) { photo = pre.photo; cut = !!pre.cutout; var pm = h('img'); pm.src = photo; pm.alt = ''; pm.style.cssText = 'width:100%;height:100%;object-fit:cover'; q('#fPv').innerHTML = ''; q('#fPv').appendChild(pm); }
      if (pre.photos && /^data:/.test(pre.photos)) { artImg = pre.photos; var am = h('img'); am.src = artImg; am.alt = ''; am.style.cssText = 'width:100%;height:100%;object-fit:cover'; q('#fAv').innerHTML = ''; q('#fAv').appendChild(am); }
      q('#fSub').textContent = '💾 சேமி';
    }
    fm.scrollTop = 0; q('#fN').focus({ preventScroll: true });
  }

    window.ArticleShelf = {
    mount: function (sc, hostEl) {
      host = hostEl || sc.parentNode; sc.classList.add('art');
      root = sc; if (!root.querySelector('#aS')) build();
      closeOverlays(); refresh();
      var ed = S.takeEdit('article');   /* அட்மின் Inbox-இலிருந்து Edit */
      if (ed && S.isAdmin()) S.findForEdit('article', ed.id).then(function (a) { openForm(a); }).catch(function () { alert('கட்டுரையை ஏற்ற முடியவில்லை'); });
    },
    unmount: function (sc) { if (sc) sc.classList.remove('art'); closeOverlays(); }
  };
})();
