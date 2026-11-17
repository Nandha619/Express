# Express Media 24x7 — design map (where to change what)

| What | File | Notes |
|---|---|---|
| Colours of every theme (one table) | `theme.js` → `T` | add a colour = one line; each entry has `skin` |
| The 3 looks (Classic / Purple / Broadcast) | `theme.js` → `SKINS`, `ui.css` → `html[data-skin=…]` | tokens `--u-r`, `--u-sh`, `--u-btn-r` … |
| Shared public components (headings, cards, floating button, top bar, action buttons, Share sheet) | `ui.css` | Shopping `mk-*`, Events `ev-*`, News Card `ncp-*`/`nc-*`, Poster `bn-*` |
| Admin panel look | `settings.css`, `purple-themes.css` | always Purple Bright (theme.js forces it on settings.html) |
| Own looks that are NOT themed | `articles.css` (palm-leaf), `book.html` | as requested |
| Sign-in | `owner-gate.js` | the only password screen |
| Settings tabs | `settings.html` | E-Paper · Video & TV (Studio, Mobile TV) · Book Shelf (Books, Approvals, Share) · News Card · Theme (+logo) |

After any change bump the cache name in `sw.js` (`np-vNN`).
