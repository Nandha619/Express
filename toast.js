/* One toast for the owner Settings page: shows text in #toast, then hides it.
   Use NPToast(message) or NPToast(message, ms). Default 2.4 s. */
(function () {
  var timer = null;
  window.NPToast = function (m, ms) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = m; t.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('on'); }, ms || 2400);
  };
})();
