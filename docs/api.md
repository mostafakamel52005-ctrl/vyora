# VYORA API (v0.1)

Base URL: set per deployment. All `/v1` routes need `Authorization: Bearer <Supabase access token>`.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/health` | Public. `{"status":"ok"}` |
| POST | `/v1/analysis` | Body: sex, age (13-90), height_cm (120-230), weight_kg (30-300), activity_factor (1.0-2.4), goal_kind, rate, optional body_fat, use_katch, pregnant, ed_concern, medical, protein_per_kg, fat_percent, water_override_ml. Returns BMI, BMR, TDEE, calorie target, macros (g, kcal, %), water, notes, eligibility. |

Errors: 401 missing or invalid token, 422 invalid input, 429 rate limit, 503 auth not configured.

Planned, not built: `/v1/ai/coach`, `/v1/ai/food-image`, `/v1/ai/voice-parse`, `/v1/subscriptions/verify`, `/v1/account` (delete), `/v1/export`.
Interactive docs are served by FastAPI at `/docs` when running.
