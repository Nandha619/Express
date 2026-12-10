/* Express Media — RichBox (richbox.js)
   A text box with a small toolbar (Bold · Italic · Underline · Red · List · Clear · Plain text).
   The text is still stored as PLAIN TEXT, so every existing save / share / canvas code keeps working:
     **bold**   ~~italic~~   __underline__   *red*   "• " list lines
   RichBox.attach(textarea, {mode:'rich'})  -> WYSIWYG box (articles, posts, shopping)
   RichBox.attach(textarea, {mode:'marks'}) -> toolbar over the normal text box (news card / ticker: only Red + Clear)
   RichBox.html(text)  -> safe HTML for showing stored text (everything is escaped first)
   RichBox.fill(el, text) / RichBox.strip(text) */
(function () {
  'use strict';
  var RED = '#dc2626';
  var VAL = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* one small parser for both: marks are matched like brackets, so **bold with *red* inside** works;
     a mark that is never closed (or crosses a new line) stays as the plain character the writer typed */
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
  function html(text) { return parse(text, true); }
  function strip(text) { return parse(text, false); }
  function fill(el, text) { el.innerHTML = html(text); return el; }

  /* DOM -> marked plain text */
  function toText(root) {
    function wrap(m, s) { return s.trim() ? m + s + m : s; }
    function walk(n) {
      if (n.nodeType === 3) return n.nodeValue.replace(/ /g, ' ');
      if (n.nodeType !== 1) return '';
      var tag = n.tagName, inner = '', i;
      if (tag === 'BR') return '\n';
      for (i = 0; i < n.childNodes.length; i++) inner += walk(n.childNodes[i]);
      var st = n.style || {};
      if (tag === 'B' || tag === 'STRONG' || st.fontWeight === 'bold' || +st.fontWeight >= 600) inner = wrap('**', inner);
      if (tag === 'I' || tag === 'EM' || st.fontStyle === 'italic') inner = wrap('~~', inner);
      if (tag === 'U' || /underline/.test(st.textDecoration || st.textDecorationLine || '')) inner = wrap('__', inner);
      if (tag === 'FONT' && n.getAttribute('color') || (st.color && tag === 'SPAN')) inner = wrap('*', inner);
      if (tag === 'LI') return '• ' + inner + '\n';
      if (tag === 'DIV' || tag === 'P' || tag === 'UL' || tag === 'OL') return (inner.slice(-1) === '\n' ? inner : inner + '\n');
      return inner;
    }
    var out = '', k;
    for (k = 0; k < root.childNodes.length; k++) out += walk(root.childNodes[k]);
    return out.replace(/\n$/, '');
  }

  var ICON = {
    list: '<svg viewBox="0 0 24 24" width="22" height="22"><g fill="currentColor"><circle cx="4" cy="6" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="4" cy="18" r="1.8"/></g><path d="M9 6h12M9 12h12M9 18h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    clear: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 20h12M5.5 14.5l8-9 5 4.5-6.5 8.5H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
  };

  function btn(cls, label, inner, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rb-b ' + cls; b.innerHTML = inner; b.setAttribute('aria-label', label); b.title = label;
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });      /* keep the selection */
    b.addEventListener('touchstart', function (e) { e.preventDefault(); b.click(); }, { passive: false });
    b.addEventListener('click', function (e) { e.preventDefault(); fn(); });
    return b;
  }

  function attach(ta, opts) {
    if (!ta || ta._rb) return ta && ta._rb;
    opts = opts || {};
    var rich = (opts.mode || 'rich') === 'rich';
    var max = parseInt(ta.getAttribute('maxlength'), 10) || 0;
    var wrapEl = document.createElement('div'); wrapEl.className = 'rb' + (rich ? '' : ' rb-marks');
    var bar = document.createElement('div'); bar.className = 'rb-bar';
    var ed = null, plain = !rich, lastGood = '';
    ta.parentNode.insertBefore(wrapEl, ta); wrapEl.appendChild(bar);

    function setVal(v) { VAL.set.call(ta, v); }
    function fire() { ta.dispatchEvent(new Event('input', { bubbles: true })); }

    if (rich) {
      ed = document.createElement('div'); ed.className = 'rb-ed'; ed.contentEditable = 'true';
      ed.setAttribute('role', 'textbox'); ed.setAttribute('aria-multiline', 'true');
      var ph = ta.getAttribute('placeholder'); if (ph) ed.setAttribute('data-ph', ph);
      ed.style.minHeight = (ta.style.minHeight || '140px');
      wrapEl.appendChild(ed); wrapEl.appendChild(ta); ta.hidden = true; ta.classList.add('rb-ta');
      ed.innerHTML = html(VAL.get.call(ta)); lastGood = toText(ed);
      var sync = function () {
        var t = toText(ed);
        if (max && t.length > max) { document.execCommand('undo'); return; }
        lastGood = t; setVal(t); fire();
      };
      ed.addEventListener('input', sync);
      ed.addEventListener('focus', function () { try { document.execCommand('defaultParagraphSeparator', false, 'br'); document.execCommand('styleWithCSS', false, false); } catch (e) {} });
      ed.addEventListener('paste', function (e) {          /* paste as plain text only */
        e.preventDefault();
        var t = (e.clipboardData || window.clipboardData).getData('text/plain');
        document.execCommand('insertText', false, t);
      });
      var cmd = function (c, v) { ed.focus(); document.execCommand(c, false, v || null); sync(); };
      bar.appendChild(btn('rb-bold', 'Bold', '<b>B</b>', function () { cmd('bold'); }));
      bar.appendChild(btn('rb-it', 'Italic', '<i>I</i>', function () { cmd('italic'); }));
      bar.appendChild(btn('rb-un', 'Underline', '<u>U</u>', function () { cmd('underline'); }));
      bar.appendChild(btn('rb-red', 'Red', '<span>A</span>', function () {
        ed.focus();
        var on = false; try { on = /220,\s*38,\s*38|dc2626/i.test(document.queryCommandValue('foreColor')); } catch (e) {}
        if (on) document.execCommand('removeFormat'); else document.execCommand('foreColor', false, RED);
        sync();
      }));
      bar.appendChild(btn('rb-ul', 'List', ICON.list, function () { cmd('insertUnorderedList'); }));
      bar.appendChild(btn('rb-cl', 'Clear', ICON.clear, function () { cmd('removeFormat'); }));
    } else {
      wrapEl.appendChild(ta);
      var mark = function (open, close) {
        var s = ta.selectionStart, e = ta.selectionEnd, v = VAL.get.call(ta);
        if (s === e) return;
        setVal(v.slice(0, s) + open + v.slice(s, e) + close + v.slice(e));
        ta.focus(); ta.setSelectionRange(s, e + open.length + close.length); fire();
      };
      bar.appendChild(btn('rb-red', 'Red', '<span>A</span>', function () { mark('*', '*'); }));
      bar.appendChild(btn('rb-cl', 'Clear', ICON.clear, function () {
        var s = ta.selectionStart, e = ta.selectionEnd, v = VAL.get.call(ta);
        var a = s === e ? 0 : s, b = s === e ? v.length : e;
        var mid = v.slice(a, b).replace(/\*([^*\n]+?)\*/g, '$1');
        setVal(v.slice(0, a) + mid + v.slice(b)); fire();
      }));
    }

    if (rich) {
      var pt = document.createElement('button'); pt.type = 'button'; pt.className = 'rb-pt'; pt.textContent = 'Plain text';
      pt.addEventListener('click', function () {
        plain = !plain;
        if (plain) { setVal(toText(ed)); ed.hidden = true; ta.hidden = false; ta.classList.add('rb-plain'); pt.textContent = 'Rich text'; ta.focus(); }
        else { ed.innerHTML = html(VAL.get.call(ta)); ta.hidden = true; ta.classList.remove('rb-plain'); ed.hidden = false; pt.textContent = 'Plain text'; ed.focus(); }
      });
      ta.addEventListener('input', function () { if (plain && !ta.hidden) { /* typing in the raw box: nothing else to do */ } });
      bar.appendChild(pt);
      /* programmatic ta.value = '...' (editing a saved post) refreshes the box */
      Object.defineProperty(ta, 'value', {
        configurable: true,
        get: function () { return VAL.get.call(ta); },
        set: function (v) { VAL.set.call(ta, v); if (ed && !plain) ed.innerHTML = html(v); }
      });
    }
    var api = { el: wrapEl, editor: ed };
    ta._rb = api;
    return api;
  }

  function scan(root, map) {
    Object.keys(map).forEach(function (sel) {
      (root || document).querySelectorAll(sel).forEach(function (t) { if (t.tagName === 'TEXTAREA') attach(t, { mode: map[sel] }); });
    });
  }

  window.RichBox = { attach: attach, scan: scan, html: html, fill: fill, strip: strip, toText: toText };
})();
