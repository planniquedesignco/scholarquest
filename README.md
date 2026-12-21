# ScholarQuest V10 — client presentation and separate workspaces

## Resend email integration (December 2026 update)

Set these Cloudflare Pages variables and redeploy:

- `RESEND_API_KEY` (Secret): a Resend sending-access API key.
- `EMAIL_FROM` (Text): e.g. `ScholarQuest <onboarding@resend.dev>` for restricted testing, then a mailbox on a verified sending domain.
- `OWNER_EMAIL` (Text): the owner inbox; while using the test sender, use the Resend account's own email address for both owner and test student.

Open Admin → Settings → Email history → Send test email. A Configured badge only means all three variables are present. Sent means Resend accepted the API request; use the Resend dashboard to confirm actual delivery. Failed rows contain a short diagnostic. Retry is available for new notification jobs within 23 hours of the initial send attempt (to remain inside Resend's 24-hour idempotency window); older preview-only records from previous builds are not automatically emailed. No automatic backlog replay or delivery webhook is enabled.

New registrations (including first Google sign-in), order placement, confirmed payment (student PDF receipt and owner notification), shipped/delivered updates, confirmed unpaid cancellations and new enquiries generate notification events. No new database binding or migration is required. Only confirmed payment sends a paid receipt. Sandbox messages remain clearly labelled. Email verification and forgotten-password recovery are not implemented by this update.

Local verification: `npm run build && npm run validate && node scripts/pages-smoke.mjs && node scripts/resend-smoke.mjs`. The Resend test uses mock API responses, not your API key. Before launch, verify real delivery in Cloudflare, configure a verified domain, and add registration/enquiry abuse controls and operational queue monitoring.


## Deploy this update over the supplied V9 repository

Extract the changed-files archive into the existing GitHub repository, preserving the directory paths. Replace only the included files and commit to the same branch. Keep the existing Cloudflare Pages build settings, D1 binding, database, credentials and Billplz sandbox variables. No SQL, new secret or database reset is needed. The rebuilt `public/_worker.js` is included when the Pages build command is blank.

## Two independently signed-in workspaces

- Student website: `https://scholarquest.pages.dev/` — public information, available quizzes, student registration/login, and a student-only portal. No owner login or dashboard link is shown here.
- Owner workspace: `https://scholarquest.pages.dev/admin` — separate administration sign-in and owner-only navigation. Existing owner credentials remain valid. Visit website opens the public site in another tab. The two sessions are independent, so you can show the student and owner journeys side by side.
- Old owner hash bookmarks redirect to `/admin`; student routes cannot render inside the owner entry. Backend role checks and separate signed role cookies continue to enforce access.

## Presentation checklist

1. Start with the public homepage, then explore About us, Quizzes, How it works, News and Contact.
2. Select an available quiz, create a new fictional student account, start the quiz, answer questions, pause and return to the catalogue. Resume it and check the saved progress/time. Review unanswered questions, then submit and download the result.
3. Choose the optional medal, fill delivery details, optionally save the address, proceed through the existing Billplz sandbox and return to the confirmation page. Review the receipt, order and tracking history under the student's account.
4. In a second browser tab, open /admin and sign in. Show subjects, create a draft quiz, import the supplied Word template or enter questions manually, set schedule, result visibility and prices, and publish when ready. The editor warns before discarding unsaved work.
5. Open student records and results, use the date filters, then review the paid order and update shipping/tracking. Switch back to the student tab and refresh to see the latest shipment event.
6. Check the public pages and both workspaces on a desktop and phone. On mobile the student gets a quick navigation bar (Home, Quizzes, Results, Orders, Account) outside the focused quiz/checkout flow. The owner uses a collapsible sidebar; opening either menu no longer rebuilds forms. Navigation arrows and controls are SVGs at every breakpoint.

## Validation and limits

The build, Worker validation, Word importer and automated end-to-end/local backend tests cover the student/owner boundaries, registration, quiz progress, scoring, result download, saved addresses, payment return/recovery, receipts, delivery history and administrative CRUD. The tests use a local database and mocked Billplz responses. Actual hosted sandbox payment, Google sign-in, email delivery and real-device visual acceptance still require testing in the deployed environment. The client-specific GDEX label/export format remains pending; no unverified carrier format was introduced.

---

# ScholarQuest V9 — checkout, Billplz return and order tracking

## Install over V8
Replace the included files at the same paths in the existing repository. Commit and push to the existing Cloudflare Pages branch. No new D1 table, SQL migration, Cloudflare binding or secret is required. Keep the current Billplz sandbox credentials and callback URL. The prebuilt public/_worker.js is included for projects using a blank build command.

## Student checkout and recovery
1. Submit a quiz, then select Purchase medal from the result. Enter delivery details, choose any optional certificate and a preferred payment method. The order summary shows the total in MYR.
2. Proceed to payment. The order is now persisted before creating a Billplz bill. With all existing Billplz sandbox variables configured, the browser goes straight to the hosted payment page. Billplz determines the actual available channels. The same pending order/bill is reused on retry. If bill preparation fails, My medal orders retains the pending order and a retry option.
3. After Billplz returns, a server-side navigation redirect opens the student's confirmation page. The legacy V8 /?order=... return also works. If the session expired, sign in again with the purchasing account; the return destination remains intact. The Google sign-in return is supported when configured.
4. The website verifies the saved bill ID, collection, amount and paid amount with the authenticated Billplz API, or confirms via the existing signed webhook. The redirect's paid flag is never trusted. Pending orders show a clear checking/pending state and a manual check option. A short bounded retry runs on the return page. Payment is not confirmed until the provider confirms it.
5. Once confirmed, the student sees Payment successful, order ID, paid total, receipt download, order history and delivery progress. They can visit My account → Medal orders / My medal orders at any time. If a verified bill has been deleted and remained unpaid, the cancelled order remains in history and a fresh order may be placed from the quiz result.

## Owner fulfilment
Open Medal orders → Manage. For pending sandbox bills, Check Billplz payment reconciles the same bill without a manual paid override. Once payment is verified, the owner can update Processing, Packed, Shipped and Delivered, optionally enter courier name and HTTPS tracking URL, and enter the tracking number when Shipped. Each change is recorded in the order timeline and notification log. The student views and copies the tracking number, follows the courier link (if supplied), reviews the ordered items and delivery details, and downloads the paid receipt. Orders remain associated with their original student and original delivery details.

## Test the deployed return flow
- If the earlier browser is still stuck at a Billplz return URL, refresh that same page after V9 deploys, or log in and open Medal orders. Do not pay a second time solely because the previous page was stuck.
- Use the existing sandbox and fictional contact/delivery data. Test paid, cancelled/failed payment, returning with an expired session, retrying a pending bill and receipt availability. Test the owner shipment updates and reload as the student to verify the status.
- No real payment is collected in sandbox. If the gateway is wholly unconfigured, the existing explicitly labelled simulation remains available; partial configuration does not silently permit simulated payment. Email delivery is configured using the Resend variables above; without them notification records remain previews.
- Local tests exercise controlled/mock Billplz responses, signed callbacks, concurrent retry, old/new return URLs, forged paid flags, ownership checks, amount verification, no duplicate receipt, confirmation startup, and the shipping record. Live sandbox credentials, browser rendering and actual email sending are not tested locally.

---

# ScholarQuest V8 — focused quiz experience, reporting and editorial tools

## Install over V7
Extract the changed-files ZIP into the existing repository root, replacing files at the same paths and keeping all other files. Commit and push to the same GitHub branch. Wait for the existing Cloudflare Pages deployment. The rebuilt public/_worker.js is included; keep the existing build settings, output directory public, D1 binding DB and secrets, including Billplz sandbox and owner access code. No manual SQL is needed: the V8 state migration and the new article-media tables are created automatically when required.

Student accounts, completed results and orders are preserved. Existing unfinished V7 attempts preserve their answers but restart elapsed time at zero because their earlier active time cannot be separated from time spent away. V8 records actual active time from this point forward. Existing student and owner session cookies are unchanged.

## Owner workflow
- Dashboard and relevant reports: select a From/To date (Malaysia time). Registration reports filter registration dates; results filter completion, withdrawal or start; orders filter creation dates; articles and enquiries filter their activity dates. CSV exports follow the relevant report filters.
- Subjects: add or remove categories. A category in use cannot be removed until its quizzes are moved to another category. Choose a subject from the dropdown in quiz editor.
- Questions: expand a question, use up/down arrows to reorder, add/remove answer options (2–8), and select exactly one correct answer. Save and publish with the existing schedule and marks settings.
- Word import: download the included template from Manage quizzes → Create quiz → Questions & answer key. Use .docx, up to 5 MB. Put the question first, then A. B. C. etc. in separate paragraphs (inline also supported). Apply actual Word bold formatting to the correct answer text only. Missing or multiple bold answers require manual review. Replace or append questions, review the imported key and save. Template path: public/assets/quiz-word-template.docx.
- Articles: click News & articles → Write article. Use blank lines for paragraphs, ### for headings, and consecutive lines beginning "- " for lists. Cover photo and short video are optional. Recommended cover 1600 × 900 px; video 1280 × 720 px up to 90 seconds. The owner editor resizes/re-encodes media before sending it to the backend for storage, validates content formats and applies upload limits (about 1.6 MB per image, 8 MB per video). Video conversion requires browser MediaRecorder support; already compatible MP4/WebM clips can be uploaded without re-encoding. Recent Chrome/Edge recommended for larger clips. Media uses separate D1 storage tables with byte-range support; no new bucket or settings. Published media is accessible to public visitors and students; drafts are owner-only. Replaced/deleted attachments are retained in storage but inaccessible publicly unless linked to another published article.

## Student workflow
- Quiz filters appear as a clean tab row. The quiz page displays a compact question navigator in groups of ten, with progress and an unanswered-question shortcut.
- Pause & exit saves progress and stops the elapsed timer; resume from Explore quizzes or My quiz history. Withdraw ends an attempt without a score and allows a fresh attempt while the quiz remains open. Time tracking uses server-side active segments; on abrupt disconnection it stops after a short heartbeat grace period (up to 30 seconds). The displayed timer tracks elapsed participation time, not a hard countdown deadline.
- Account: update full name, contact and optional delivery details; email registration can change password with the existing password. Google sign-in users manage passwords through Google. Saved information prefills checkout, with an explicit option to save the order address for next time; old orders retain their original delivery details.
- News & resources: students can read published articles from their account without signing out.

## Validation
Run npm run build, node scripts/pages-smoke.mjs, node scripts/import-smoke.mjs and npm run validate. Automated local tests cover prior flows plus V8 options, timer, withdrawal, profiles, media publishing permissions and Word parsing. Billplz is exercised with controlled sandbox responses, not live funds. Live desktop/mobile visual verification and browser video re-encoding should be checked after deployment. See the Resend setup above for email delivery; Google configuration is unchanged.

---

# ScholarQuest V7 — independent owner and student sign-in

Apply this changed-files update to the existing V6 repository. Replace the included files at the same paths, commit on the existing branch, and wait for Cloudflare Pages deployment. There is no database migration, new secret, binding or payment configuration required.

The public site now shows **Log in** and **Register** whenever no student is signed in. An owner may be signed in at the same time without changing these controls. After student login, the public header shows **My account**. Owner access is through /admin, not the public header or footer; the owner workspace's Visit website link opens a separate tab.

This release introduces separate secure role cookies. Previous V6 session cookies are intentionally no longer accepted; sign in once again after deployment. This does not delete or reset any account, quiz, attempt, order or delivery setting. Signing out of one workspace leaves the other session active.

## Test both flows in one browser

1. Open /admin and sign in with your existing owner code.
2. Click Visit website, or open / in another tab. The public header should show Log in and Register unless a student has already signed in.
3. Create a fictional student account using the Register page. Use a unique email and a password of at least eight characters. The new student is signed in automatically. Google registration is available only if OAuth is configured.
4. Open a quiz, answer and submit; confirm that the same registered learner appears in the owner dashboard. Refresh the dashboard to retrieve new records.
5. Sign out of the student account; the owner dashboard should remain signed in. Sign back in with the same student email and password to check saved history.

Regression tests: `npm run build`, `node scripts/pages-smoke.mjs`, `node scripts/import-smoke.mjs`, `npm run validate`. All tests pass using a local database and controlled sandbox responses. No live payment or Google account action was performed.

---

# ScholarQuest V6 — website and owner workspace update

## Update an existing V5 Cloudflare Pages deployment

1. Extract the V6 changed-files ZIP, preserving its folder structure. Replace the included files in the root of your existing ScholarQuest GitHub repository. Do not delete other files.
2. Commit and push to the same branch (usually main). Wait for the existing Cloudflare Pages project to deploy successfully.
3. Keep the existing D1 binding (`DB`), owner access and Billplz sandbox secret configuration. No SQL or database recreation is required. The V6 migration creates the article catalog on the first request and preserves existing student accounts, quizzes, attempts, orders, shipping fields and enquiry records. If a V5 owner deliberately deleted the supplied quiz it will not be restored.
4. Check the public home and each page, then sign in as the owner at /admin. See News & articles, Quiz results, Enquiries, Manage quizzes and Dashboard.
5. Owner can create, publish, unpublish and delete news articles; the preloaded learning/parent guides are editable. Drafts are excluded from the public API. Use Duplicate in Manage quizzes to create an unpublished copy, then review questions, pricing and schedule before publishing. The report export contains only the currently filtered results; dates are Malaysia dates and use completion date or start date for in-progress attempts.
6. Make a fictional student account to test the flow. Browse the quiz detail page, join, answer and submit, review/download marks, and optionally order a medal with the configured Billplz sandbox. The new student dashboard shows cumulative marks, correct responses, recent results and order status.

The payment environment is unchanged. Google Sign-In still requires OAuth settings; email notices send through Resend when configured. Do not use real student information or real payment funds in the sandbox. The owner's final shipping field format can be configured in Delivery form.

Validation: run `npm run build`, `node scripts/pages-smoke.mjs`, `node scripts/import-smoke.mjs`, `npm run validate`. The Billplz test uses a fake sandbox response to test bill creation and signed callback handling without real credentials or funds. Browser rendering requires a separate desktop/mobile check after deployment.

---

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
6. Save quiz. The quiz can contain up to 200 questions. Each question has two to eight options and one correct answer. All questions must be answered before submission.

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

Configure Google OAuth web application with redirect URI https://scholarquest.pages.dev/api/google/callback, then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Production secrets and redeploy. Google button appears only with both values. Email/password registration already works; separate email verification/password reset is not implemented; see Resend setup above for transactional email.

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

The current backend stores a shared JSON state in D1 with optimistic concurrency, suitable for a controlled test. A large live student cohort requires normalized records, capacity and concurrency testing, security/abuse limits, account recovery, consent/privacy requirements, email delivery integration, and payment acceptance testing before collecting real student information or real payments. Google OAuth and actual Billplz sandbox calls require your credentials. Receipt/shipping notifications are sent through Resend when configured, otherwise recorded as previews. Responsive CSS and frontend markup were validated, but visual browser acceptance testing still needs to be done on the deployed site.
