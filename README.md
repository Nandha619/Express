# Express Media 24x7

Express Media 24x7 broadcasting tool — E-Paper, Mobile TV news studio, Book studio.

## இரண்டு பக்கங்கள்

| பக்கம் | வேலை |
| --- | --- |
| `index.html` | **App (காட்சி மட்டும்)** — E-Paper · Mobile TV · Book Shelf, Download, ⚙ செட்டிங்ஸ் பொத்தான் |
| `settings.html` | **செட்டிங்ஸ்** — எல்லா மாற்றங்களும் ஒரே வடிவமைப்பில்: E-Paper · Mobile TV · Book Shelf · தோற்றம் · பிற பகுதிகள் |

- E-Paper: PDF சேர்த்தல் / நீக்குதல், பதிவிறக்கத் தேதி, புரட்டும் ஒலி — செட்டிங்ஸ் → E-Paper
- E-Paper வாசிப்பு FlippingBook பாணியில்: முகப்பு அட்டை தனியாக + இரட்டைப் பக்கம் (மொபைலில் ஒற்றைப் பக்கம்), வளையும் பக்கப் புரட்டல், விளிம்பு தடிமன், slider, thumbnails, zoom, முழுத்திரை, ஒலி
- Mobile TV: செய்திகள், footage, சேனல் அமைப்பு, MP4 — செட்டிங்ஸ் → Mobile TV (`news.html?mode=settings`)
- Mobile TV தொகுப்பு வீடியோ: Top 10 செய்திகள் ஒரே MP4-ல் (≤180 வினாடி); ஒவ்வொரு செய்தியும் 30 / 50 வினாடி, முடிவில் புரோமோ, புதிய செய்தி இயல்பு அமைப்பிலிருந்து தொடங்கும்; 180 வினாடிக்கு மேல் போனால் 'தொடக்க செய்தி எண்' மூலம் part 2
- Book Shelf: புத்தகத் தலைப்பு / எழுத்தாளர் / விலை / அட்டை, தீம், MP4 — செட்டிங்ஸ் → Book Shelf (`book.html?mode=settings`)
- செட்டிங்ஸில் சேர்த்த வீடியோ / படம் / அட்டை / PDF ஆகியவை IndexedDB-ல் சேமிக்கப்பட்டு app-ல் தெரியும்.

## Deploy
Host the folder as a static site / PWA and open `index.html`.

## Files
- `index.html` — App interface (காட்சி மட்டும்)
- `settings.html` — செட்டிங் பக்கம் (தாவல்கள்)
- `settings.css` — அனைத்து செட்டிங் பக்கங்களுக்கும் பொதுவான தோற்றம்
- `news.html` — Mobile TV (`?mode=view` காட்சி · `?mode=settings` செட்டிங்ஸ்)
- `book.html` — Book studio (`?mode=view` காட்சி · `?mode=settings` செட்டிங்ஸ்)
- `flipbook.js` — E-Paper flip-book இயந்திரம் (pdf.js படங்களை 3D strips-ஆக வளைத்துப் புரட்டும்)
- `media-store.js` — பகிரப்பட்ட media சேமிப்பு (IndexedDB)
- `owner-gate.js` — உரிமையாளர் உள்நுழைவு (app + settings)
- `theme.js` — shared themes
- `articles.js` / `articles.css` — Articles: எழுத்தாளர் அலமாரி, பழங்காலத் தாள் வாசிப்பு, எழுதும் படிவம்
- `article-store.js` — Articles / Shopping / Events சேமிப்பு (Supabase REST via `cloud.js` / சோதனை முறை localStorage)
- `articles-admin.js` — செட்டிங்ஸ் → Articles (அட்மின் ஒப்புதல்)
- `cutout.js` — புகைப்படப் பின்னணி நீக்கம் (உருவம் மட்டும் PNG)
- `yt.js` / `youtube-config.js` — YouTube: Settings → ▶ YouTube (connect channel, choose the video) and the player on the Mobile TV page. `youtube-config.js` holds the public default for all visitors (never put an API key in it)
- `sw.js` — service worker

## Articles அமைப்பு (எல்லோரும் எழுத · அட்மின் ஒப்புதல்)

Book Shelf → **Articles**: எழுத்தாளர் உருவம் அலமாரியில் நிற்கும்; பெயர் + பதவி மேலே; கட்டுரை குறித்த சில வரிகள் கீழே கட்டத்தில்; தொட்டால் பழங்காலத் தாள் பாணி முழு வாசிப்புப் பக்கம் (A− / A+ எழுத்து அளவு).
யார் வேண்டுமானாலும் "✍ நீங்களும் கட்டுரை எழுதுங்கள்" மூலம் அனுப்பலாம் → நிலை **காத்திருப்பு** → செட்டிங்ஸ் → **✍ Articles**-ல் அட்மின் **ஏற்றால் மட்டுமே** முதன்மைப் பக்கத்தில் தெரியும்.
JPG புகைப்படம் பதிவேற்றினால் உருவம் மட்டும் வெட்டிய PNG ஆக மாறும் (சாதனத்திலேயே; முதல் முறை ~40 MB மாதிரி இறக்கம், இணையம் தேவை).

### சேமிப்பு: Supabase (இலவசம்)
தரவு: `supabase-setup.sql` (tables `kv`, `submissions`, view `submissions_list`, Storage bucket `public-files`). அமைப்பு: `cloud-config.js`. Admin உள்நுழைவு ஒரே இடத்தில் (owner-gate). `.github/workflows/keepalive.yml` நாள் இருமுறையும், Vercel cron நாள் ஒருமுறையும் Supabase-ஐ விழிப்புடன் வைக்கும்.

### தற்போதைய நிலை: Supabase + localStorage / IndexedDB
- E-Paper PDF, YouTube / Mobile TV, Books, logo / brand, site settings — இவை Settings மூலம் Supabase-ல் (`kv` + `public-files`) publish செய்யப்படுகின்றன; அனைத்து பார்வையாளர்களுக்கும் தெரியும்.
- Articles / Shopping / Events / Book / News Card சமர்ப்பிப்புகள் `submissions` table-ல் சேமிக்கப்பட்டு, அட்மின் ஒப்புதலுக்குப் பிறகு முதல் பக்கத்தில் காட்டப்படும்.
- இணையம் இல்லாத / சோதனை சாதனங்களில் localStorage / IndexedDB fallback உள்ளது.
- எல்லா Articles தரவு அணுகலும் `article-store.js` (`window.ArticleStore`) ஒரே இடத்தில் உள்ளது: `listApproved / submit / listAll / setStatus / remove / login`. UI (`articles.js`, `articles-admin.js`) இந்த API-ஐ மட்டுமே அழைக்கும்.

### செட்டிங்ஸ் அமைப்பு
செட்டிங்ஸ் → **Book Shelf** தாவலுக்குள் துணைத் தாவல்கள்: **Books · Articles · Shopping · Events**. Articles / Shopping / Events மூன்றிலும்: பகுதியின் பெயர் மாற்றம், காத்திருப்பு / ஏற்றவை / நிராகரித்தவை, ஏற்று · நிராகரி · நீக்கு. Shopping / Events-ஐ யார் வேண்டுமானாலும் (JPG படத்துடன்) சேர்க்கலாம்; ஒப்புதலுக்குப் பின்னரே முதல் பக்கத்தில் தெரியும். (`posts.js`)

### பொதுப் பக்கம் vs அட்மின்
- `index.html` (முதன்மைப் பக்கம்) உள்நுழைவு இல்லாமல் எல்லோருக்கும் திறக்கும்; செட்டிங்ஸ் பொத்தான் அட்மின் சாதனத்தில் மட்டுமே தெரியும் (`np_admin_device`).
- அட்மின்: `settings.html`-ஐ நேரடியாகத் திறந்து உள்நுழையவும் (இணைப்பைப் பிறரிடம் பகிர வேண்டாம்). பிறகு அந்தச் சாதனத்தில் முதல் பக்கத்திலும் செட்டிங்ஸ் பொத்தான் வரும்.
- செட்டிங்ஸ் → 📣 பகிர்: ஒரே இடத்தில் எழுதி இணையதளம் + Meta Business Suite (Facebook/Instagram) + WhatsApp.
- **Cloud-ல் publish ஆகிறது:** E-Paper PDF, Mobile TV செய்திகள், Book Shelf தரவு — Settings மூலம் Supabase-ல் சேமித்து அனைவருக்கும் காட்டலாம்.

## Windows PC செயலி (Tauri)
- `tauri/` — தளத்தையே Windows `.exe` ஆக (NSIS installer) மாற்றும் wrapper. `tauri/prep.js` தளக் கோப்புகளை `tauri/app/`-க்கு நகலெடுத்து இணையம் இல்லாமலும் இயங்கும்படி செய்கிறது.
- `.github/workflows/build-windows.yml` — `main`-க்கு push செய்தால் அல்லது `v*` tag போட்டால் GitHub Actions தானாக `.exe` உருவாக்கி Artifact-ஆகத் தரும்.
- மொபைல் மற்றும் PC இரண்டும் ஒரே குறியீடு: திரை அகலம் ≥ 900px ஆக இருந்தால் PC தளவமைப்பு (`ed-desktop`), இல்லையென்றால் மொபைல் தளவமைப்பு.
- `.vercelignore` `tauri/` மற்றும் `.github/`-ஐ Vercel deploy-இல் சேர்க்காது.
