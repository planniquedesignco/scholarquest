# ScholarQuest — Cloudflare Pages demo (V2)

This is the existing ScholarQuest demo converted to the same GitHub + Cloudflare Pages workflow as Plannique's other websites. Unlike a static website, it also uses D1 for persistent data.

## 1. Prepare the D1 database
Open the existing `scholarquest-db` database, select **Console**, paste the complete contents of `schema.sql` into the SQL console, and execute it. This creates the portal_state table without overwriting an existing table.

## 2. Upload to GitHub
Unzip this archive. Upload the files **inside** the extracted folder, including the entire `public` directory, to the root of the private `scholarquest` GitHub repository. Do not upload the ZIP itself. The required prebuilt files in public/ are included, so no local build is necessary. No credentials belong in the repository.

## 3. Create a Pages project
In Cloudflare → Workers & Pages → Create application → Pages → Connect to Git / Import an existing Git repository. Select the scholarquest repository. Choose production branch main (or your actual branch), framework preset None, leave Build command blank, Build output directory public, leave Root directory blank. Deploy.

## 4. Connect the database and protect the demo
In the Pages project Settings → Bindings, add D1 database, name the variable exactly DB, select scholarquest-db. Under Variables and Secrets, add a **Secret** named DEMO_ACCESS_CODE. Choose a strong randomly generated passphrase with at least 16 characters. Set both for Production (and only for Preview if you intend to use preview deployments). Redeploy. No database UUID needs to go into your GitHub files.

The demo automatically denies access to all data and APIs before the secret and DB binding are configured. After deploying, the Pages link opens a private demo access page. The shared code lets the owner demonstrate both student and admin views; share only with trusted demonstration visitors. A session lasts eight hours; rotating the secret invalidates sessions. Use only fictional records, never real student information. Production requires independent student/admin login, authorization and additional security work.

## 5. Optional Billplz sandbox
The initial checkout is simulated, no real charges or actual emails. For sandbox integration, set the following server-side secrets/values in Cloudflare, then redeploy:
- BILLPLZ_SANDBOX_KEY
- BILLPLZ_SANDBOX_COLLECTION_ID
- BILLPLZ_X_SIGNATURE_KEY
- BILLPLZ_CALLBACK_URL (your deployed Pages URL followed by /api/billplz/callback)
The callback verifies the Billplz signature and reconciles against the authenticated sandbox bill API; the private demo gate excludes only this signed endpoint. Test gateway methods, callbacks and return flows before enabling any actual payments. Availability of individual payment methods depends on gateway account settings. No production environment or live funds are enabled.

## Local demo / editing
The package includes the editable source under worker/ and prebuilt Pages Worker under public/_worker.js.
- Node 24+: npm run dev — run localhost-only SQLite demo without the hosted access gate.
- npm run build — regenerate public/_worker.js and local output after source edits; upload the updated public/_worker.js whenever source changes.
- npm run validate — verify the worker module.
- node scripts/smoke.mjs && node scripts/pages-smoke.mjs — after build, test core flow and hosted access protection.

## Limitations
The demo uses fictional sample accounts, shared access code, simulated Google/email profile creation, notification previews only, sample prices and subjects. It does not implement production student identity verification or independent administrator authorization. No live email or payment provider was connected/tested. The demo results PDF uses Latin-font encoding. The Pages target uses advanced-mode _worker.js and dashboard D1 binding (no build command needed).
