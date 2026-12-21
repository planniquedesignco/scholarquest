# ScholarQuest V3 — Simplified English administration

Apply this changed-files update on top of ScholarQuest V2. It is not a complete standalone website.

## Replace these files (preserve paths)
- worker/app.js
- worker/index.js
- worker/pages-gate.js
- worker/style.css
- worker/ui.html
- public/_worker.js
- public/index.html
- scripts/v2-smoke.mjs
- scripts/resend-smoke.mjs
- V3-UPDATE.md (new)

Back up your repository and Cloudflare D1 database, extract into the existing repository root, replace matching files, then commit and deploy to a staging/preview environment. Keep all other files, assets, D1 bindings, and existing Billplz, Resend and authentication secrets. Build command: bash scripts/build.sh. Output directory: public. The generated public/_worker.js is included, so the existing Pages deployment also works without a separate build. No new manual D1 migration is needed over V2; do not reset the database. The automatic version-12 data update only restores the English text of matched, unedited stock articles.

## Competition setup
1. Competition details: title, subject, description, school categories, opening/closing date and time, and quiz duration. The default shared schedule also shares registration settings, marks and result settings. Open Advanced settings only when needed. Existing differences are preserved by using independent settings for those papers. The independent-settings toggle provides separate schedules.
2. Question papers: choose Primary School / Secondary School tab, import Word or edit questions manually. Each category has its own question paper and answer key. Existing papers retain their IDs.
3. Materials & publishing: upload a competition poster, official notification and recognition letters, enter announcements, and optionally set awards, charges, and shipping details. Review and publish or save a draft. Incomplete questions can be saved in a draft; required competition details still need to be completed before saving. Publishing validates each enabled paper.

The competition list groups school papers under one competition; category actions remain available behind the details area. Existing legacy quizzes and independent dates are preserved.

## Admin navigation
Orders & Shipping combines access to orders, shipping and batch history. Reports & Results combines participation/results and order/payment/revenue reporting. Student registration, competition registration, school/category/date filters and CSV downloads remain available. Existing routes still work.

## Language and data
The public, student and admin interface is returned to English, along with current system email/PDF text. Custom questions, client-written content, original artwork, past email records, names and historical data remain in their stored language. Internal school category identifiers remain compatible with V2; displayed labels are English. Uploaded official documents are not translated.

The existing configurable 120-minute Kenegaraan quiz, server-enforced expiry, partial marks, Billplz, Resend, PDF receipts, shipping tracking, bulk 1–100 selection, persistent batches and duplicate prevention remain in place. Courier exports remain generic CSV, not confirmed official GDEX format.

## Verification
Passed: build, artifact validation, V2/V3 smoke (including grouped competitions, draft/publish validation, schedule sharing and independent settings, and HTML rendering), competition smoke, Word import smoke, and mock Resend/PDF smoke.
Known limitation: legacy pages-smoke.mjs and its smoke.mjs wrapper fail the same incomplete-submission expectation in both the supplied V2 baseline and V3; the current competition smoke verifies the intended server deadline and partial score behavior. Live payment/email credentials and full browser responsive visual verification were not exercised. Check mobile and desktop in Cloudflare preview, and run a real sandbox checkout/email using test accounts before production rollout.
