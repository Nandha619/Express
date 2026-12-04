/* Shared confirm dialog (Phase 3). NPConfirm(message, opts) -> Promise<boolean>.
   Replaces native confirm() so every delete/remove prompt looks and behaves the same. */
(function () {
  function NPConfirm(msg, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var old = document.getElementById('npConfirm'); if (old) old.remove();
      var wrap = document.createElement('div');
      wrap.id = 'npConfirm';
      wrap.setAttribute('role', 'alertdialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(30,16,51,.45);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
      var card = document.createElement('div');
      card.style.cssText = 'background:#fff;color:#1e1033;border-radius:14px;max-width:360px;width:100%;padding:18px;box-shadow:0 12px 40px rgba(0,0,0,.25);font:400 14px/1.45 system-ui,sans-serif;box-sizing:border-box';
      var text = document.createElement('p');
      text.style.cssText = 'margin:0 0 16px';
      text.textContent = msg;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap';
      function btn(label, primary) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.style.cssText = 'min-height:44px;padding:0 16px;border-radius:10px;font:700 14px system-ui,sans-serif;cursor:pointer;border:1px solid ' + (primary ? '#B91C1C' : '#DDD6FE') + ';background:' + (primary ? '#B91C1C' : '#fff') + ';color:' + (primary ? '#fff' : '#5B21B6');
        return b;
      }
      var no = btn(opts.cancelText || 'Cancel', false);
      var yes = btn(opts.okText || 'Delete', true);
      function done(v) { document.removeEventListener('keydown', onKey, true); wrap.remove(); resolve(v); }
      function onKey(e) { if (e.key === 'Escape') done(false); }
      no.onclick = function () { done(false); };
      yes.onclick = function () { done(true); };
      wrap.addEventListener('click', function (e) { if (e.target === wrap) done(false); });
      document.addEventListener('keydown', onKey, true);
      row.appendChild(no); row.appendChild(yes);
      card.appendChild(text); card.appendChild(row); wrap.appendChild(card);
      document.body.appendChild(wrap);
      yes.focus();
    });
  }
  window.NPConfirm = NPConfirm;
})();
