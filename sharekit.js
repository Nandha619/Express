/* ShareKit — Download + Share for every public item (photo / PDF / poster / article card / video link).
   After a download a small sheet offers Share; the shared text always carries the content's script + the Express Media link. */
(function () {
  'use strict';
  var LINK = 'https://expressmedia24x7.vercel.app/';
  var css = '#skS{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:none;justify-content:center;padding:0 10px calc(env(safe-area-inset-bottom,0px) + 10px);pointer-events:none}' +
    '#skS.on{display:flex}#skS .b{pointer-events:auto;width:min(100%,440px);background:#fff;color:#111;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.45);padding:14px;font:600 14px/1.4 "Noto Sans Tamil",system-ui,sans-serif;animation:skUp .25s ease}' +
    '@keyframes skUp{from{transform:translateY(30px);opacity:0}}#skS h4{margin:0 0 4px;font:800 16px "Noto Sans Tamil",system-ui,sans-serif}#skS p{margin:0 0 10px;color:#555;font-size:13px;white-space:pre-line;max-height:5.6em;overflow:hidden}' +
    '#skS .r{display:flex;gap:8px}#skS button{flex:1;border:0;border-radius:12px;height:46px;font:800 15px "Noto Sans Tamil",system-ui,sans-serif;cursor:pointer}' +
    '#skS .go{background:#d71920;color:#fff}#skS .cp{background:#f0f0f0;color:#111}#skS .x{flex:none;width:46px;background:#f0f0f0;color:#111}';
  var sheet, tm;
  function toast(m) { try { var t = document.getElementById('toast'); if (t) { t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); } } catch (e) {} }
  function ui() {
    if (sheet) return sheet;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    sheet = document.createElement('div'); sheet.id = 'skS'; sheet.innerHTML = '<div class="b"><h4></h4><p></p><div class="r"><button class="go" type="button">⤴ Share</button><button class="cp" type="button">🔗 Copy link</button><button class="x" type="button" aria-label="Close">✕</button></div></div>';
    document.body.appendChild(sheet); sheet.querySelector('.x').onclick = function () { sheet.classList.remove('on'); };
    return sheet;
  }
  function linkFor(view) { return LINK + (view ? '#' + view : ''); }
  function caption(o) {
    var parts = [];
    if (o.title) parts.push(o.title);
    if (o.text) parts.push(o.text);
    parts.push('▶ ' + linkFor(o.view));
    return parts.join('\n\n');
  }
  function copy(text) {
    try { return navigator.clipboard.writeText(text).then(function () { toast('Copied — paste it in any app'); }, function () { toast('Could not copy'); }); } catch (e) { toast('Could not copy'); }
  }
  /* o: {title,text,view,blob,filename} */
  function share(o) {
    var cap = caption(o), data = { title: o.title || 'Express Media', text: cap };
    if (o.blob && navigator.canShare) {
      try {
        var f = new File([o.blob], o.filename || 'express-media', { type: o.blob.type || 'application/octet-stream' });
        if (navigator.canShare({ files: [f] })) { return navigator.share({ files: [f], title: data.title, text: cap }).catch(function () {}); }
      } catch (e) {}
    }
    if (navigator.share) { return navigator.share({ title: data.title, text: cap }).catch(function () {}); }
    return copy(cap);
  }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name || 'express-media'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  /* download, then offer Share (with the content's script + link) */
  function saved(blob, name, o) {
    o = o || {}; o.blob = blob; o.filename = name; download(blob, name);
    var s = ui(); s.querySelector('h4').textContent = '✔ ' + (o.done || 'Downloaded');
    s.querySelector('p').textContent = (o.text ? o.text.slice(0, 120) + '\n' : '') + linkFor(o.view);
    s.querySelector('.go').onclick = function () { share(o); };
    s.querySelector('.cp').onclick = function () { copy(caption(o)); };
    s.querySelector('.cp').style.display = '';
    s.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { s.classList.remove('on'); }, 20000);
  }
  /* only Share (no download), e.g. a YouTube video: sheet with Share + Copy */
  function offer(o) {
    var s = ui(); s.querySelector('h4').textContent = o.head || 'Share';
    s.querySelector('p').textContent = (o.text ? o.text.slice(0, 120) + '\n' : '') + linkFor(o.view);
    s.querySelector('.go').onclick = function () { share(o); };
    s.querySelector('.cp').onclick = function () { copy(caption(o)); };
    s.querySelector('.cp').style.display = o.noCopy ? 'none' : '';
    s.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { s.classList.remove('on'); }, 20000);
  }

  /* ---- a share card image (white palm-leaf look): title, by-line, text, link ---- */
  function wrap(ctx, text, maxW) {
    var out = [];
    String(text || '').split(/\n+/).forEach(function (para) {
      var cur = '';
      para.split(/\s+/).filter(Boolean).forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; });
      if (cur) out.push(cur);
    });
    return out;
  }
  function loadImg(src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  /* o: {title, by, role, body, photo, view} → Promise<Blob(jpeg)> */
  function card(o) {
    var W = 1080, pad = 70, F = '"Noto Serif Tamil","Noto Sans Tamil",serif';
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W;
    return Promise.all([loadImg(o.photo), loadImg(o.hero || ''), loadImg('logo-wide.png')]).then(function (imgs) {
      var img = imgs[0], hero = imgs[1], LG = imgs[2];
      c.height = 3000; x.font = '800 62px ' + F; var tl = wrap(x, o.title, W - pad * 2).slice(0, 4);
      x.font = '600 40px ' + F; var bl = wrap(x, o.body, W - pad * 2 - 20).slice(0, 14);
      var H = 140 + (hero ? 560 : 0) + (img ? 250 : 0) + tl.length * 80 + 120 + bl.length * 66 + 220;
      c.height = Math.max(H, 900); x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height);
      x.strokeStyle = 'rgba(150,120,60,.12)'; x.lineWidth = 2; for (var yy = 40; yy < c.height; yy += 44) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
      x.strokeStyle = '#b69a63'; x.lineWidth = 8; x.strokeRect(24, 24, W - 48, c.height - 48);
      x.fillStyle = '#a98a55'; [c.height / 2].forEach(function (cy) { x.beginPath(); x.arc(52, cy, 9, 0, 7); x.fill(); x.beginPath(); x.arc(W - 52, cy, 9, 0, 7); x.fill(); });
      var y = 110; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#8E2B1B'; x.font = '700 34px ' + F; if (LG) { var lh = 90, lw = LG.width * lh / LG.height; x.drawImage(LG, W / 2 - lw / 2, y - lh / 2, lw, lh); y += 80; } else { x.fillText('Express Media 24x7', W / 2, y); y += 70; }
      if (hero) { var hw = W - pad * 2, hh = 500, hk = Math.max(hw / hero.width, hh / hero.height); x.save(); x.beginPath(); x.rect(pad, y, hw, hh); x.clip(); x.drawImage(hero, pad + hw / 2 - hero.width * hk / 2, y + hh / 2 - hero.height * hk / 2, hero.width * hk, hero.height * hk); x.restore(); y += hh + 60; }
      if (img) { var r = 100; x.save(); x.beginPath(); x.arc(W / 2, y + r, r, 0, 7); x.clip(); var k = Math.max(2 * r / img.width, 2 * r / img.height); x.drawImage(img, W / 2 - img.width * k / 2, y + r - img.height * k * .35, img.width * k, img.height * k); x.restore(); x.strokeStyle = '#a98a55'; x.lineWidth = 6; x.beginPath(); x.arc(W / 2, y + r, r, 0, 7); x.stroke(); y += 2 * r + 50; }
      x.fillStyle = '#000'; x.font = '800 62px ' + F; tl.forEach(function (l) { x.fillText(l, W / 2, y); y += 80; });
      if (o.by) { y += 14; x.fillStyle = '#5a3412'; x.font = '700 36px ' + F; x.fillText(o.by + (o.role ? ' · ' + o.role : ''), W / 2, y); y += 70; }
      x.textAlign = 'left'; x.fillStyle = '#111'; x.font = '600 40px ' + F; bl.forEach(function (l) { x.fillText(l, pad + 10, y); y += 66; });
      x.textAlign = 'center'; y = c.height - 120; x.fillStyle = '#8E2B1B'; x.fillRect(pad, y - 50, W - pad * 2, 100); x.fillStyle = '#fff'; x.font = '800 36px "Noto Sans Tamil",sans-serif'; x.fillText('Read more ▶ ' + linkFor(o.view).replace('https://', ''), W / 2, y);
      return new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/jpeg', .92); });
    });
  }
  function dataBlob(url) { return fetch(url).then(function (r) { return r.blob(); }); }
  window.ShareKit = { link: linkFor, caption: caption, share: share, download: download, saved: saved, offer: offer, card: card, dataBlob: dataBlob, toast: toast };
})();
