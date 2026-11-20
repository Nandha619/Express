/* Express Media admin — one tool strip for every editor.
   ToolStrip.build(box, [[icon, label, [elements…]], …], key)
   Puts a row of tool buttons above the first element; only the chosen tool's elements are visible.
   Elements that are not listed stay where they are (always visible). */
(function () {
  'use strict';
  window.ToolStrip = {
    build: function (box, tabs, key) {
      if (!box || box.querySelector(':scope > .vs-tools')) return null;
      tabs = tabs.map(function (t) { return [t[0], t[1], (t[2] || []).filter(Boolean)]; }).filter(function (t) { return t[2].length; });
      if (tabs.length < 2) return null;
      var nav = document.createElement('nav'); nav.className = 'vs-tools ts-n' + tabs.length; nav.setAttribute('role', 'tablist');
      nav.style.gridTemplateColumns = 'repeat(' + tabs.length + ',minmax(0,1fr))';
      var cur = 0; try { cur = Math.min(+sessionStorage.getItem(key) || 0, tabs.length - 1); } catch (e) {}
      var btns = tabs.map(function (t, i) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
        b.innerHTML = '<i aria-hidden="true">' + t[0] + '</i><span>' + t[1] + '</span>'; b.onclick = function () { show(i); }; nav.appendChild(b); return b;
      });
      tabs.forEach(function (t) { if (t[1] === 'Fine-tune') t[2].forEach(function (el) { el.classList.add('ts-fine'); }); });
      var first = tabs[0][2][0]; first.parentNode.insertBefore(nav, first);
      function show(n) {
        cur = n; try { sessionStorage.setItem(key, n); } catch (e) {}
        tabs.forEach(function (t, i) {
          var on = i === n; btns[i].setAttribute('aria-selected', on ? 'true' : 'false'); btns[i].tabIndex = on ? 0 : -1;
          t[2].forEach(function (el) { el.classList.toggle('ts-off', !on); if (on && el.tagName === 'DETAILS' && el.classList.contains('st-sec') && t[2].length === 1) el.open = true; });
        });
      }
      nav.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); var n = (cur + d + tabs.length) % tabs.length; show(n); btns[n].focus(); });
      show(cur);
      return { show: show };
    }
  };
})();
