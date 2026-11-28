# VYORA - Your Body. Your Evolution.

Bilingual (Arabic/English) fitness, nutrition and body analytics web app. See docs/ for architecture, API, setup and privacy, and CHANGELOG.md.

    npm install
    npm run dev        # open the printed URL on your phone (same wifi)
    npm run build      # output in dist/

With no setup it uses device-only accounts (localStorage). For real accounts that sync:
1. Free project at supabase.com. 2. Run supabase/schema.sql in SQL Editor.
3. Put Project URL + anon key in public/config.js. 4. Rebuild.
(Supabase > Auth > Providers > Email: turn off "Confirm email" if you want instant sign-up.)

## Domain + hosting
Buy a domain (Namecheap, Cloudflare, etc.), deploy dist/ to Netlify/Vercel/Cloudflare Pages, point the domain at it. HTTPS is required.

## Google Play
Needs a Google Play developer account (one-time $25), a privacy policy URL, and an app icon/screenshots.
Easiest path: wrap the HTTPS site as a Trusted Web Activity with Bubblewrap:
    npm i -g @bubblewrap/cli
    bubblewrap init --manifest https://YOUR-DOMAIN/manifest.webmanifest
    bubblewrap build     # makes the .aab to upload in Play Console
Then add assetlinks.json on the domain (Bubblewrap prints the SHA-256 and file). New personal accounts must run a closed test with 12+ testers for 14 days before production.
Alternative: Capacitor (npx cap add android) for a full native shell.

## Notes
Heart rate, sleep, burn are typed manually. Watch sync needs a native app + Health Connect. Numbers are estimates, not medical advice.

## تشغيل المشروع بنفسك (مصري)
1. نزّل Node.js نسخة 20 أو أحدث من nodejs.org.
2. فك الضغط عن الزيب وادخل الفولدر في الترمنال.
3. `npm install`
4. تشغيل محلي: `npm run dev` وافتح الرابط اللي هيظهر.
5. الاختبارات: `npm test`
6. بناء للنشر: `npm run build` (بيطلع فولدر dist).
7. نشر على Cloudflare Pages: `npx wrangler login` ثم `npx wrangler pages deploy dist --project-name اسم-مشروعك`
8. للذكاء الاصطناعي (الشات وتقدير الأكل): `npx wrangler pages secret put GEMINI_API_KEY --project-name اسم-مشروعك` والصق المفتاح. اختياري: GEMINI_MODEL.
9. المسارين /api/chat و /api/food شغالين على Cloudflare Pages بس. محلياً استخدم `npx wrangler pages dev dist`. من غير المفتاح التطبيق بيشتغل أوفلاين.
