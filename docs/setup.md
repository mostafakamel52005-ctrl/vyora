# Setup

## Web app
```
npm install
npm test          # 12 engine tests
npm run build     # output in dist/
```
Deploy `dist/` to any static host (it is deployed to Cloudflare Pages project `pulse-fit`).

## Cloud accounts (optional)
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Put the project URL and anon key in `public/config.js`.

## Backend
```
cd backend
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
SUPABASE_JWT_SECRET=... ALLOWED_ORIGINS=https://your-app uvicorn app.main:app
pytest
```
Secrets are environment variables on the server only.
