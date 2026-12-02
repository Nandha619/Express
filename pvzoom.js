/* Preview finger zoom — Mobile TV, News Card and Books owner studios.
   Two fingers on the preview = zoom in/out and move it (this only changes what you SEE while editing;
   the saved design and the exported picture / video are never changed).
   One finger works exactly as before (move the photo / footage / logo).
   The small "⤢ 250%" chip at the top-left of the preview appears while zoomed — tap it to go back to 100%. */
(function () {
  'use strict';
  var MAX = 5;

  function attach(wrap, el) {
    if (!wrap || !el || wrap._pvz) return;
    wrap._pvz = 1;
    var s = 1, tx = 0, ty = 0, P = {}, g = null, locked = false, synth = false;

    var chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'pvz-chip'; chip.textContent = '⤢ 100%';
    chip.setAttribute('aria-label', 'Reset preview zoom');
    wrap.appendChild(chip);

    function apply() {
      el.style.transformOrigin = '50% 50%';
      el.style.transform = s <= 1.001 ? '' : 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
      chip.classList.toggle('on', s > 1.02);
      chip.textContent = '⤢ ' + Math.round(s * 100) + '%';
    }
    function reset() { s = 1; tx = 0; ty = 0; apply(); }
    chip.addEventListener('click', reset);

    function ids() { return Object.keys(P); }
    function mid() {
      var k = ids(), a = P[k[0]], b = P[k[1]];
      return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
    }
    function begin() {
      var r = el.getBoundingClientRect(), m = mid(), rx = r.left + r.width / 2, ry = r.top + r.height / 2;
      g = { d0: m.d, s0: s, cx: rx - tx, cy: ry - ty, vx: (m.x - rx) / s, vy: (m.y - ry) / s };
    }
    function update() {
      if (!g || ids().length !== 2) return;
      var m = mid(), ns = Math.max(1, Math.min(MAX, g.s0 * m.d / g.d0));
      var lx = (ns - 1) * el.offsetWidth / 2, ly = (ns - 1) * el.offsetHeight / 2;
      s = ns;
      tx = Math.max(-lx, Math.min(lx, m.x - g.cx - ns * g.vx));
      ty = Math.max(-ly, Math.min(ly, m.y - g.cy - ns * g.vy));
      apply();
    }
    /* the editor under the preview must not also treat the first finger as a drag: tell it that finger was cancelled */
    function cancelContent(id) {
      synth = true;
      try { el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id, pointerType: 'touch', bubbles: true })); } catch (x) {}
      synth = false;
    }

    wrap.addEventListener('pointerdown', function (e) {
      if (synth || e.target === chip || e.pointerType === 'mouse') return;
      P[e.pointerId] = [e.clientX, e.clientY];
      var k = ids();
      if (k.length === 2 && !locked) {
        locked = true;
        e.stopImmediatePropagation(); e.preventDefault();
        cancelContent(+k[0]);
        begin();
      } else if (locked) { e.stopImmediatePropagation(); }
    }, true);

    wrap.addEventListener('pointermove', function (e) {
      if (synth || !(e.pointerId in P)) return;
      P[e.pointerId] = [e.clientX, e.clientY];
      if (!locked) return;
      e.stopImmediatePropagation(); e.preventDefault();
      update();
    }, true);

    function end(e) {
      if (synth || !(e.pointerId in P)) return;
      delete P[e.pointerId];
      var n = ids().length;
      if (!locked) return;
      e.stopImmediatePropagation();
      if (n < 2) g = null;
      if (n === 0) locked = false;
    }
    wrap.addEventListener('pointerup', end, true);
    wrap.addEventListener('pointercancel', end, true);

    /* the preview box changes size when the settings open / close: go back to 100% so nothing is left off-screen */
    if (window.ResizeObserver) {
      var lw = 0, lh = 0;
      new ResizeObserver(function () {
        var w = wrap.clientWidth, h = wrap.clientHeight;
        if ((lw && Math.abs(w - lw) > 2) || (lh && Math.abs(h - lh) > 2)) reset();
        lw = w; lh = h;
      }).observe(wrap);
    }
  }

  window.PvZoom = { attach: attach };
})();
