# Approvals: expense claim

An expense claim approval for NocoBase 3 approvals (`@nocobase/app-plugin-approvals`, with optional Pro screens from `@nocobase/app-plugin-approvals-pro`): a manager review, a finance review for claims above a threshold, and a copy to accounts payable. It also contains the scripts that create the fictional demo data and capture the screenshots used in the approvals documentation.

Corresponding documentation:

- [Approvals overview](https://docs.nocobase.com/manual/foundation/approvals/overview/), [Quick start](https://docs.nocobase.com/manual/foundation/approvals/quickstart/), [Start and handle approvals](https://docs.nocobase.com/manual/foundation/approvals/participate/), [Versions and delivery](https://docs.nocobase.com/manual/foundation/approvals/versions/), [Adjust flows in the designer](https://docs.nocobase.com/manual/foundation/approvals/designer/)
- [Approval files](https://docs.nocobase.com/core/using-plugins/approvals/files/) uses `approvals/expense-claim/` as its example; [Approval actions](https://docs.nocobase.com/core/using-plugins/approvals/actions/) shows the custom action captured by `capture-pro.cjs signer`.

## Contents

| Path | Purpose |
| --- | --- |
| `approvals/expense-claim/` | The approval package (first delivery: finance review above $1,000) with two test cases |
| `scripts/seed-users.sh` | Creates Alice Chen (applicant), Mike Brown (manager), Fiona Garcia (finance) and Carol Davis (accounts payable) |
| `scripts/raise-threshold.mjs` | Turns the package into its second delivery: finance review above $1,500 |
| `scripts/demo-data.cjs` | Enables V1, starts five claims and a draft, approves and returns them, and captures the start form, the waiting list, the handler's detail and the return dialog; on Pro it also confirms and captures the Enable V1 dialog |
| `scripts/capture.cjs` | Captures the remaining Community screenshots, including the version history with V2 as a draft |
| `scripts/capture-pro.cjs` | Pro only. `people`: transfer dialog and approval delegation; `design`: the designer, node actions, Git deliveries, comparison and Use this version; `signer`: a new claim, the More menu, the add-signer dialog and the example plugin's Ask for feedback / Reply to question |

Screenshots are 1440×900 at device scale 2 (2880×1800), English interface, `America/New_York` time zone.

## Prerequisites

- Node.js 24 and pnpm 11.
- A NocoBase 3 application with the approvals plugin registered (`pnpm nocobase plugin register approvals`). Until `@nocobase/app-plugin-approvals` is published, use a local application from a nocobase/nocobase checkout: `node scripts/dev-local.mjs refresh default`, then register the plugin in `local/default`.
- Tested with nocobase/nocobase at `71ec8e5` (application `v3.0.0-beta.10`), SQLite, a fresh database.
- A Chromium for Playwright. Run `pnpm exec playwright install chromium`, or point `CHROMIUM_PATH` at an existing Chromium.

## Run

The people must exist before the approval is imported, because `env.json` names them by username.

1. Start the application with the approvals directory absent, so that nothing is imported yet.
2. Install this kit and create the people (the administrator is the one created when the application was installed):

   ```bash
   pnpm install
   export APP_URL=http://127.0.0.1:13000 ADMIN_EMAIL=<admin email> ADMIN_PASSWORD=<admin password>
   sh scripts/seed-users.sh
   ```

3. Copy `approvals/expense-claim` into the application's `approvals/` directory, run the tests and restart the application. The startup log reports `An approval was imported` with `versionNo: 1`.

   ```bash
   pnpm nocobase approvals check approvals/expense-claim --offline
   pnpm nocobase approvals test approvals/expense-claim
   ```

4. Create the demo data: `pnpm demo` (from this kit, with the variables above).
5. Make the second delivery and restart the application. The log reports `versionNo: 2` with `activated: false`: V2 is a candidate that waits for a person.

   ```bash
   node scripts/raise-threshold.mjs <application>/approvals/expense-claim
   ```

6. Capture the remaining screenshots: `pnpm capture`. All 15 images are written to `screenshots/`.

### Pro screenshots

The Pro screens need an application with `@nocobase/app-plugin-approvals-pro`, and for Ask for feedback the example plugin `@nocobase/app-plugin-approval-flows-example`. In a nocobase/nocobase3-pro checkout, `pnpm dev:approval` builds such an application in `local/approval` (port 15363, base path `/main`); start it with `APP_SAMPLE_DATA=false` so the example plugin adds no sample documents, and set `APP_URL` to the application's address. Then:

1. Run steps 1–4 above. `pnpm demo` also confirms Pro's Enable V1 dialog with **Also enable this approval flow** checked.
2. `node scripts/capture-pro.cjs people`
3. Make the second delivery and restart (step 5).
4. `node scripts/capture-pro.cjs design`: switches on Ask for feedback and Adding signers for finance review in the V2 designer, captures the designer and version screens, and uses V2.
5. `node scripts/capture-pro.cjs signer`

The delegation created in `people` starts the next day, so it does not change who handles today's claims.

## Verified

On 2026-12-20, against a fresh SQLite database of the local application above: `approvals check --offline` and `approvals test` passed for both deliveries (2 of 2 cases), V1 imported as the current version, V2 imported as a draft candidate, and both scripts ran end to end and produced the 15 screenshots used in the documentation.

On 2026-12-21, the Pro sequence above ran end to end on nocobase/nocobase3-pro `develop` `06c775f9a` (`vendor/nocobase3` at nocobase/nocobase `v3` `30fd3fe9ea2`, application `v3.0.0-beta.11`, SQLite, fresh database) and produced the 17 Pro screenshots used in the documentation; check and test passed for both deliveries there too. The online Agent generating a candidate is not covered: it needs a configured chat model service.
