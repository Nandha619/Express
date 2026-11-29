/* Express Media 24x7 — Show / Hide per element (shared by Articles, Shopping, Events).
   Admin ticks what the public may see; the choice is stored inside the same record as `hide: [...]`
   (no new table, no new data copy). Public renderers call Vis.shown(a, key) before drawing a part. */
(function () {
  'use strict';
  var BY_KIND = {
    article: [['photo', '📷 புகைப்படம்'], ['name', '👤 பெயர்'], ['role', '🏷 பதவி'], ['body', '📄 முழு உரை']],
    shopping: [['photo', '📷 படம்'], ['name', '👤 விற்பனையாளர் பெயர்'], ['phone', '📞 தொலைபேசி'], ['body', '📄 விவரம்']],
    events: [['photo', '📷 போஸ்டர்']]
  };
  function hiddenList(a) { return a && Array.isArray(a.hide) ? a.hide : []; }
  window.Vis = {
    keysFor: function (kind) { return BY_KIND[kind] || []; },
    hidden: function (a, key) { return hiddenList(a).indexOf(key) >= 0; },
    shown: function (a, key) { return !window.Vis.hidden(a, key); }
  };
})();
