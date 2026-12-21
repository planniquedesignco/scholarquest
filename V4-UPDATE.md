# ScholarQuest V4 — Independent quizzes and simpler reporting

Install on top of the V3 simplified update. Back up GitHub and Cloudflare D1 before deployment. Extract into the existing repository root, preserving the exact paths. Replace matching files only; do not delete the existing assets, bindings, environment variables, secrets or database.

## Admin setup

Open Quizzes > Create quiz. Each quiz has exactly one school category (Primary School or Secondary School). Manage quiz titles and subject/category choices using the Add and Remove buttons beside their respective dropdowns. Entries used by existing quizzes cannot be deleted. School category choices are fixed. Create a separate quiz for the other school category. The Duplicate action creates an independent draft copy for convenience, not a shared paper.

Step 1: Quiz details, school category, start date, end date and duration. Result settings remain optional under a collapsible section.
Step 2: Questions, Word import and the answer key.
Step 3: Poster, official PDF letters, announcements, award images, prices and publishing.

Malaysia time is UTC+08:00. The quiz opens at 00:00 on its start date and closes at 00:00 on the day AFTER its end date (inclusive end date). No time-of-day or separate quiz registration settings are required. Students still need an account but can enter an open quiz directly. The individual attempt expires at the earlier of its configured duration or the quiz closing boundary. Existing active attempt deadlines are not extended by the upgrade.

The automatic state version 13 upgrade separates old group references by quiz ID and normalizes existing quiz schedules to full Malaysia calendar days. It preserves quiz IDs, papers, existing attempts, enrollments, orders, uploaded materials and shipment history. Existing general quizzes with no single school category remain available as legacy quizzes; select a single category the next time they are edited. Existing custom content is unchanged. No manual D1 migration SQL is required over V3.

## Reports & Results

Choose Student registrations, Quiz participation, Orders & payments or Shipping. The historical quiz sign-ups report appears only when there are historical records. Filter by applicable date range, status, keyword, quiz and school category. Historical school names are retained; new quiz attempts do not collect a separate school name or year/form because quiz registration is removed. Account data and participation counts are available in Student registrations. Expand More options for selected CSV export columns and historical school filtering. The preview uses a compact subset of columns by default; CSV includes all filtered records and selected columns. The answer review page remains available from the quiz participation report.

## Deploy

Cloudflare Pages build command: bash scripts/build.sh
Output directory: public
The generated public/_worker.js is included. No changes to Billplz, Resend, or other secrets are required. Generic courier CSV is still not confirmed official GDEX format.

## Changed files
- worker/app.js
- worker/index.js
- worker/style.css
- public/_worker.js
- scripts/competition-smoke.mjs
- scripts/v2-smoke.mjs
- scripts/v4-smoke.mjs (new)
- V4-UPDATE.md (new)

## Tests
Passed build, artifact validation, v4-smoke (independent quizzes, title/category management, date range, registration-free entry, reports, migration), competition-smoke (expiry/partial marks, shipping and media), Word import, and mock Resend/PDF smoke. HTML render checks are not a full browser visual test. Existing older pages-smoke and smoke scripts have a pre-existing assertion about partial submission documented in V3. Test the deployed preview with desktop and mobile browsers and test accounts before production.
