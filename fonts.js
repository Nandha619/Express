/* Shared font list + loader (Google Fonts). Used by rich text boxes, Mobile TV canvas and public pages.
   FontKit.LIST  [{n:'Noto Sans Tamil', t:true}]  t = has Tamil letters
   FontKit.stack(name) -> CSS font-family list     FontKit.load(name) -> Promise (link + document.fonts.load)
   FontKit.known(name) -> true if on the list      FontKit.ensureHtml(html) -> loads fonts used inside saved rich HTML */
(function () {
  var LIST = [
    { n: 'Noto Sans Tamil', t: 1 }, { n: 'Noto Serif Tamil', t: 1 }, { n: 'Mukta Malar', t: 1 }, { n: 'Hind Madurai', t: 1 },
    { n: 'Catamaran', t: 1 }, { n: 'Anek Tamil', t: 1 }, { n: 'Roboto' }, { n: 'Montserrat' }, { n: 'Poppins' }, { n: 'Oswald' }, { n: 'Open Sans' }
  ];
  var BASE = '"Noto Sans Tamil","Latha","Nirmala UI","Tamil Sangam MN",sans-serif';
  var seen = {}, done = {};
  function known(n) { for (var i = 0; i < LIST.length; i++) if (LIST[i].n === n) return true; return false; }
  function stack(n) {
    if (!n || !known(n) || n === 'Noto Sans Tamil') return BASE;
    return '"' + n + '","Noto Sans Tamil","Latha","Nirmala UI",sans-serif';
  }
  function link(n) {
    if (seen[n] || !document.head) return;
    seen[n] = 1;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + n.replace(/ /g, '+') + ':wght@400;700;900&display=swap';
    document.head.appendChild(l);
  }
  function load(n) {
    if (!known(n)) return Promise.resolve();
    if (done[n]) return done[n];
    link(n);
    var t = function (w) { return document.fonts && document.fonts.load ? document.fonts.load(w + ' 40px "' + n + '"', 'தமிழ் Aa').catch(function () {}) : Promise.resolve(); };
    return (done[n] = Promise.all([t(400), t(700), t(900)]));
  }
  function ensureHtml(h) {
    if (!h || h.indexOf('font-family') < 0) return;
    LIST.forEach(function (f) { if (h.indexOf(f.n) >= 0) load(f.n); });
  }
  window.FontKit = { LIST: LIST, BASE: BASE, known: known, stack: stack, load: load, ensureHtml: ensureHtml };
})();
