# NVIDIA AI News Writer — Vercel அமைப்பு

இந்த API Express Media-வில் உரிமையாளர் மட்டும் பயன்படுத்தக்கூடிய AI News Writer-க்கான பாதுகாப்பான backend அடித்தளம்.

## Vercel Environment Variables

Vercel → expressmedia24x7 project → Settings → Environment Variables பகுதியில் கீழ்கண்டவற்றை Production, Preview, Development அனைத்திற்கும் சேர்க்கவும்:

| Key | Value |
|---|---|
| NVIDIA_API_KEY | NVIDIA Build-ல் உருவாக்கிய API Key |
| NVIDIA_MODEL | meta/llama-3.3-70b-instruct |
| SUPABASE_URL | https://kcygalxhobswvuqfvckv.supabase.co |
| SUPABASE_ANON_KEY | cloud-config.js-ல் உள்ள அதே public anon key |
| ADMIN_EMAIL | இணையதள உரிமையாளரின் Supabase Admin email |

**முக்கியம்:** NVIDIA_API_KEY-ஐ GitHub code, HTML, JavaScript, screenshots அல்லது chat-ல் சேர்க்க வேண்டாம். Vercel-இல் மட்டும் Sensitive/Encrypted ஆக சேமிக்கவும். API Key-ஐ உரையாடலில் பகிர வேண்டாம்.

## API

- Method: POST
- Path: /api/ai-news
- Header: Authorization: Bearer <Supabase access token>
- JSON body: { "task": "rewrite", "text": "செய்தி உள்ளடக்கம்" }
- task: rewrite | headline | summary | social
- செய்தி அளவு: அதிகபட்சம் 12,000 எழுத்துகள்.
- Supabase access token சரிபார்க்கப்பட்டு ADMIN_EMAIL-க்கு பொருந்தினால் மட்டுமே NVIDIA API அழைக்கப்படும்.

## சோதனை நிலை

API கோப்பு மட்டும் சேர்க்கப்பட்டுள்ளது. Frontend AI News Writer UI இன்னும் இணைக்கப்படவில்லை. Vercel variables அமைக்கப்பட்டு deployment முடிந்த பிறகு, UI-ஐ தற்போதைய Settings வடிவமைப்புடன் இணைத்து சோதிக்க வேண்டும்.
