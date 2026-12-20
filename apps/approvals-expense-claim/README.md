# Approvals: expense claim

An expense claim approval for the Community edition of NocoBase 3 approvals (`@nocobase/app-plugin-approvals`): a manager review, a finance review for claims above a threshold, and a copy to accounts payable. It also contains the scripts that create the fictional demo data and capture the screenshots used in the approvals documentation.

Corresponding documentation:

- [Approvals overview](https://docs.nocobase.com/manual/foundation/approvals/), [Quick start](https://docs.nocobase.com/manual/foundation/approvals/quickstart/), [Start and handle approvals](https://docs.nocobase.com/manual/foundation/approvals/participate/), [Versions and delivery](https://docs.nocobase.com/manual/foundation/approvals/versions/)
- [Approval files](https://docs.nocobase.com/core/using-plugins/approvals/files/) uses `approvals/expense-claim/` as its example.

## Contents

| Path | Purpose |
| --- | --- |
| `approvals/expense-claim/` | The approval package (first delivery: finance review above $1,000) with two test cases |
| `scripts/seed-users.sh` | Creates Alice Chen (applicant), Mike Brown (manager), Fiona Garcia (finance) and Carol Davis (accounts payable) |
| `scripts/raise-threshold.mjs` | Turns the package into its second delivery: finance review above $1,500 |
| `scripts/demo-data.cjs` | Enables V1, starts five claims and a draft, approves and returns them, and captures the start form, the waiting list, the handler's detail and the return dialog |
| `scripts/capture.cjs` | Captures the remaining screenshots, including the version history with V2 as a draft |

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

## Verified

On 2026-12-20, against a fresh SQLite database of the local application above: `approvals check --offline` and `approvals test` passed for both deliveries (2 of 2 cases), V1 imported as the current version, V2 imported as a draft candidate, and both scripts ran end to end and produced the 15 screenshots used in the documentation. The Pro designer, online Agent, delegation and Git deliveries pages are not covered: they need the commercial `@nocobase/app-plugin-approvals-pro`.
