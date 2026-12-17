# ScholarQuest V5 — academic challenge website

## Deploy the complete project to GitHub and Cloudflare Pages

This archive includes the complete project, not a changed-file patch. Extract it first. Upload the files and folders **inside** the archive to the root of your existing private GitHub repository, preserving their paths. Do not upload the ZIP itself.

Cloudflare Pages settings:
- Production branch: `main` (or the branch used by your project).
- Framework preset: None.
- Build command: blank (the built `public/_worker.js` is included), or `npm run build`.
- Build output directory: `public`.
- Root directory: blank.
- D1 database binding: `DB` points to `scholarquest-db`.
- Keep the existing server-side secret `DEMO_ACCESS_CODE` (minimum 16 characters). The name is an internal Cloudflare setting; it does not appear as branding or text on the public website.

If this is an entirely new database, execute `schema.sql` in D1 Studio first. For an existing ScholarQuest database the supplied quiz is imported once on the next server request, and previous student, quiz and order records are preserved. No new D1 table or manual migration is needed.

After a successful production deployment:
- Public site: https://scholarquest.pages.dev/
- Owner login: https://scholarquest.pages.dev/admin

## Included quiz and owner authoring

The supplied document titled "KUIZ KENEGARAAN ONLINE – SEKOLAH RENDAH (100 SOALAN)" contains 50 actual questions. All 50 question texts, four options, and the bold answer key have been extracted and included in the server-only seed file `worker/kenegaraan.json`. The title shown on the site does not advertise a false question count.

The included quiz is published with initial sample availability (from the day before first installation through 30 days after). Change these dates and optional medal/certificate prices before launch.

Owner dashboard → Manage quizzes → Create quiz:
1. Set quiz title, subject, short description, duration and colour.
2. Choose Word file under Questions & answer key. The .docx format supports A., B., C., D. options within a question paragraph or consecutive option paragraphs. Bold the correct option. A question without exactly one bolded answer is flagged for manual selection.
3. Select Replace questions or Append questions and review the imported answer key. The Word file is parsed locally in the browser; saving sends the structured questions to the protected owner API. Questions can be added, removed, expanded and edited.
4. Set visibility to Draft or Published. Choose a start date and an end date; the end date is inclusive until midnight Malaysia time. The public/student catalogue hides drafts and expired quizzes, and never returns the end date in its API. Completed results remain in the student's history.
5. In Result settings, set marks per correct answer, result visibility and PDF permission. Default is overall marks + correct count only, with download allowed. Full answer review may be enabled intentionally by the owner (it reveals the answer key only after submission). Marks are fixed at attempt start; answer-review/download permission follows the current quiz settings.
6. Save quiz. The quiz can contain up to 200 questions. Each question has four options and one correct answer. All questions must be answered before submission.

## Student experience

Browse Home, News, Quizzes, About us and Contact without signing in. Choose an available quiz, register or log in. Progress is saved as answers are selected, and students can resume unfinished attempts while the quiz remains open. Submitting grades the attempt on the server and shows percentage, total marks, correct responses, completion date and duration. Default result mode never identifies individual answers as correct or incorrect, including in the PDF and student API.

Completed results remain accessible through My quiz history. Students can optionally order a medal and printed certificate, enter delivery information, complete payment, download a receipt, and track shipping. Owners can configure shipping fields, update shipment status, view participant history and export CSV reports.

## Configure Plannique Billplz sandbox

Cloudflare Pages → Settings → Variables and Secrets (Production):

| Name | Value |
| --- | --- |
| BILLPLZ_SANDBOX_KEY | Billplz sandbox API key (Secret) |
| BILLPLZ_SANDBOX_COLLECTION_ID | Sandbox collection ID |
| BILLPLZ_X_SIGNATURE_KEY | Sandbox X Signature key (Secret) |
| BILLPLZ_CALLBACK_URL | https://scholarquest.pages.dev/api/billplz/callback |

Redeploy after changing values. Checkout creates a sandbox bill when all four are configured; the callback verifies X Signature and reconciles with the bill API. Actual gateway payment channels depend on the sandbox account. When unconfigured, an explicitly identified test-payment simulation is available. No live funds are collected.

## Optional Google Sign-In

Configure Google OAuth web application with redirect URI https://scholarquest.pages.dev/api/google/callback, then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Production secrets and redeploy. Google button appears only with both values. Email/password registration already works; separate email verification/password reset and live email delivery are not connected.

## Project files and local testing

- `worker/index.js`: backend and migrations
- `worker/pages-gate.js`: authenticated owner/student sessions
- `worker/app.js`, `worker/style.css`, `worker/ui.html`: public website and portals
- `worker/importer.js`: local Word importer
- `worker/kenegaraan.json`: server-only question seed and answer key
- `public/assets/learning-hero.webp`: generated, optimized hero photograph
- `public/_worker.js`: compiled deployable Cloudflare Worker
- `schema.sql`, `drizzle/`: initial D1 table
- `scripts/`: build, local server, validation, smoke tests

Use Node 24+. `npm run dev` runs localhost-only SQLite preview with a local test owner code, or set DEMO_ACCESS_CODE. `npm run build` regenerates the compiled Worker; `npm run validate` verifies module loading; `node scripts/pages-smoke.mjs` tests registration, roles, scheduling, 50-question scoring, mark policy, PDF result, private answer keys, checkout, shipping, mock Billplz callbacks, migration, and frontend markup.

## Acceptance and production considerations

The package is ready for the requested full-flow testing; it is not an assertion that the live services are configured or production-ready. Use fictional student details while testing. Existing account and order data are preserved; new databases start with zero student/order records. The quiz includes sample availability and medal/certificate pricing. The client-specific delivery form has not yet been supplied; the owner can configure its fields.

The current backend stores a shared JSON state in D1 with optimistic concurrency, suitable for a controlled test. A large live student cohort requires normalized records, capacity and concurrency testing, security/abuse limits, account recovery, consent/privacy requirements, email delivery integration, and payment acceptance testing before collecting real student information or real payments. Google OAuth and actual Billplz sandbox calls require your credentials. Receipt/shipping notifications are recorded, not emailed, until an email provider is connected. Responsive CSS and frontend markup were validated, but visual browser acceptance testing still needs to be done on the deployed site.
