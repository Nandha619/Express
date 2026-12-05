# Express Media

Express Media — E-Paper, Mobile TV news studio, Book Shelf, Articles, Shopping, Events. A static PWA (plain HTML / CSS / JS) on Vercel with a free Supabase database.

- Live: https://expressmedia.vercel.app
- Owner settings: `settings.html` (Google sign-in, owner account only)

## வேறு AI மூலம் மாற்றம் செய்ய
1. இந்த folder / GitHub repo-வை அந்த AI-க்குக் கொடுங்கள்.
2. முதலில் சொல்லுங்கள்: **"AGENTS.md-ஐ முழுவதும் படி"**. அதில் எல்லா கோப்புகளின் வேலை, விதிகள், சோதனை முறை உள்ளன.
3. AI புதிய branch-ல் வேலை செய்து push செய்யும். நீங்கள் Vercel preview-ல் பார்த்து சரி என்றால் **"Merge"** என்று சொல்லுங்கள்.

## முதல் முறை அமைப்பு (Supabase)
1. https://supabase.com → New project (Free plan).
2. SQL Editor → `supabase-setup.sql` முழுவதையும் ஒட்டி Run.
3. Authentication → Providers → **Google** ON; "Allow new users to sign up" OFF.
4. Project Settings → API: URL மற்றும் anon key → `cloud-config.js`; அதே கோப்பில் `adminEmail` = உங்கள் Gmail.
5. GitHub-ல் push செய்தால் Vercel தானாக deploy செய்யும் (`vercel.json` பார்க்கவும்).

## Windows PC செயலி
`tauri/` + `.github/workflows/build-windows.yml` — `main`-க்கு push செய்தால் GitHub Actions `.exe` உருவாக்கும்.
