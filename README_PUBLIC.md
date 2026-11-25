# பொது வெளியீடு — இலவச அமைப்பு (Supabase)

1. https://supabase.com → Sign up → **New project** (Region: Mumbai/Singapore, Free plan).
2. **SQL Editor → New query** → `supabase-setup.sql` முழுவதும் ஒட்டி **Run**.
3. **Authentication → Users → Add user** → உங்கள் மின்னஞ்சல் + வலுவான கடவுச்சொல் (Auto confirm ✔).
   **Authentication → Sign In / Providers → "Allow new users to sign up" = OFF** (வேறு யாரும் கணக்கு உருவாக்க முடியாது).
4. **Project Settings → API**: `Project URL` மற்றும் `anon/publishable key` → `cloud-config.js`-ல் நிரப்பி push செய்யவும்.
5. keep-alive ஏற்கனவே `.github/workflows/keepalive.yml` (நாள் இருமுறை) + Vercel cron (நாள் ஒருமுறை) மூலம் இயங்குகிறது; GitHub Secrets தேவையில்லை.
6. Settings பக்கத்தில் அட்மின் மின்னஞ்சல்/கடவுச்சொல்லால் உள்நுழையவும். E-Paper PDF, YouTube, Books, கட்டுரைகள் அனைத்தும் பொதுமக்களுக்குத் தெரியும்.

SEO: Google Search Console + Bing Webmaster Tools-ல் `https://expressmedia.vercel.app/` சேர்த்து sitemap.xml சமர்ப்பிக்கவும் (ChatGPT தேடல் Bing-ஐப் பயன்படுத்துகிறது). சொந்த domain (எ.கா. expressmedia.in) இருந்தால் "Express Media" தேடலில் வருவது எளிது.
இலவச வரம்புகள்: Storage 1 GB, கோப்பு ≤ 50 MB, bandwidth 5 GB/மாதம்.
