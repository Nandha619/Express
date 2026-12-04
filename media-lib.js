/* Shared media library: upload a file once, then reuse it in any section (logo, cards, books, articles...).
   Index  : kv key 'media_lib' (public read, owner write) — a list of { id, name, type, size, url, path, at }.
   Files  : Supabase bucket 'public-files' under library/.
   A slot that uses a library file keeps only the url (path ''), so replacing that slot never deletes the library file. */
(function () {
  var KEY = 'media_lib';
  function C() { return window.CLOUD; }
  function ready() { return !!(C() && C().enabled); }
  function owner() { return ready() && C().isAdmin(); }
  function safe(n) { return String(n || 'file').replace(/[^\w.\-]+/g, '_').slice(-60); }
  function accept(kind) {
    return { image: 'image/*', pdf: 'application/pdf,.pdf', video: 'video/*', audio: 'audio/*' }[kind] || '*/*';
  }
  function list() {
    if (!ready()) return Promise.resolve([]);
    return C().kvGet(KEY).then(function (r) { return Array.isArray(r && r.value) ? r.value : []; }).catch(function () { return []; });
  }
  function add(file, kind) {
    var bad = window.NPFile ? NPFile.check(file, kind || '') : '';
    if (bad) return Promise.reject(new Error(bad));
    if (!owner()) return Promise.reject(new Error('Sign in as owner first'));
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var path = 'library/' + id + '-' + safe(file.name);
    return C().upload(path, file, file.type).then(function (url) {
      var item = { id: id, name: file.name || '', type: file.type || '', size: file.size, url: url, path: path, at: Date.now() };
      return list().then(function (arr) { return C().kvSet(KEY, [item].concat(arr)).then(function () { return item; }); });
    });
  }
  /* Removes the entry from the library. The file stays in storage, so anything already using it keeps working. */
  function remove(id) {
    if (!owner()) return Promise.reject(new Error('Sign in as owner first'));
    return list().then(function (arr) { return C().kvSet(KEY, arr.filter(function (x) { return x.id !== id; })); });
  }
  /* Point a slot (e.g. 'logo', 'epaper') at a library file. path '' so replacing the slot later does not delete it. */
  function useIn(slot, item) {
    if (!owner()) return Promise.reject(new Error('Sign in as owner first'));
    return C().kvSet(slot, { url: item.url, path: '', name: item.name, size: item.size, type: item.type });
  }
  /* Opens a picker. kind = 'image' | 'pdf' | 'video' | 'audio' | '' (all). cb(item) is called with the chosen file. */
  function pick(kind, cb) {
    var wrap = document.createElement('div');
    wrap.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:rgba(10,8,20,.55);display:flex;align-items:center;justify-content:center;padding:14px');
    var box = document.createElement('div');
    box.setAttribute('style', 'background:#fff;color:#111;border-radius:16px;max-width:520px;width:100%;max-height:86dvh;overflow:auto;padding:14px;font:14px system-ui,sans-serif');
    var head = document.createElement('div');
    head.setAttribute('style', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px');
    head.innerHTML = '<b>Media library</b>';
    var closeB = document.createElement('button'); closeB.type = 'button'; closeB.textContent = 'Close'; closeB.className = 'btn small';
    head.appendChild(closeB);
    var grid = document.createElement('div');
    grid.setAttribute('style', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px');
    var msg = document.createElement('p'); msg.setAttribute('style', 'color:#b3261e;margin:8px 0 0');
    var foot = document.createElement('div'); foot.setAttribute('style', 'margin-top:12px;display:flex;justify-content:flex-end');
    var upBtn = document.createElement('button'); upBtn.type = 'button'; upBtn.textContent = '⬆ Upload new'; upBtn.className = 'btn primary small';
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept(kind); inp.hidden = true;
    foot.appendChild(upBtn); foot.appendChild(inp);
    box.appendChild(head); box.appendChild(grid); box.appendChild(foot); box.appendChild(msg);
    wrap.appendChild(box); document.body.appendChild(wrap);
    function close() { wrap.remove(); }
    closeB.onclick = close;
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    function show(arr) {
      grid.textContent = '';
      var items = arr.filter(function (x) { return !kind || (x.type || '').indexOf(kind === 'pdf' ? 'application/pdf' : kind + '/') === 0; });
      if (!items.length) { var none = document.createElement('p'); none.textContent = 'Nothing here yet. Upload a file.'; grid.appendChild(none); return; }
      items.forEach(function (it) {
        var b = document.createElement('button'); b.type = 'button';
        b.setAttribute('style', 'border:1px solid #ddd;border-radius:10px;background:#fff;padding:6px;cursor:pointer;text-align:center;font:inherit;color:inherit');
        if ((it.type || '').indexOf('image/') === 0) { var im = document.createElement('img'); im.src = it.url; im.alt = ''; im.setAttribute('style', 'width:100%;height:90px;object-fit:cover;border-radius:6px'); b.appendChild(im); }
        var t = document.createElement('div'); t.textContent = it.name || 'file'; t.setAttribute('style', 'font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap');
        b.appendChild(t);
        b.onclick = function () { close(); if (cb) cb(it); };
        grid.appendChild(b);
      });
    }
    grid.textContent = 'Loading…';
    list().then(show);
    upBtn.onclick = function () { inp.click(); };
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
      msg.textContent = 'Uploading…';
      add(f, kind).then(function (item) { close(); if (cb) cb(item); })
        .catch(function (x) { msg.textContent = x.message || 'Upload failed'; });
    };
  }
  /* Turns a library item into a File (fetched from its public url). */
  function toFile(item) {
    return fetch(item.url).then(function (r) { if (!r.ok) throw new Error('Could not open library file'); return r.blob(); })
      .then(function (b) { return new File([b], item.name || 'file', { type: item.type || b.type || '' }); });
  }
  /* Feeds a library file into an existing file input, then fires its change event.
     The page's own handler runs unchanged, so validation and saving stay exactly as they were. */
  function feed(input, kind) {
    pick(kind || input.getAttribute('data-lib') || '', function (item) {
      toFile(item).then(function (f) {
        var dt = new DataTransfer(); dt.items.add(f);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }).catch(function (x) { alert(x.message || 'Could not use this library file'); });
    });
  }
  /* Adds a 📚 Library button before every <input type=file data-lib="…">. Works for inputs added later too. */
  function decorate(root) {
    var ins = (root || document).querySelectorAll('input[type=file][data-lib]');
    for (var i = 0; i < ins.length; i++) {
      var inp = ins[i];
      if (inp.getAttribute('data-lib-ready')) continue;
      inp.setAttribute('data-lib-ready', '1');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = '📚 Library';
      b.setAttribute('data-lib-btn', '1');
      (function (x) { b.onclick = function () { feed(x); }; })(inp);
      inp.parentNode.insertBefore(b, inp);
    }
  }
  if (typeof MutationObserver !== 'undefined') {
    var start = function () { decorate(document); new MutationObserver(function () { decorate(document); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  window.MediaLib = { list: list, add: add, remove: remove, useIn: useIn, pick: pick, toFile: toFile, feed: feed, decorate: decorate };
})();
