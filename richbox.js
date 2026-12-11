/* Express Media — RichBox (richbox.js)
   Rich text box: Bold · Italic · Underline · text colour · highlight · font size · alignment · list · indent · image · Insert · Clear · Plain text.

   STORAGE (changed): a rich box saves SANITIZED HTML with the prefix  <!--rb-->  (e.g. "<!--rb--><b>Hi</b>").
   Old posts (plain text with **bold** ~~italic~~ __underline__ *red* marks) still open and show correctly.
   RichBox.html(stored) / RichBox.fill(el, stored) -> safe display of either kind (everything is sanitized)
   RichBox.strip(stored) -> plain text (share cards, book import)
   RichBox.attach(textarea, {mode:'rich'})  -> full toolbar box
   RichBox.attach(textarea, {mode:'marks'}) -> news card / ticker: normal text box + Red and Clear (these are drawn on a canvas, plain text only) */
(function () {
  'use strict';
  var RED = '#dc2626', PFX = '<!--rb-->', MAXHTML = 380000;
  var VAL = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  var COLORS = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0f766e'];
  var SIZES = [12, 14, 16, 18, 20, 24, 28, 32];

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function isHtml(s) { return String(s || '').indexOf(PFX) === 0; }

  /* ---------- legacy plain-text marks: matched like brackets ---------- */
  var MARKS = ['**', '~~', '__', '*'], TAG = { '**': 'b', '~~': 'i', '__': 'u', '*': 'font' };
  function parse(text, asHtml) {
    var src = String(text || '').replace(/\r/g, ''), out = [], stack = [], i = 0, k, m, top;
    function dropOpen(from) { while (stack.length > from) { var o = stack.pop(); out[o.at] = { t: o.m }; } }
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === '\n') { dropOpen(0); out.push({ t: '\n' }); i++; continue; }
      top = stack.length ? stack[stack.length - 1].m : '';
      m = '';
      if (top && src.substr(i, top.length) === top) { m = top; stack.pop(); out.push({ close: m }); i += m.length; continue; }
      for (k = 0; k < MARKS.length; k++) if (src.substr(i, MARKS[k].length) === MARKS[k]) { m = MARKS[k]; break; }
      if (m) { stack.push({ m: m, at: out.length }); out.push({ open: m }); i += m.length; continue; }
      out.push({ t: ch }); i++;
    }
    dropOpen(0);
    var res = '';
    out.forEach(function (o) {
      if (o.open) res += asHtml ? '<' + TAG[o.open] + (o.open === '*' ? ' color="' + RED + '"' : '') + '>' : '';
      else if (o.close) res += asHtml ? '</' + TAG[o.close] + '>' : '';
      else res += asHtml ? (o.t === '\n' ? '<br>' : esc(o.t)) : o.t;
    });
    return res;
  }

  /* ---------- sanitizer: only a short allow-list survives ---------- */
  var CSSCOL = /^(#[0-9a-f]{3,8}|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)|transparent)$/i;
  var IMG = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/;
  /* font names allowed in saved text (same list as fonts.js; falls back to a built-in copy when fonts.js is not loaded) */
  var NAMES = ['Noto Sans Tamil', 'Noto Serif Tamil', 'Mukta Malar', 'Hind Madurai', 'Catamaran', 'Anek Tamil', 'Roboto', 'Montserrat', 'Poppins', 'Oswald', 'Open Sans'];
  function FK() {
    return window.FontKit || { LIST: NAMES.map(function (n) { return { n: n }; }), known: function (n) { return NAMES.indexOf(n) >= 0; }, stack: function (n) { return '"' + n + '","Noto Sans Tamil",sans-serif'; }, load: function () {}, ensureHtml: function () {} };
  }
  var MAP = { b: 'b', strong: 'b', i: 'i', em: 'i', u: 'u', s: 's', strike: 's', br: 'br', hr: 'hr', ul: 'ul', ol: 'ol', li: 'li', div: 'div', p: 'p', blockquote: 'blockquote', font: 'span', span: 'span', img: 'img' };
  var DROP = { script: 1, style: 1, iframe: 1, object: 1, embed: 1, link: 1, meta: 1, svg: 1, math: 1, form: 1, textarea: 1, select: 1, button: 1, input: 1 };
  function sanitize(htmlStr) {
    var t = document.createElement('template'); t.innerHTML = String(htmlStr || '');
    var out = document.createElement('div');
    (function walk(src, dst) {
      Array.prototype.forEach.call(src.childNodes, function (n) {
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        var tag = n.tagName.toLowerCase();
        if (DROP[tag]) return;
        var k = MAP[tag];
        if (!k) { walk(n, dst); return; }
        var el = document.createElement(k), st = n.style || {};
        if (k === 'span') {
          var c = tag === 'font' ? (n.getAttribute('color') || '') : (st.color || '');
          var bg = st.backgroundColor || '', fs = st.fontSize || '';
          if (c && CSSCOL.test(c)) el.style.color = c;
          if (bg && CSSCOL.test(bg) && bg !== 'transparent') { el.style.backgroundColor = bg; if (!el.style.color) el.style.color = '#111'; }
          var ff = (tag === 'font' && n.getAttribute('face')) || st.fontFamily || '';
          ff = String(ff).split(',')[0].replace(/["']/g, '').trim();
          if (ff && FK().known(ff) && ff !== 'Noto Sans Tamil') el.style.fontFamily = FK().stack(ff);
          if (/^\d{1,2}(\.\d+)?px$/.test(fs)) { var px = parseFloat(fs); el.style.fontSize = Math.max(10, Math.min(48, px)) + 'px'; }
          if (!el.getAttribute('style')) { walk(n, dst); return; }          /* empty span: keep only the text */
        }
        if (/^(div|p|li|ul|ol)$/.test(k) && /^(left|center|right|justify)$/.test(st.textAlign || '')) el.style.textAlign = st.textAlign;
        if (k === 'img') {
          var s = n.getAttribute('src') || ''; if (!IMG.test(s)) return;
          el.setAttribute('src', s); el.setAttribute('alt', '');
        }
        if (k !== 'br' && k !== 'hr' && k !== 'img') walk(n, el);
        dst.appendChild(el);
      });
    })(t.content, out);
    return out.innerHTML;
  }
  function htmlToText(safe) {
    var d = document.createElement('div'); d.innerHTML = safe;
    d.querySelectorAll('br,hr').forEach(function (e) { e.replaceWith('\n'); });
    d.querySelectorAll('div,p,li,blockquote').forEach(function (e) { e.appendChild(document.createTextNode('\n')); });
    d.querySelectorAll('li').forEach(function (e) { e.insertBefore(document.createTextNode('• '), e.firstChild); });
    return d.textContent.replace(/\n{3,}/g, '\n\n').trim();
  }

  function html(stored) { if (isHtml(stored)) { var h = sanitize(String(stored).slice(PFX.length)); FK().ensureHtml(h); return h; } return parse(stored, true); }
  function strip(stored) { return isHtml(stored) ? htmlToText(sanitize(String(stored).slice(PFX.length))) : parse(stored, false); }
  function fill(el, stored) { el.innerHTML = html(stored); if (isHtml(stored)) el.classList.add('rb-view'); return el; }

  /* editor DOM -> stored value ('' when there is nothing) */
  function toStored(ed) {
    var safe = sanitize(ed.innerHTML);
    var hasImg = /<img\b|<hr\b/.test(safe);
    if (!hasImg && !htmlToText(safe).replace(/\s/g, '')) return '';
    return PFX + safe;
  }

  /* ---------- toolbar ---------- */
  var ICON = {
    list: '<svg viewBox="0 0 24 24" width="22" height="22"><g fill="currentColor"><circle cx="4" cy="6" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="4" cy="18" r="1.8"/></g><path d="M9 6h12M9 12h12M9 18h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    clear: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 20h12M5.5 14.5l8-9 5 4.5-6.5 8.5H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    image: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 18l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    indent: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 5h18M11 10h10M11 15h10M3 20h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 9l4 3-4 3z" fill="currentColor"/></svg>',
    hl: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 15l8-9 5 4.5-6 8H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="3" y="20" width="18" height="2.5" fill="#fde047"/></svg>',
    al: {
      left: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6h18M3 11h11M3 16h18M3 21h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      center: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6h18M7 11h10M3 16h18M7 21h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      right: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6h18M10 11h11M3 16h18M10 21h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      justify: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6h18M3 11h18M3 16h18M3 21h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    }
  };

  function mk(cls, label, inner, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rb-b ' + cls; b.innerHTML = inner; b.setAttribute('aria-label', label); b.title = label;
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) { e.preventDefault(); fn(b); });
    return b;
  }
  function toast(m) { if (window.NPToast) NPToast(m, 2600); else alert(m); }

  function attach(ta, opts) {
    if (!ta || ta._rb) return ta && ta._rb;
    opts = opts || {};
    var rich = (opts.mode || 'rich') === 'rich';
    var max = parseInt(ta.getAttribute('maxlength'), 10) || 0;
    var wrapEl = document.createElement('div'); wrapEl.className = 'rb' + (rich ? '' : ' rb-marks');
    var bar = document.createElement('div'); bar.className = 'rb-bar';
    ta.parentNode.insertBefore(wrapEl, ta); wrapEl.appendChild(bar);
    function setVal(v) { VAL.set.call(ta, v); }
    function fire() { ta.dispatchEvent(new Event('input', { bubbles: true })); }

    if (!rich) {                                   /* ---- marks mode (Mobile TV video text): marks typed into a normal text box ---- */
      wrapEl.appendChild(ta);
      wrapEl.addEventListener('click', function (e) { if (!e.target.closest('button,select,input,textarea')) e.preventDefault(); });
      var mark = function (m) {
        var s0 = ta.selectionStart, e0 = ta.selectionEnd, v = VAL.get.call(ta); if (s0 === e0) return;
        setVal(v.slice(0, s0) + m + v.slice(s0, e0) + m + v.slice(e0)); ta.focus(); ta.setSelectionRange(s0, e0 + 2 * m.length); fire();
      };
      bar.appendChild(mk('rb-bold', 'Bold', '<b>B</b>', function () { mark('**'); }));
      bar.appendChild(mk('rb-it', 'Italic', '<i>I</i>', function () { mark('~~'); }));
      bar.appendChild(mk('rb-un', 'Underline', '<u>U</u>', function () { mark('__'); }));
      bar.appendChild(mk('rb-red', 'Red', '<span>A</span>', function () { mark('*'); }));
      if (ta.hasAttribute('data-rbfont')) {                       /* one font for the whole box (drawn on the video canvas) */
        var mf = document.createElement('select'); mf.className = 'rb-sz rb-ff'; mf.setAttribute('aria-label', 'Font');
        FK().LIST.forEach(function (f) { var o = document.createElement('option'); o.value = f.n; o.textContent = f.n.replace(/ Tamil$/, ''); mf.appendChild(o); });
        mf.addEventListener('change', function () { Promise.resolve(FK().load(mf.value)).then(function () { ta.dispatchEvent(new CustomEvent('rbfont', { bubbles: true, detail: mf.value })); }); });
        ta._rbSetFont = function (n) { mf.value = FK().known(n) ? n : 'Noto Sans Tamil'; };
        ta._rbSetFont('');
        bar.appendChild(mf);
      }
      bar.appendChild(mk('rb-cl', 'Clear', ICON.clear, function () {
        var s0 = ta.selectionStart, e0 = ta.selectionEnd, v = VAL.get.call(ta);
        var a0 = s0 === e0 ? 0 : s0, b0 = s0 === e0 ? v.length : e0;
        setVal(v.slice(0, a0) + v.slice(a0, b0).replace(/\*\*|~~|__|\*/g, '') + v.slice(b0)); fire();
      }));
      var api0 = { el: wrapEl }; ta._rb = api0; return api0;
    }

    /* ---- rich mode ---- */
    var plain = false, saved = null, alignI = 0, ALN = ['left', 'center', 'right', 'justify'];
    var ed = document.createElement('div'); ed.className = 'rb-ed'; ed.contentEditable = 'true';
    ed.setAttribute('role', 'textbox'); ed.setAttribute('aria-multiline', 'true');
    var ph = ta.getAttribute('placeholder'); if (ph) ed.setAttribute('data-ph', ph);
    ed.style.minHeight = ta.style.minHeight || '160px';
    wrapEl.appendChild(ed); wrapEl.appendChild(ta); ta.hidden = true; ta.classList.add('rb-ta');
    var pop = document.createElement('div'); pop.className = 'rb-pop'; pop.hidden = true; wrapEl.appendChild(pop);
    var file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true; wrapEl.appendChild(file);

    /* the box usually sits inside a <label>: a tap on the text must not be forwarded to the first toolbar button */
    wrapEl.addEventListener('click', function (e) { if (!e.target.closest('button,select,input')) e.preventDefault(); });
    function load(v) { ed.innerHTML = html(v); }
    function textLen() { return (ed.innerText || '').replace(/\n/g, '').length; }
    function sync() {
      if (max && textLen() > max) { document.execCommand('undo'); return; }
      var v = toStored(ed);
      if (v.length > MAXHTML) { document.execCommand('undo'); toast('Too large — use a smaller / fewer images'); return; }
      setVal(v); fire();
    }
    load(VAL.get.call(ta));

    document.addEventListener('selectionchange', function () {
      var s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode)) saved = s.getRangeAt(0).cloneRange();
    });
    function back() {                              /* put the cursor back into the box after a tap on the toolbar */
      ed.focus();
      if (saved) { var s = getSelection(); s.removeAllRanges(); s.addRange(saved); }
    }
    function cmd(c, v, css) {
      back();
      try { document.execCommand('styleWithCSS', false, !!css); } catch (e) {}
      document.execCommand(c, false, v == null ? null : v);
      try { document.execCommand('styleWithCSS', false, false); } catch (e) {}
      sync();
    }
    function closePop() { pop.hidden = true; pop.innerHTML = ''; }
    function openPop(anchor, build) {
      if (!pop.hidden) { closePop(); return; }
      pop.innerHTML = ''; build(pop); pop.hidden = false;
      var r = anchor.getBoundingClientRect(), w = wrapEl.getBoundingClientRect();
      pop.style.top = (r.bottom - w.top + 4) + 'px';
      pop.style.left = Math.max(4, Math.min(r.left - w.left, w.width - pop.offsetWidth - 4)) + 'px';
    }
    document.addEventListener('mousedown', function (e) { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.rb-b')) closePop(); });
    document.addEventListener('touchstart', function (e) { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.rb-b')) closePop(); }, { passive: true });

    ed.addEventListener('input', sync);
    ed.addEventListener('focus', function () { try { document.execCommand('defaultParagraphSeparator', false, 'div'); } catch (e) {} });
    ed.addEventListener('paste', function (e) {   /* paste as plain text only */
      e.preventDefault();
      document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
    });

    /* row 1 */
    bar.appendChild(mk('rb-bold', 'Bold', '<b>B</b>', function () { cmd('bold'); }));
    bar.appendChild(mk('rb-it', 'Italic', '<i>I</i>', function () { cmd('italic'); }));
    bar.appendChild(mk('rb-un', 'Underline', '<u>U</u>', function () { cmd('underline'); }));
    bar.appendChild(mk('rb-col', 'Text colour', '<span>A</span>', function (b) {
      openPop(b, function (p) {
        COLORS.forEach(function (c) {
          var d = document.createElement('button'); d.type = 'button'; d.className = 'rb-dot'; d.style.background = c; d.setAttribute('aria-label', c);
          d.addEventListener('mousedown', function (e) { e.preventDefault(); });
          d.addEventListener('click', function () { closePop(); cmd('foreColor', c); });
          p.appendChild(d);
        });
        var x = document.createElement('button'); x.type = 'button'; x.className = 'rb-dot rb-dot-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Default colour');
        x.addEventListener('mousedown', function (e) { e.preventDefault(); });
        x.addEventListener('click', function () { closePop(); back(); document.execCommand('removeFormat', false, null); sync(); });
        p.appendChild(x);
      });
    }));
    bar.appendChild(mk('rb-hl', 'Highlight', ICON.hl, function () {
      back();
      var on = false; try { on = /253,\s*224,\s*71/.test(document.queryCommandValue('backColor')); } catch (e) {}
      cmd('hiliteColor', on ? 'transparent' : '#fde047', true);
    }));
    var ff = document.createElement('select'); ff.className = 'rb-sz rb-ff'; ff.setAttribute('aria-label', 'Font');
    var f0 = document.createElement('option'); f0.value = ''; f0.textContent = 'Font'; ff.appendChild(f0);
    FK().LIST.forEach(function (f) { var o = document.createElement('option'); o.value = f.n; o.textContent = f.n.replace(/ Tamil$/, ''); ff.appendChild(o); });
    ff.addEventListener('change', function () {
      var nm = ff.value; ff.value = ''; if (!nm) return;
      Promise.resolve(FK().load(nm)).then(function () {
        back(); document.execCommand('fontName', false, nm);
        ed.querySelectorAll('font[face]').forEach(function (f) { var v = f.getAttribute('face'); f.removeAttribute('face'); f.style.fontFamily = FK().stack(v); });
        sync();
      });
    });
    bar.appendChild(ff);
    var sz = document.createElement('select'); sz.className = 'rb-sz'; sz.setAttribute('aria-label', 'Font size');
    var o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Size'; sz.appendChild(o0);
    SIZES.forEach(function (n) { var o = document.createElement('option'); o.value = n; o.textContent = n; sz.appendChild(o); });
    sz.addEventListener('change', function () {
      var px = +sz.value; sz.value = ''; if (!px) return;
      back(); document.execCommand('fontSize', false, '7');
      ed.querySelectorAll('font[size="7"]').forEach(function (f) { f.removeAttribute('size'); f.style.fontSize = px + 'px'; });
      sync();
    });
    var br = document.createElement('span'); br.className = 'rb-br'; bar.appendChild(br);
    bar.appendChild(sz);

    /* row 2 */
    bar.appendChild(mk('rb-al', 'Align', ICON.al.left, function (b) {
      alignI = (alignI + 1) % 4; var a = ALN[alignI];
      b.innerHTML = ICON.al[a]; cmd('justify' + a.charAt(0).toUpperCase() + a.slice(1));
    }));
    bar.appendChild(mk('rb-ul', 'List', ICON.list, function () { cmd('insertUnorderedList'); }));
    bar.appendChild(mk('rb-in', 'Indent', ICON.indent, function () { cmd('indent'); }));
    function pickImage() { back(); file.value = ''; file.click(); }
    bar.appendChild(mk('rb-img', 'Image', ICON.image, pickImage));
    var br2 = document.createElement('span'); br2.className = 'rb-br'; bar.appendChild(br2);
    bar.appendChild(mk('rb-cl', 'Clear formatting', ICON.clear, function () { cmd('removeFormat'); }));

    /* row 3 */
    var ins = document.createElement('button'); ins.type = 'button'; ins.className = 'rb-pt rb-ins'; ins.innerHTML = 'Insert <i>&#9662;</i>';
    ins.addEventListener('mousedown', function (e) { e.preventDefault(); });
    ins.addEventListener('click', function () {
      openPop(ins, function (p) {
        [['🖼  Image', pickImage], ['―  Line', function () { cmd('insertHorizontalRule'); }],
         ['📅  Today', function () { cmd('insertText', new Date().toLocaleDateString('en-GB')); }]].forEach(function (it) {
          var d = document.createElement('button'); d.type = 'button'; d.className = 'rb-mi'; d.textContent = it[0];
          d.addEventListener('mousedown', function (e) { e.preventDefault(); });
          d.addEventListener('click', function () { closePop(); it[1](); });
          p.appendChild(d);
        });
      });
    });
    bar.appendChild(ins);

    file.addEventListener('change', function () {
      var f = file.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) { toast('Choose an image'); return; }
      var im = new Image(), u = URL.createObjectURL(f);
      im.onload = function () {
        var W = 720, sc = Math.min(1, W / Math.max(im.width, 1)), c = document.createElement('canvas');
        c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        var d = c.toDataURL('image/jpeg', 0.74);
        if (d.length > 250000) d = c.toDataURL('image/jpeg', 0.55);
        if (toStored(ed).length + d.length > MAXHTML) { toast('Too large — use a smaller / fewer images'); return; }
        back(); document.execCommand('insertImage', false, d); sync();
      };
      im.onerror = function () { URL.revokeObjectURL(u); toast('Could not read that image'); };
      im.src = u;
    });

    var pt = document.createElement('button'); pt.type = 'button'; pt.className = 'rb-pt'; pt.textContent = 'Plain text';
    pt.addEventListener('click', function () {
      closePop();
      if (!plain) {
        var cur = toStored(ed);
        if (cur && /<(b|i|u|span|img|hr|ul|ol|blockquote|div[^>]*style)\b/.test(cur) && !confirm('Plain text removes the formatting and images. Continue?')) return;
        plain = true; setVal(cur ? htmlToText(sanitize(cur.slice(PFX.length))) : ''); ed.hidden = true; ta.hidden = false; ta.classList.add('rb-plain'); pt.textContent = 'Rich text'; bar.classList.add('rb-barplain'); ta.focus(); fire();
      } else {
        plain = false; load(VAL.get.call(ta)); ta.hidden = true; ta.classList.remove('rb-plain'); ed.hidden = false; pt.textContent = 'Plain text'; bar.classList.remove('rb-barplain'); ed.focus(); sync();
      }
    });
    bar.appendChild(pt);

    /* programmatic ta.value = '...' (editing a saved post) refreshes the box */
    Object.defineProperty(ta, 'value', {
      configurable: true,
      get: function () { return VAL.get.call(ta); },
      set: function (v) { VAL.set.call(ta, v); if (!plain) load(v); }
    });
    var api = { el: wrapEl, editor: ed }; ta._rb = api; return api;
  }

  function scan(root, map) {
    Object.keys(map).forEach(function (sel) {
      (root || document).querySelectorAll(sel).forEach(function (t) { if (t.tagName === 'TEXTAREA') attach(t, { mode: map[sel] }); });
    });
  }

  window.RichBox = { attach: attach, scan: scan, html: html, fill: fill, strip: strip, isHtml: isHtml, sanitize: sanitize };
})();
