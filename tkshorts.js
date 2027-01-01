/* Theekkathir Digital — news video card. Independent of the other studios: own page, own canvas, own storage keys. */
(function () {
  'use strict';
  var C = { wine: '#4A1539', wineD: '#24091D', violet: '#5B2A91', gold: '#D4A84A', white: '#FFFFFF', red: '#D7262E', ivory: '#F6F1EA', ink: '#1D0E19' };
  var SIZES = { '9x16': [1080, 1920], '4x5': [1080, 1350], '1x1': [1080, 1080], '16x9': [1920, 1080] };
  var KEY = 'tkd_shorts_v1';
  var today = (function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
  var DEF = {
    design: 'angle', size: '9x16', headline: 'உங்கள் செய்தியின் முக்கியத் தலைப்பு இங்கே', sub: 'செய்தியின் சுருக்கமான துணைத்தலைப்பு',
    location: 'சென்னை', date: today, category: 'தமிழ்நாடு', ticker: 'தீக்கதிர் டிஜிட்டல் — உடனுக்குடன் செய்திகள்', social: 'YouTube  ·  Facebook  ·  Instagram  ·  X',
    logo: '', zoom: 1, px: 50, py: 50,
    show: { logo: 1, category: 1, breaking: 1, sub: 1, location: 1, date: 1, ticker: 1, social: 1 }
  };
  var S = JSON.parse(JSON.stringify(DEF));
  try {
    var old = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (old) { for (var k in old) S[k] = old[k]; S.date = today; for (var s in DEF.show) if (!(s in S.show)) S.show[s] = 1; }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), g = cv.getContext('2d');
  var media = null, isVideo = false, logoImg = null, t0 = performance.now(), guide = false;

  /* ---------- drawing helpers ---------- */
  function font(w, px) { return w + ' ' + Math.round(px) + 'px "Noto Sans Tamil","Latha","Nirmala UI",FreeSerif,sans-serif'; }
  function rect(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
  function poly(pts, fill) { g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); }
  function grad(x0, y0, x1, y1, stops) { var l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { l.addColorStop(s[0], s[1]); }); return l; }
  function text(str, x, y, w, px, color, align) {   /* one line, shrinks to fit; y = middle */
    g.font = font(w.w, px); var m = g.measureText(str).width;
    if (m > w.max) { px *= w.max / m; g.font = font(w.w, px); }
    g.fillStyle = color; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(str, x, y);
    return Math.min(m, w.max);
  }
  function wrap(str, maxW) {   /* break on spaces only, so Tamil letters are never split */
    var out = [];
    String(str).split('\n').forEach(function (para) {
      var line = '';
      para.split(/\s+/).filter(Boolean).forEach(function (word) {
        var t = line ? line + ' ' + word : word;
        if (line && g.measureText(t).width > maxW) { out.push(line); line = word; } else line = t;
      });
      if (line) out.push(line);
    });
    return out;
  }
  function block(str, x, y, w, h, o) {   /* fits text inside a box: largest size that fits in o.lines lines */
    var px = o.px, lines, lh, wide;
    for (;;) {
      g.font = font(o.w, px); lines = wrap(str, w); lh = px * 1.38;
      wide = lines.some(function (l) { return g.measureText(l).width > w; });
      if ((!wide && lines.length <= o.lines && lines.length * lh <= h) || px <= 16) break;
      px -= 2;
    }
    var top = y + (o.valign === 'top' ? 0 : o.valign === 'bottom' ? h - lines.length * lh : (h - lines.length * lh) / 2);
    g.fillStyle = o.color; g.textBaseline = 'middle'; g.textAlign = o.align || 'left';
    var tx = o.align === 'center' ? x + w / 2 : x;
    lines.forEach(function (l, i) { g.fillText(l, tx, top + lh * (i + 0.5)); });
  }
  function video(x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    var mw = media && (media.videoWidth || media.naturalWidth), mh = media && (media.videoHeight || media.naturalHeight);
    if (mw) {
      var k = Math.max(w / mw, h / mh) * S.zoom, dw = mw * k, dh = mh * k;
      g.drawImage(media, x + (w - dw) * S.px / 100, y + (h - dh) * S.py / 100, dw, dh);
    } else {
      rect(x, y, w, h, grad(x, y, x + w, y + h, [[0, '#2B1630'], [1, '#0F0812']]));
      var cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.09;
      g.strokeStyle = C.gold; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      poly([[cx - r * 0.28, cy - r * 0.42], [cx + r * 0.48, cy], [cx - r * 0.28, cy + r * 0.42]], C.gold);
      text('வீடியோ / படம்', cx, cy + r + 52, { w: 400, max: w - 40 }, 34, '#CDB9D3', 'center');
    }
    g.restore();
  }
  function logo(x, y, h, color, maxW) {   /* returns width used */
    if (!S.show.logo) return 0;
    if (logoImg && logoImg.naturalWidth) {
      var w = Math.min(maxW, h * logoImg.naturalWidth / logoImg.naturalHeight), lh = w * logoImg.naturalHeight / logoImg.naturalWidth;
      g.drawImage(logoImg, x, y + (h - lh) / 2, w, lh); return w;
    }
    var a = text('தீக்கதிர்', x, y + h * 0.38, { w: 900, max: maxW }, h * 0.56, color);
    g.save(); try { g.letterSpacing = Math.round(h * 0.09) + 'px'; } catch (e) {}
    var b = text('DIGITAL', x + 2, y + h * 0.84, { w: 700, max: maxW }, h * 0.24, C.gold);
    g.restore();
    return Math.max(a, b);
  }
  function dateText() {
    if (!S.date) return '';
    var p = S.date.split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : S.date;
  }
  function meta() { return { loc: S.show.location ? S.location.trim() : '', date: S.show.date ? dateText() : '' }; }
  function pin(x, y, r, color) {
    g.fillStyle = color; g.beginPath(); g.arc(x, y - r * 0.35, r, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(x, y + r * 1.5); g.closePath(); g.fill();
    g.fillStyle = C.wine; g.beginPath(); g.arc(x, y - r * 0.35, r * 0.38, 0, 7); g.fill();
  }
  function tag(x, y, h, label, fill, color, maxW, shape) {   /* category / breaking label; returns width */
    var px = h * 0.48, slant = h * 0.34;
    g.font = font(700, px); var tw = Math.min(g.measureText(label).width, maxW - h * 1.2), w = tw + h * 1.1;
    if (shape === 'hex') poly([[x, y + h / 2], [x + slant, y], [x + w - slant, y], [x + w, y + h / 2], [x + w - slant, y + h], [x + slant, y + h]], fill);
    else if (shape === 'box') rect(x, y, w, h, fill);
    else poly([[x + slant, y], [x + w, y], [x + w - slant, y + h], [x, y + h]], fill);
    text(label, x + w / 2, y + h / 2 + 2, { w: 700, max: tw }, px, color, 'center');
    return w;
  }
  function tags(x, y, h, maxW, shape) {
    var used = 0;
    if (S.show.breaking) used += tag(x, y, h, 'BREAKING', C.red, C.white, maxW, shape) + 12;
    if (S.show.category && S.category.trim()) used += tag(x + used, y, h, S.category.trim(), C.gold, C.ink, maxW - used, shape);
    return used;
  }
  function ticker(x, y, w, h, bg, color, t) {
    if (!S.show.ticker || !S.ticker.trim()) return;
    rect(x, y, w, h, bg); rect(x, y, w, 3, C.gold);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.font = font(700, h * 0.44); g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'left';
    var msg = S.ticker.trim() + '     ◆     ', tw = g.measureText(msg).width;
    for (var px = x + 30 - (t * 110) % tw; px < x + w; px += tw) g.fillText(msg, px, y + h / 2 + 3);
    g.restore();
  }
  function headline(x, y, w, h, o) {
    var sub = S.show.sub && S.sub.trim(), sh = sub ? Math.min(h * 0.26, 70) : 0;
    block(S.headline, x, y, w, h - sh, { w: 700, px: o.px, lines: o.lines || 3, color: o.color, align: o.align, valign: o.valign });
    if (sub) block(S.sub, x, y + h - sh, w, sh, { w: 400, px: o.px * 0.46, lines: 1, color: o.subColor, align: o.align });
  }
  function info(x, y, w, h, color, accent) {   /* location left, date right */
    var m = meta();
    if (m.loc) { pin(x + 14, y + h / 2 - 4, 14, accent); text(m.loc, x + 42, y + h / 2, { w: 700, max: w * 0.55 }, h * 0.5, color); }
    if (m.date) text(m.date, x + w, y + h / 2, { w: 700, max: w * 0.38 }, h * 0.46, accent, 'right');
  }
  function social(x, y, w, color, align) {
    if (S.show.social && S.social.trim()) text(S.social.trim(), x, y, { w: 400, max: w }, 26, color, align || 'center');
  }
  function corners(x, y, w, h, L, t) {
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
      rect(Math.min(c[0], c[0] + L * c[2]), c[3] > 0 ? c[1] : c[1] - t, L, t, C.gold);
      rect(c[2] > 0 ? c[0] : c[0] - t, Math.min(c[1], c[1] + L * c[3]), t, L, C.gold);
    });
  }

  /* ---------- three layouts ---------- */
  var DESIGNS = {
    /* 1. Angle desk: cut-corner headline slab above a framed video */
    angle: function (W, H, t) {
      var wide = W > H, tall = H >= 1900, M = 44;
      rect(0, 0, W, H, grad(0, 0, W, H, [[0, C.wine], [0.55, C.wineD], [1, '#2C1250']]));
      poly([[W * 0.62, 0], [W, 0], [W, H * 0.16]], 'rgba(91,42,145,.55)');
      if (wide) {
        var L = 640;
        logo(M, 40, 112, C.white, L - M * 2);
        tags(M, 190, 58, L - M * 2);
        poly([[M, 282], [L - 60, 282], [L - M, 326], [L - M, 760], [M, 760]], 'rgba(255,255,255,.07)');
        rect(M, 282, 10, 478, C.gold);
        headline(M + 38, 306, L - M * 2 - 66, 430, { px: 66, lines: 5, color: C.white, subColor: '#E9CF93' });
        info(M, 800, L - M * 2, 60, C.white, C.gold);
        social(M, 905, L - M * 2, '#CDB9D3', 'left');
        video(L, 44, W - L - 44, H - 178); corners(L - 10, 34, W - L - 24, H - 158, 70, 6);
        ticker(0, H - 90, W, 90, '#14040F', C.white, t);
        return;
      }
      var top = tall ? 48 : 24, lh = tall ? 104 : 80;
      logo(M, top, lh, C.white, 480);
      var tagH = tall ? 58 : 46;
      g.save();
      var tw = (S.show.breaking ? 250 : 0) + (S.show.category ? 260 : 0);
      tags(W - M - Math.min(tw, 520), top + (lh - tagH) / 2, tagH, 520);
      g.restore();
      var hy = top + lh + (tall ? 22 : 14), hh = tall ? 270 : H > 1200 ? 222 : 170;
      poly([[0, hy], [W - 90, hy], [W, hy + 62], [W, hy + hh], [0, hy + hh]], C.ivory);
      poly([[W - 90, hy], [W, hy], [W, hy + 62]], C.gold);
      rect(0, hy, 18, hh, C.violet);
      headline(M + 10, hy + 12, W - M * 2 - 20, hh - 24, { px: tall ? 78 : 58, lines: tall ? 3 : 2, color: C.ink, subColor: C.violet });
      var tk = S.show.ticker ? (tall ? 82 : 60) : 0;
      var below = (tall ? 132 : 108) + tk;
      var vy = hy + hh + (tall ? 14 : 18), vh = H - vy - below;
      video(24, vy, W - 48, vh); corners(14, vy - 10, W - 28, vh + 20, 78, 7);
      var iy = vy + vh + (tall ? 18 : 26);
      info(M, iy, W - M * 2, tall ? 54 : 44, C.white, C.gold);
      social(W / 2, iy + (tall ? 86 : 64), W - M * 2, '#CDB9D3');
      ticker(0, H - tk, W, tk, '#14040F', C.white, t);
    },
    /* 2. Editorial column: light paper, wine spine, headline card overlapping the video */
    column: function (W, H, t) {
      var wide = W > H, tall = H >= 1900, sp = wide ? 150 : 112;
      rect(0, 0, W, H, C.ivory);
      rect(0, 0, sp, H, grad(0, 0, 0, H, [[0, C.wine], [1, C.violet]]));
      rect(sp, 0, 8, H, C.gold);
      g.save(); g.translate(sp / 2, H / 2); g.rotate(-Math.PI / 2);
      var label = [S.show.breaking ? 'BREAKING' : '', S.show.category ? S.category.trim() : ''].filter(Boolean).join('  |  ');
      if (label) text(label, 0, 0, { w: 900, max: H * 0.7 }, wide ? 50 : 42, C.white, 'center');
      g.restore();
      if (S.show.breaking) rect(0, 0, sp, wide ? 110 : 90, C.red);
      var x = sp + 8, M = 36, cw = W - x - M * 2;
      var tk = S.show.ticker ? (tall ? 82 : 62) : 0;
      var headH = tall ? 118 : 88;
      logo(x + M, wide ? 24 : tall ? 44 : 14, headH - (tall ? 10 : 8), C.wine, 460);
      var m = meta();
      if (m.date) text(m.date, W - M, (wide ? 24 : tall ? 44 : 14) + headH / 2, { w: 700, max: 260 }, 34, C.wine, 'right');
      var vy = tall ? 190 : headH + 26;
      var vh = wide ? 640 : tall ? 1250 : H - vy - (H > 1200 ? 320 : 262) - tk;
      video(x, vy, W - x, vh);
      var cy = vy + vh - (wide ? 60 : 50), ch = H - tk - cy - (tall ? 110 : 66);
      rect(x + M, cy, cw, ch, C.white);
      rect(x + M, cy, 150, 10, C.gold); rect(x + M + 150, cy, cw - 150, 2, C.violet);
      headline(x + M * 2, cy + 22, cw - M * 2, ch - 38, { px: wide ? 64 : tall ? 70 : 52, lines: wide || !tall ? 2 : 3, color: C.ink, subColor: C.violet });
      var by = H - tk - (tall ? 60 : 33);
      if (m.loc) { pin(x + M + 14, by - 3, 13, C.violet); text(m.loc, x + M + 40, by, { w: 700, max: cw * 0.34 }, tall ? 34 : 28, C.wine); }
      social(W - M, by, cw * 0.62, C.violet, 'right');
      ticker(x, H - tk, W - x, tk, C.wine, C.white, t);
    },
    /* 3. Full frame: video edge to edge, type on gradients */
    lens: function (W, H, t) {
      var wide = W > H, tall = H >= 1900, M = wide ? 70 : 54;
      video(0, 0, W, H);
      rect(0, 0, W, H * 0.22, grad(0, 0, 0, H * 0.22, [[0, 'rgba(36,9,29,.92)'], [1, 'rgba(36,9,29,0)']]));
      var gy = H * (tall ? 0.56 : wide ? 0.4 : 0.48);
      rect(0, gy, W, H - gy, grad(0, gy, 0, H, [[0, 'rgba(36,9,29,0)'], [0.45, 'rgba(36,9,29,.9)'], [1, '#24091D']]));
      var top = tall ? 100 : 36;
      logo(M, top, tall ? 104 : 88, C.white, 480);
      var m = meta();
      if (m.date) text(m.date, W - M, top + 50, { w: 700, max: 260 }, 34, C.white, 'right');
      var tk = S.show.ticker ? (tall ? 82 : 62) : 0;
      var foot = H - tk - (tall ? 250 : 112);
      var hh = tall ? 330 : wide ? 230 : H > 1200 ? 270 : 220;
      var hw = wide ? W * 0.68 : W - M * 2 - 34;
      tags(M, foot - hh - (tall ? 84 : 66), tall ? 60 : 50, W - M * 2, 'hex');
      rect(M, foot - hh + 14, 9, hh - 28, C.gold);
      headline(M + 34, foot - hh, hw, hh, { px: tall ? 80 : 62, lines: wide ? 2 : 3, color: C.white, subColor: '#E9CF93' });
      rect(M, foot + 16, W - M * 2, 2, 'rgba(212,168,74,.7)');
      if (m.loc) { pin(M + 14, foot + 58, 13, C.gold); text(m.loc, M + 40, foot + 61, { w: 700, max: W * 0.3 }, 32, C.white); }
      social(W - M, foot + 61, W * 0.55, '#E4D5E8', 'right');
      ticker(0, H - tk, W, tk, 'rgba(74,21,57,.96)', C.white, t);
    }
  };

  function draw(t) {
    var W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    (DESIGNS[S.design] || DESIGNS.angle)(W, H, t);
  }
  function drawGuide() {   /* preview only: areas that Reels / Shorts buttons usually cover */
    if (!guide || S.size !== '9x16') return;
    g.save(); g.setLineDash([16, 12]); g.lineWidth = 4; g.strokeStyle = '#00E5FF';
    g.strokeRect(40, 190, 900, 1360); g.restore();
  }
  function loop(now) { draw((now - t0) / 1000); drawGuide(); requestAnimationFrame(loop); }

  /* ---------- controls ---------- */
  function resize() {
    var z = SIZES[S.size] || SIZES['9x16']; cv.width = z[0]; cv.height = z[1];
    document.querySelectorAll('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.size === S.size); });
    document.querySelectorAll('[data-design]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.design === S.design); });
    $('guideRow').hidden = S.size !== '9x16';
  }
  function setLogo(u) { logoImg = null; if (u) { logoImg = new Image(); logoImg.src = u; } }
  function fill() {
    document.querySelectorAll('[data-f]').forEach(function (e) { e.value = S[e.dataset.f]; });
    document.querySelectorAll('[data-show]').forEach(function (e) { e.checked = !!S.show[e.dataset.show]; });
    setLogo(S.logo); resize();
  }
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.f) { S[el.dataset.f] = el.type === 'range' ? +el.value : el.value; save(); }
    else if (el.dataset.show) { S.show[el.dataset.show] = el.checked ? 1 : 0; save(); }
    else if (el.id === 'guide') guide = el.checked;
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.size) { S.size = b.dataset.size; save(); resize(); }
    if (b.dataset.design) { S.design = b.dataset.design; save(); resize(); }
  });
  $('media').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    if (media && media.src) { if (media.pause) media.pause(); URL.revokeObjectURL(media.src); }
    isVideo = /^video\//.test(f.type);
    media = isVideo ? document.createElement('video') : new Image();
    if (isVideo) { media.muted = true; media.loop = true; media.playsInline = true; }
    media.onerror = function () { say('இந்தக் கோப்பைத் திறக்க முடியவில்லை. JPG, PNG அல்லது MP4 பயன்படுத்தவும்.'); media = null; };
    media.src = URL.createObjectURL(f);
    if (isVideo) media.play().catch(function () {});
    $('playBtn').hidden = !isVideo;
    say('');
  });
  $('playBtn').addEventListener('click', function () { if (media && isVideo) { if (media.paused) media.play(); else media.pause(); } });
  $('logoFile').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      S.logo = c.toDataURL('image/png'); setLogo(S.logo); save(); URL.revokeObjectURL(url);
    };
    im.src = url;
  });
  $('logoDel').addEventListener('click', function () { S.logo = ''; setLogo(''); $('logoFile').value = ''; save(); });
  $('reset').addEventListener('click', function () {
    if (!window.confirm('எழுத்துகளையும் அமைப்புகளையும் முதலில் இருந்ததுபோல் மாற்றவா?')) return;
    S = JSON.parse(JSON.stringify(DEF)); save(); fill();
  });
  function say(m) { $('msg').textContent = m; }
  $('png').addEventListener('click', function () {
    var btn = this; btn.disabled = true;
    ready().then(function () {
      draw((performance.now() - t0) / 1000);
      cv.toBlob(function (blob) {
        btn.disabled = false;
        if (!blob) { say('PNG உருவாக்க முடியவில்லை. மீண்டும் முயலவும்.'); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = 'theekkathir-' + S.design + '-' + S.size + '-' + S.date + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        say('PNG பதிவிறக்கம் ஆனது.');
      }, 'image/png');
    });
  });
  function ready() { return window.FontKit ? FontKit.load('Noto Sans Tamil') : Promise.resolve(); }

  fill(); ready(); requestAnimationFrame(loop);
})();
