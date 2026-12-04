# Unified Admin — Phase 1 audit (2026-12-04)

Scope: read-only audit of the current code on `main` (075a56e). No behaviour changed.
This is Phase 1 of the "Unified Settings & Content Management" brief. Later phases
will each go on their own branch, be tested, pushed, then merged to `main`.

## 1. What already exists (reuse, do not rebuild)
- `buttons.css` — shared button look, loaded in `settings.html`, `news.html`, `book.html`.
  Names: Upload · Download · Export · Import · Share · Remove (warn).
- `cloud.js` — one shared upload path: `upload()` and `putSlot()` (new file replaces old in a slot),
  `removeFiles()`, `kvGet` / `kvSet` / `kvDel`. Size errors are reported in plain words (50 MB Free plan).
- `settings.html` — top tabs `#tabs` (`st-tabs`), `msg()` / `toast()` status helpers, `st-btn primary`.
- `toast()` exists in several files (`newscard.js`, `sharekit.js`, `articles-admin.js`, `settings.html`) — duplicates.

## 2. Duplicate or inconsistent pieces found
| Area | Finding | Phase that fixes it |
|---|---|---|
| Buttons | Three button systems: `btn`, `st-btn`, `ed-btn`, plus `bkbtns` in book.html. `buttons.css` covers only the first. | 2 |
| Toast/status | Five separate `toast` functions in five files. | 3 |
| Delete confirmation | Only one `confirm()` in `book.html`; Settings/News/Articles have none. | 2–3 |
| Download/export labels | `⬇ Make MP4`, `⬇ JPG photo`, `⬇ Export`, `⬇ Download` — different wording for similar actions. | 5 |
| Upload inputs | 13 `type="file"` inputs spread across 4 files, each wiring its own handler. | 4 |
| Media reuse | No shared media library. Same image must be uploaded again per section. | 4 |

## 3. Content types vs. the brief
| Brief type | Where it lives | Notes |
|---|---|---|
| Mobile TV | `news.html` (studio) | Own timeline, zoom, render-to-MP4. |
| Books | `book.html` (studio) | Per-book speaker video, MP4 export, Import/Export row. |
| News Cards | `newscard.js` + Settings | Preview already matches public editor (merged 2026-11-28). |
| Articles | `articles.js`, `articles-admin.js` | Submissions flow via `submissions` table with approval. |

## 4. Risks that block a big-bang change
- Supabase has `cm_*` tables (`cm_brand`, `cm_subs`, `cm_admin`) that are **not referenced in this repo**.
  They must be checked against the live DB before any schema or RLS change.
- `kv` keys (`epaper`, `logo`, `site`, `studio`, `books`, `yt`, `brand`, `cardbrand`) are read by the public page.
  Any settings consolidation must keep these keys readable (adapter, not rename).
- Free-plan limits: 50 MB per file, 1 GB storage. A shared Media Library must respect these.
- No automated tests exist. Each phase needs a manual check on phone and PC.

## 5. Proposed order (unchanged from brief, with the risks above)
1. Phase 1 — this audit. (done)
2. Phase 2 — unify button and card styles using the existing `buttons.css` as the single source.
3. Phase 3 — one `toast`/status/confirm helper in a shared file; remove the five copies.
4. Phase 4 — shared upload box + Media Library on top of `cloud.js` (no new storage paths).
5. Phase 5 — unified download/export labels and per-type format list.
6. Phase 6 — Settings dashboard grouping (keys unchanged; adapter for old ones).
7. Phase 7 — public/admin sync checks (hide/show, draft/published).
8. Phase 8 — mobile spacing pass.
9. Phase 9 — manual test on phone and PC, then bug fixes.

Nothing here touches `cm_*` tables, RLS, or Supabase Storage.
