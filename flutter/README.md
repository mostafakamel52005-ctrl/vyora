# Flutter app (not started)

The spec asks for Flutter, Riverpod and GoRouter. No Flutter code has been written or compiled, and this folder only records the plan.
The web app in `src/` already implements the screens and the calculation logic, which the Flutter port should mirror
(`src/lib/engine.js` and `backend/app/services/calc.py` are the reference, with tests to port).

Planned layout:
```
lib/main.dart
lib/app/{app,router,theme,localization}
lib/core/{constants,errors,network,utils,widgets}
lib/features/{authentication,onboarding,dashboard,body_analytics,nutrition,food_search,food_logging,food_database,recipes,ai_food,barcode,workouts,exercise_library,workout_builder,workout_tracker,cardio,heart_rate,progress,ai_coach,subscriptions,settings}
lib/data/{models,repositories,services}
```
Design tokens: see `src/styles.css` (:root) for the exact colors.
An alternative that ships sooner: wrap the existing web app with Capacitor for Android.
