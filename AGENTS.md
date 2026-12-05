# AGENTS.md — Express Media (final handoff, service worker np-V103)

Read this file first. It is written so that any AI coding assistant can continue the work without the earlier chats.

## 1 · What this is
A vanilla HTML / CSS / JS static PWA. No framework, no bundler, no `npm install` for the website.
- Live site: https://expressmedia.vercel.app (Vercel project `expressmedia24x7`, team `express-c7cb`)
- Source: GitHub `Nandha619/Express`, branch `main` deploys to production. Other branches get a Vercel preview.
- Data: Supabase free plan, plain REST (no SDK). Project ref `kcygalxhobswvuqfvckv`.
- Three areas only: **Public** (visitors), **Login** (owner sign-in), **Settings** (owner studios). Nothing else belongs in this repo.

**The owner is not a developer.** Always reply in simple Tamil. Do the work, then report what changed in a few lines. Do not ask "shall I try?" again and again.

## 2 · Workflow rules (owner's standing instructions)
1. Work on a **new branch**, test it, push it, report. Never push to `main` directly.
2. Merge into `main` only after the owner writes **"Merge"** (or "Merge செய்"). A message without that word is not permission.
3. After every change that touches a cached file, bump `VER` in `sw.js` (`np-VNN`). Add any new asset to the `CORE` list there.
4. Keep Tamil UI text where it exists. Button labels in the studios are English on purpose (Upload, Export, Import).
5. Commit messages end with the `Co-Authored-By` line of the AI that wrote them.

## 3 · File map

### Public (visitors, no login)
| File | Purpose |
|---|---|
| `index.html` | The public app: E-Paper, Mobile TV, Book Shelf, Articles, Shopping, Events, News Card, Share. Visitors never see admin text. |
| `news.html?mode=view` | Mobile TV viewer (same file as the studio) |
| `book.html?mode=view` | Book Shelf viewer (same file as the studio) |
| `flipbook.js` | E-Paper flip-book engine (pdf.js pages bent into 3D strips; pdf.js loads lazily) |
| `articles.js`, `articles.css` | Writers' shelf and article reader |
| `market.js`, `events.js`, `posts.js`, `banner.js`, `newscard-public.js` | Shopping, Events, posts, poster/banner, public News Card |
| `pager.js`, `visibility.js`, `sharekit.js`, `yt.js`, `youtube-config.js` | Paging, show/hide per element, Share sheet, YouTube player (`youtube-config.js` = public default channel) |
| `pcmode.js`, `pcmode.css`, `pcresolve.css` | Desktop (≥ 900 px) layout |
| `ui.css`, `theme.js`, `sk.js`, `sk.css`, `rows.css` | Shared look: themes, skins, buttons, rows |
| `manifest.json`, `icon*.png/svg`, `logo-*.png` | PWA manifest and images |
| `robots.txt`, `sitemap.xml`, `googlec9da5ec8889fc0f9.html` | SEO and Google verification. `robots.txt` disallows `/settings.html`. |

### Login (owner only)
| File | Purpose |
|---|---|
| `owner-gate.js` | The only sign-in screen, loaded by `settings.html`. In cloud mode it shows **only "Google-ல் தொடரவும்"** (no password fields). `cloud.js` accepts the Google account only if its e-mail equals `adminEmail` in `cloud-config.js`. Public visitors who open `/settings.html` are redirected to `index.html`; the owner device is remembered (`localStorage np_admin_device`), or open `settings.html?owner` once. |
| `cloud-config.js` | Supabase URL, anon (publishable) key and `adminEmail`. **Public by design**, never put a `service_role` key here. If `url` is empty the app runs device-only (no cloud, no real login). |
| `cloud.js` | Shared Supabase REST client: `kvGet`, `kvSet`, `kvDel`, `putSlot`, `upload`, `removeFiles`, `loginGoogle`, `logout`, `isAdmin`. |

The Supabase **Google provider must be enabled** (Dashboard → Authentication → Providers → Google) or the button fails with "provider is not enabled". "Allow new users to sign up" must stay OFF.

### Settings (owner studios)
| File | Purpose |
|---|---|
| `settings.html` | Owner console. Bottom navigation: **Mobile TV** (Editor · Broadcast), **News** (Card · E-Paper), **Books**, **Inbox**, **App** (theme, brand, logo). Tab ids: `epaper tv yt card shelf share theme`. |
| `news.html?mode=settings` | Mobile TV studio, loaded in an `<iframe>` by `settings.html` |
| `book.html?mode=settings` | Books studio, loaded in an `<iframe>` by `settings.html` |
| `newscard.js` | News Card editor, mounted **inside** `settings.html` (no iframe) |
| `settings.css`, `admin-shell.css`, `purple-themes.css`, `buttons.css`, `magenta-theme.css` | Admin look (always light, purple). `admin-shell.css` = bottom navigation, spacing, full-bleed rule for studio frames. |
| `unify.css` | **One design scale for all studios** (10px controls, 14px cards, 8/12/16 spacing, one font, one focus ring). Loaded last in `settings.html`, `news.html`, `book.html`. Change a value here to change every studio. |
| `split-tv.css` | **One layout for the three studios**: settings closed → preview fills the screen; settings open → top half preview, bottom half settings; round floating button bottom-right. |
| `studio-fab.js`, `pvzoom.js`, `studio-rail.css`, `editor-fullscreen.css`, `vstudio.css`, `toolstrip.js` | Floating button (shows the saved logo), two-finger preview zoom, rail / editor styling, studio chrome |
| `brand.js`, `toast.js`, `confirm.js`, `upload-box.js`, `filecheck.js`, `media-lib.js`, `media-store.js`, `video-lib.js`, `cutout.js` | Brand, toast, shared confirm dialog (`NPConfirm`), drag-and-drop upload + preview (`UploadBox`), file checks, media library, IndexedDB store, video helpers, photo cut-out |
| `articles-admin.js`, `article-store.js` | Inbox: approve / reject posts; all article / shopping / event storage |
| `ai-news.html`, `api/ai-news.js` | Owner-only AI News Writer (NVIDIA). Backend exists; **the page is not linked from Settings yet**. Needs Vercel env vars: `NVIDIA_API_KEY` (sensitive, never in code), `NVIDIA_MODEL` (default `meta/llama-3.3-70b-instruct`), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ADMIN_EMAIL`. `POST /api/ai-news` with `Authorization: Bearer <Supabase access token>` and `{task: rewrite|headline|summary|social, text}` (max 12 000 chars). The token must belong to `ADMIN_EMAIL`. |

### Infrastructure
| File | Purpose |
|---|---|
| `sw.js` | Service worker. Own files: network first with 304 revalidation, cache after 3.5 s. CDN libs cache-first. Bump `VER` on every release. |
| `vercel.json` | Build copies `*.html *.js *.css *.json *.png *.svg *.xml *.txt` into `public/`; headers; cron `/api/ping` daily 04:23 UTC |
| `api/latest.js`, `api/ping.js` | YouTube RSS proxy; keep-alive for Supabase |
| `.github/workflows/keepalive.yml` | Pings database and site twice a day (free Supabase pauses after ~1 week idle) |
| `supabase-setup.sql` | Tables `kv`, `submissions`, view `submissions_list`, bucket `public-files`, RLS policies, `is_owner()` |
| `tauri/`, `.github/workflows/build-windows.yml` | Windows `.exe` wrapper of the same site (owner wants mobile **and** Windows PC). `tauri/prep.js` copies the site files into `tauri/app/`. Excluded from Vercel by `.vercelignore`. |

## 4 · Data model (Supabase)
- `kv`: one JSON value per key (`epaper`, `logo`, `site`, `studio`, `books`, …). Public read, owner write.
- `submissions`: visitor posts (`article|shopping|events|book|card`), status `pending → approved | rejected`. Public may insert only `pending` (max 60 per section, 1.5 MB).
- Storage bucket `public-files`: public read, owner write. Free plan: 1 GB total, **50 MB per file**, 5 GB bandwidth per month.
- Every new table needs RLS, public read policy and owner-only write policy through `public.is_owner()`.

## 5 · Layout rules for the studios (hard-won, do not undo)
- Settings iframes must be **edge to edge** on phones. `admin-shell.css` removes the 16 px gutters for any pane that holds a studio iframe. If a 9:16 preview looks small with empty bands, a gutter has come back.
- `settings.html → fitFrames()` sets the iframe height to `innerHeight − (frame top) − bottom navigation`, so the frame's bottom edge meets the navigation exactly.
- `split-tv.css` uses `!important` on purpose: older rules in `studio-rail.css`, `vstudio.css` and the pages size the same boxes. The class `sheet-open` is on `<html>` (Mobile TV, Books) or on `#p-card` (News Card).
- Nothing may overlap: the floating button, the Books play bar and the Make-MP4 status line each have reserved space (section 9 of `split-tv.css`).
- Test at 360 × 700 with touch emulation. Public pages are not touched by these rules (they are scoped to `html.m-settings`).

## 6 · How to test without the cloud (headless Chrome)
1. Copy the repo to a scratch folder. Replace `cloud-config.js` with `window.CLOUD_CFG={url:'',anonKey:'',adminEmail:''};` and delete `<script src="owner-gate.js"></script>` from `settings.html`.
2. Serve the folder (`python3 -m http.server`) and open `settings.html#tv`, `#shelf`, `#card` in Playwright or Chrome with a 360 × 700 touch viewport. Click the round button inside the studio frame to open the settings half.
3. Check: no `pageerror`, preview fills the frame, nothing overlaps, iframe bottom = navigation top.
4. Real login and live data cannot be tested this way. The owner checks those on the Vercel preview of the branch.

## 7 · Rules
1. Never put `service_role`, database passwords, NVIDIA keys or any secret in frontend files or in git.
2. Keep RLS on. Keep the visitor empty state ("Today's issue will be out soon…") and never show admin instructions to visitors.
3. Keep `index.html` fast: pdf.js and the E-Paper PDF load only when the visitor opens them.
4. If the owner reports a blank screen: first ask which page, then clear site data (old service-worker cache), then bisect by branch. Earlier incident: a blank Public/Settings screen led to a rollback to commit `89b145a`; the changes were restored later as np-V99 with no JS errors found.

## 8 · Known open items
- Supabase advisor findings (2026-11-30, not fixed): unused SECURITY DEFINER RPCs `cm_admin_*`, `cm_get_brand`, `cm_submit`, `pending_ok` are executable by `anon`; tables `cm_admin`, `cm_brand`, `cm_subs` have RLS on but no policies; leaked-password protection is off. No file in this repo uses any `cm_*` name. Safe order: confirm nobody uses them → back up → revoke EXECUTE from `anon`/`authenticated` → drop after 30 quiet days.
- The owner's speaker video (≈ 50 MB+) exceeds the Supabase 50 MB limit: compress it before upload.
- AI News Writer UI is not built or linked yet.
- Mobile TV `ToolStrip` never builds, and the Settings home tile search is unreachable (both known, harmless).
- Monthly: export Supabase data. Weekly: upload the E-Paper PDF, clear the Inbox.

## 9 · Deploy
`git push` a branch → Vercel preview → owner says "Merge" → merge to `main` → production deploys in about 30 seconds. Rollback: Vercel dashboard → Deployments → previous deployment → Promote.
