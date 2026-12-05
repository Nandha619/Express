/* Shared drag & drop for upload areas (Phase 4).
   UploadBox.dropTo(el, input) — dropping a file on `el` feeds it to the existing
   <input type=file> (same checks and handlers as clicking Upload). */
(function () {
  if (!document.getElementById('ubStyle')) {
    var st = document.createElement('style'); st.id = 'ubStyle';
    st.textContent = '.ub-over{outline:2px dashed #8B5CF6!important;outline-offset:4px;background:#EDE9FE!important}';
    document.head.appendChild(st);
  }
  function feed(input, file) {
    var dt = new DataTransfer(); dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function dropTo(el, input, kind) {
    if (!el || !input) return;
    function over(e) { if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return; e.preventDefault(); el.classList.add('ub-over'); }
    function out() { el.classList.remove('ub-over'); }
    el.addEventListener('dragover', over);
    el.addEventListener('dragleave', out);
    el.addEventListener('drop', function (e) {
      out();
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      e.preventDefault();
      var bad = window.NPFile ? NPFile.check(f, kind || 'image') : '';
      if (bad) { if (window.NPToast) NPToast('⚠ ' + bad, 3000); return; }
      feed(input, f);
    });
  }
  /* preview(input, opts): shows the picked file (thumbnail, name, size) under the input,
     with Replace (re-opens picker) and Remove (clears input, calls opts.onRemove). */
  function fmt(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  function preview(input, opts) {
    opts = opts || {};
    var box = document.createElement('div');
    box.className = 'ub-prev';
    box.style.cssText = 'display:none;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;min-width:0';
    var thumb = document.createElement('span');
    thumb.style.cssText = 'width:44px;height:44px;border-radius:10px;background:#EDE9FE;display:grid;place-items:center;overflow:hidden;flex:0 0 auto;font-size:20px';
    var meta = document.createElement('span');
    meta.style.cssText = 'flex:1 1 140px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;color:#1e1033';
    var rep = document.createElement('button'); rep.type = 'button'; rep.textContent = '↻ Replace';
    var rem = document.createElement('button'); rem.type = 'button'; rem.textContent = '✕ Remove'; rem.className = 'warn';
    box.appendChild(thumb); box.appendChild(meta); box.appendChild(rep); box.appendChild(rem);
    input.parentNode.insertBefore(box, input.nextSibling);
    var url = null;
    function clearUrl() { if (url) { URL.revokeObjectURL(url); url = null; } }
    function show(f) {
      clearUrl(); thumb.innerHTML = '';
      if (/^image\//.test(f.type)) { url = URL.createObjectURL(f); var im = document.createElement('img'); im.src = url; im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:cover'; thumb.appendChild(im); }
      else thumb.textContent = /^video\//.test(f.type) ? '🎬' : /^audio\//.test(f.type) ? '🎵' : '📄';
      meta.textContent = f.name + ' · ' + fmt(f.size);
      box.style.display = 'flex';
    }
    function hide() { clearUrl(); box.style.display = 'none'; meta.textContent = ''; }
    input.addEventListener('change', function () { var f = input.files && input.files[0]; if (f) show(f); else hide(); });
    rep.onclick = function () { input.click(); };
    rem.onclick = function () { input.value = ''; hide(); if (opts.onRemove) opts.onRemove(); };
    return { hide: hide };
  }
  window.UploadBox = { dropTo: dropTo, feed: feed, preview: preview };
})();
