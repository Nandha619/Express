/* One place to check a picked file before it is uploaded.
   NPFile.check(file, 'image' | 'pdf' | 'video' | 'audio') -> '' when OK, or a message to show.
   MAX_MB is the Supabase Free plan limit per file (50 MB). If the plan changes, change it here only. */
(function () {
  var MAX_MB = 50;
  var TYPES = {
    image: { ok: function (f) { return /^image\//.test(f.type); }, what: 'an image (PNG, JPG, WEBP, SVG)' },
    pdf:   { ok: function (f) { return /pdf/i.test(f.type + ' ' + f.name); }, what: 'a PDF file' },
    video: { ok: function (f) { return /^video\//.test(f.type); }, what: 'a video file' },
    audio: { ok: function (f) { return /^audio\//.test(f.type) || /\.mp3$/i.test(f.name); }, what: 'an audio file (MP3)' }
  };
  window.NPFile = {
    MAX_MB: MAX_MB,
    check: function (f, kind) {
      if (!f) return 'No file chosen';
      var t = TYPES[kind];
      if (t && !t.ok(f)) return 'Choose ' + t.what + ' only';
      if (f.size > MAX_MB * 1024 * 1024) return 'File is bigger than ' + MAX_MB + ' MB (' + (f.size / 1048576).toFixed(1) + ' MB). Compress it first.';
      return '';
    }
  };
})();
