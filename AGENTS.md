# AGENTS.md — Express Media 24x7

## Project
Vanilla HTML/CSS/JS static PWA (no npm install). Live: https://expressmedia.vercel.app
Source: GitHub `Nandha619/Express` (private). Hosting: Vercel. Data: Supabase free plan (REST, no SDK).

**The owner is not a developer.** Always reply in simple Tamil. Give ready-to-paste files or exact click-by-click steps — never assume they can write code.

## Pages / files
| File | Purpose |
|---|---|
| `index.html` | Public app: E-Paper, Mobile TV, Book Shelf, Articles, Shopping, Events, News Card |
| `settings.html` | Owner-only settings; login via Supabase Auth (`owner-gate.js`) |
| `news.html` | Mobile TV studio (`?mode=settings`) / view (`?mode=view`) |
| `book.html` | Book Shelf studio |
| `cloud-config.js` | Supabase URL + anon/publishable key + admin email — public by design |
| `cloud.js` | Shared cloud API: `kvGet`, `kvSet`, `putSlot`, `upload`, `login`, `logout` |
| `supabase-setup.sql` | Tables `kv`, `submissions`, view `submissions_list`, bucket `public-files`, RLS policies, `is_owner()` |
| `api/latest.js` | YouTube RSS proxy (Vercel serverless) |
| `api/ping.js` | Keep-alive cron target |
| `vercel.json` | Build copies files into `public/`; cron `23 4 * * *` |
| `.github/workflows/keepalive.yml` | Twice-daily DB + site ping |

## Data model
- `kv` — one JSON value per key: `epaper`, `logo`, `site`, `studio`, `books`, … Public read; owner write.
- `submissions` — public submissions (`article|shopping|events|book|card`), status `pending → approved/rejected`. Public can insert only `pending` (max 60 per section, 1.5 MB).
- Storage bucket `public-files` — public read, owner write only.

## Rules when editing
1. **Never** put a `service_role` key, database password or any secret in frontend files. The `anon` key in `cloud-config.js` is meant to be public — leave it.
2. Keep RLS enabled everywhere. Any new table needs read policies and owner-only write policies via `public.is_owner()`.
3. Preserve Tamil UI text and the 9:16 mobile layout (`fit()` near the end of `index.html`).
4. Keep `index.html` fast: pdf.js loads lazily; the E-Paper PDF is fetched only when the user opens it.
5. Visitor empty-state already says "Today's issue will be out soon. Meanwhile, watch Mobile TV." and hides the Settings button (`index.html` ~line 694). Do not show admin instructions to visitors.
6. After changes, tell the owner to `git add`, `git commit`, `git push`; Vercel deploys automatically. Explain each step in Tamil.

## Known limits / state
- Supabase free: 1 GB storage, 50 MB per file, 5 GB bandwidth/month. Project pauses after ~1 week idle — keepalive cron + GitHub workflow already handle this.
- E-Paper, Books and Mobile TV studio content are published to Supabase by the admin via Settings; Articles/Shopping/Events use `submissions` with approval.
- `robots.txt` disallows `/settings.html`; the page is also admin-gated.
- SEO meta/OG tags already exist in `index.html`.
