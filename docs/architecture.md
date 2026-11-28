# VYORA architecture

## What is real today

| Part | State |
| --- | --- |
| Web app (React + Vite, PWA) at the live link | Working. Arabic and English, RTL/LTR, dark and light. Data stays on the device (local mode). |
| Calculation engine (`src/lib/engine.js`) | Working, 12 unit tests (`npm test`). |
| FastAPI backend (`backend/`) | Written and tested locally (13 tests). Not deployed. |
| Database schema (`database/migrations/001_init.sql`, `supabase/schema.sql`) | Written. Not applied to any database. |
| Supabase cloud accounts | Wired in code, off until `public/config.js` has a URL and anon key. |
| Flutter app | Not started. See `flutter/README.md`. |
| AI coach, photo recognition, voice logging, barcode, Health Connect, Google Play Billing | Not implemented. The in-app coach is rule-based and offline, and says so. |

## Layers (web app)

- UI: `src/screens`, `src/components`
- Business logic and calculations: `src/lib/engine.js` (pure), `src/lib/calc.js` (maps a profile to engine input)
- Models and content: `src/lib/foods.js`, `src/lib/exercises.js`, `src/lib/body.js`
- Data access: `src/lib/backend.js` (one async API, two implementations: local device, Supabase)
- Languages: `src/i18n.js`, `src/i18n2.js` (Arabic and English, same keys)

## Layers (backend)

`backend/app/` has `api` (routes), `schemas` (validation), `services` (calculations), `security` (JWT, rate limit), `core` (config from env), `tests`. AI integrations go under `app/ai`, called only from the server so keys never reach the app.

## Safety rules built into the engine

- Deficit never exceeds 25% of TDEE. Minimum 1500 kcal (male) and 1200 kcal (female) when cutting.
- Surplus capped at 15% of TDEE.
- Under 18, pregnant, eating-disorder concern or a medical condition: no automatic weight-loss target. Maintenance calories shown and professional help suggested.
- The activity factor already includes normal training, so logged exercise is not added to the calorie target.
- BMI is shown with a note that it is not body fat and not a full health assessment.

## Auth and account deletion

Local mode: account and data live in the browser. Delete removes both. Cloud mode: row-level security limits every query to the signed-in user. Deleting the auth user itself needs a server function with the service key (not written yet).

## Plan to the full product

1. Phase 1 and 2 (this release): brand, bilingual UI, onboarding, profile, analysis engine, water, measurements.
2. Phase 3 to 6: nutrition database imports (USDA FoodData Central, Open Food Facts, with attribution), workout builder and tracker, cardio center, charts and reports.
3. Phase 7: AI coach and image recognition behind the backend, with usage limits and cost tracking.
4. Phase 8: Google Play Billing with server-side purchase verification.
5. Phase 9: Flutter port (or a Capacitor wrapper of the web app), QA, privacy review, Play listing.
