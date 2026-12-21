# ScholarQuest V2 — Update instructions

## Deployment
1. Back up the GitHub repository and export/backup the Cloudflare D1 database before applying any update.
2. Extract this ZIP at the root of the existing ScholarQuest GitHub repository. Replace matching paths; do not delete other files.
3. Keep all existing Cloudflare bindings, environment variables and secrets: DB, Billplz sandbox, X Signature, Resend, Google OAuth, and administrator access.
4. Optional explicit D1 migration: execute `drizzle/0001_competition_media.sql` against the existing D1 database (idempotent). The worker already creates these tables when required. The existing portal_state JSON is upgraded automatically to version 11; no DROP or reset is required.
5. Cloudflare Pages build: `bash scripts/build.sh`, output directory `public`. The prebuilt `public/_worker.js` in the ZIP is already updated. Deploy to a preview environment first.
6. Test using a student test account and an admin test account. Do not use existing production orders to test shipping exports.

## New competition flow
In the admin portal, open Pertandingan > Cipta Pertandingan.
1. Maklumat Pertandingan: title, subject, description and poster.
2. Kategori Penyertaan: select Sekolah Rendah, Sekolah Menengah or both.
3. Jadual & Soalan: switch between category tabs; configure dates, times, registration, duration, question paper (Word upload or manual), answer key, marks and result policy.
4. Dokumen & Notis: upload Surat Pemakluman/Surat Pengiktirafan and edit notices.
5. Pingat & Sijil: upload images, set award charges and shipping notice.
6. Semak & Terbitkan: save draft or publish all enabled categories together.

Existing general quizzes may still use the legacy editor. Kenegaraan migrates to 120 minutes and the primary school category; use its group editor to add a secondary school paper. Existing attempts and historical records are retained. Timed attempts end at the earlier of their individual duration or competition closing time; answers are scored on the server at expiry on the next server access, and late answers cannot modify the result.

The supplied poster and certificate are reference artwork. The original artwork contains historical dates/region wording; the configured schedule displayed on the site is authoritative. Upload the approved final poster, certificate and medal when available. Official PDFs and medal artwork are managed by admin uploads, not fabricated. No actual documents are included if none supplied.

## Reports
Pusat Laporan allows report types for account registration, competition registration, attempts, completed results, orders, shipping and financial records. Filter by date, category, quiz, school and status where applicable. Use the column selector to determine the CSV columns; current matching rows are downloaded.

## Shipping
Pengurusan Penghantaran reserves paid, unexported orders in batches of 1–100. Duplicate selection is rejected on the server, batch history persists and a batch can be downloaded again without creating another. Release a batch only if its file was not passed to the courier. Dispatched orders cannot be released back into the queue. Exporting does not mark an order shipped. Use individual order tracking/status updates to trigger Resend notifications.
The export is a GENERIC CSV, not certified GDEX format. Ask the client for their official import template to map required fields and confirm compatibility.

## Language
Bahasa Melayu interface labels, major public/student/admin copy, system validation, current notification templates and PDF labels are localized. Existing client-authored questions/articles, historical email bodies, prior records and the original artwork are intentionally retained. The language subject questions remain in English for assessment validity. Some less-common dynamic strings or third-party messages may still need a final localization review; this is not a guarantee of 100% translation coverage.

## Verification
Run:
- `npm run build`
- `npm run validate`
- `node scripts/v2-smoke.mjs`
- `node scripts/competition-smoke.mjs`
- `node scripts/import-smoke.mjs`
- `node scripts/resend-smoke.mjs`

These tests passed in the development environment: atomic two-category save, independent question papers, failed-save rollback, catalogue and six-step editor HTML rendering, server deadline/partial score, upload authorization, paid-order gating, duplicate exports, release safeguards, Word import and mocked Resend/PDF. The existing Pages smoke suite passed its initial API and mocked Billplz tests, but the legacy UI assertions still expect English labels and are not fully updated. Actual browser/device visual testing was not completed because the local Chromium executable was unavailable. Live Billplz/Resend credentials and official GDEX template were not used. Verify on a test deployment before production.
