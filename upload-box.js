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
  window.UploadBox = { dropTo: dropTo, feed: feed };
})();
