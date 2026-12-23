# Approvals: expense claim

A NocoBase 3 Community application with an expense claim approval (`@nocobase/app-plugin-approvals`): a manager review, a finance review for claims over $1,000 and a copy to accounts payable. On the finance step, the reviewer can ask an earlier reviewer for more information, and that person answers from the document. These two custom actions are application code written against the plugin's public API. The application also contains the scripts that create the fictional demo data and capture the screenshots used in the approvals documentation.

Corresponding documentation:

- [Approval actions](https://docs.nocobase.com/core/using-plugins/approvals/actions/) ([中文](https://docs.nocobase.com/zh-CN/core/using-plugins/approvals/actions/)): the custom actions in this application.
- [Approval files](https://docs.nocobase.com/core/using-plugins/approvals/files/): uses `approvals/expense-claim/` as its example.
- [Quick start](https://docs.nocobase.com/manual/foundation/approvals/quickstart/), [Start and handle approvals](https://docs.nocobase.com/manual/foundation/approvals/participate/) and [Versions and delivery](https://docs.nocobase.com/manual/foundation/approvals/versions/): their Community screenshots come from this application.

## Code map

| Path                                                       | Purpose                                                                                                                                                                                                          |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `approvals/expense-claim/`                                 | The approval package. `flow.json` turns on `expense.requestInfo` for Finance review under `actions.extensions`; `env.json` assigns Mike, Fiona and Carol by username                                             |
| `approvals/expense-claim/tests/route/`                     | Package tests: the two routes and `request-info.test.json`, which runs both custom actions and checks the notifications                                                                                          |
| `server/providers/expense-feedback.ts`                     | Registers the actions `expense.requestInfo` (task action, on the finance reviewer's pending task) and `expense.answerInfo` (document action that shares the first one's switch), and the two notification events |
| `server/providers/index.ts`                                | Adds that provider to the application                                                                                                                                                                            |
| `client/approvals/expense-feedback.ts`                     | Registers the two buttons: Request info in the task's More menu, Answer request in the document header                                                                                                           |
| `client/approvals/expense-feedback-forms.tsx`              | Their forms (a choice from the server plus a comment) and the activity line                                                                                                                                      |
| `client/service-provider.ts`                               | Registers the buttons when the client starts                                                                                                                                                                     |
| `server/config/index.ts`                                   | Declares the `approvals` configuration section with `defineApprovalsConfig()`                                                                                                                                    |
| `server/plugins.ts`, `client/plugins.ts`, `cli/plugins.ts` | The approvals plugin registration written by `pnpm nocobase plugin register approvals`                                                                                                                           |
| `scripts/seed-users.sh`                                    | Creates Alice Chen (applicant), Mike Brown (manager), Fiona Garcia (finance) and Carol Davis (accounts payable)                                                                                                  |
| `scripts/demo-data.cjs`                                    | Enables V1, starts five claims and a draft, approves and returns them, and captures the screens that need a claim mid-flow                                                                                       |
| `scripts/request-info.cjs`                                 | Runs Request info and Answer request in the browser and captures them                                                                                                                                            |
| `scripts/raise-threshold.mjs`                              | Turns the package into its second delivery: finance review over $1,500                                                                                                                                           |
| `scripts/capture.cjs`                                      | Captures the remaining screens, including the version history with V2 as a candidate                                                                                                                             |
| `scripts/capture-pro.cjs`                                  | With Approvals Pro registered (see below): captures the designer, versions, transfer, add-signer and delegation screens                                                                                          |

Everything else is the Default application template (`@nocobase/app-template-default` 3.0.0-beta.11).

## Requirements

- Node.js 24 and pnpm 11.
- The lockfile resolves `@nocobase/app-plugin-approvals` 3.0.0-beta.1 and `@nocobase/app-server` 5.0.0-beta.25 from npm. No commercial plugin is needed.
- SQLite is the tested setup, not a requirement.
- For the scripts, a Chromium for Playwright: `pnpm exec playwright install chromium`, or set `CHROMIUM_PATH` to an existing Chromium.

## Set up and run

Run these commands from `apps/approvals-expense-claim`. The people must exist before the approval is imported, because `env.json` names them by username, so the first start skips the import.

1. Install and configure:

   ```bash
   pnpm install --frozen-lockfile
   pnpm nocobase config init --dialect sqlite
   pnpm nocobase config check
   ```

   `config init` also moves the SQLite driver into `dependencies` in `package.json`; leave that change out of commits to this repository.

2. Start once without importing approvals, and create the people with the first administrator from `config.yml` (`users.initialAdmin`). Use the address `pnpm dev` prints, without the `/main/` path:

   ```bash
   APPROVALS_IMPORT=false pnpm dev
   # in another terminal
   export APP_URL=http://127.0.0.1:13000 ADMIN_EMAIL=admin@nocobase.com ADMIN_PASSWORD=admin123
   sh scripts/seed-users.sh
   ```

   The demo people sign in with `<username>@example.com` and the password `Demo12345!` (override it with `DEMO_PASSWORD`).

3. Stop the server and start it normally. The log reports `An approval was imported` with `versionNo: 1`, `unknownUsers: []` and `missing: []`.

   ```bash
   pnpm dev
   ```

4. Check and test the package:

   ```bash
   pnpm nocobase approvals check approvals/expense-claim --offline
   pnpm nocobase approvals check approvals/expense-claim
   pnpm nocobase approvals test approvals/expense-claim
   ```

   The online check confirms that the running application provides `expense.requestInfo`. The test reports `3 executed (3 passed, 0 failed)`.

5. Enable V1 and try the custom actions. Either do it by hand — as the administrator open **System settings → Approvals → Expense claim** and select **Enable**, then submit a claim over $1,000 as Alice, approve it as Mike, and as Fiona open it and choose **More → Request info** — or run the scripts with the variables from step 2:

   ```bash
   mkdir -p screenshots
   node scripts/demo-data.cjs
   node scripts/request-info.cjs
   ```

   Mike then sees **Answer request** in the document header and gets a notification in the inbox; Fiona gets one when he answers. Both entries appear in the document's activity.

6. Optional, for the version screenshots: make the second delivery, restart `pnpm dev` (the log reports `versionNo: 2` with `activated: false`) and capture the rest. Then restore the package with `git checkout -- approvals`.

   ```bash
   node scripts/raise-threshold.mjs approvals/expense-claim
   node scripts/capture.cjs
   ```

Screenshots are written to `screenshots/` at 1440×900, device scale 2, English interface, `America/New_York` time zone.

## Optional: the Pro screens

The application itself stays a Community application. To reproduce the Professional screenshots, work in a copy of it, with a commercial license and the [commercial package registry](https://docs.nocobase.com/core/developing-apps/overview/#configure-the-commercial-package-registry) configured. Do not commit these changes here.

1. Add the designer's editor packages and register both plugins:

   ```bash
   pnpm add @codemirror/commands @codemirror/lang-javascript @codemirror/lang-json @codemirror/language @codemirror/merge @codemirror/search @codemirror/state @codemirror/view @lezer/highlight
   pnpm nocobase plugin register approvals approvals-pro
   ```

2. In `server/config/index.ts`, replace `defineApprovalsConfig` from `@nocobase/app-plugin-approvals/server` with `defineApprovalsProConfig` from `@nocobase/app-plugin-approvals-pro/server`. In `package.json`, set `nocobase.edition` to `"pro"` so the sidebar shows the Pro badge.
3. On a fresh database, create the people and import V1 as in steps 2 and 3 above, then run:

   ```bash
   mkdir -p screenshots
   node scripts/demo-data.cjs
   node scripts/capture-pro.cjs people
   node scripts/raise-threshold.mjs approvals/expense-claim
   # restart pnpm dev: V2 is imported as a candidate
   node scripts/capture-pro.cjs design
   node scripts/capture-pro.cjs signer
   ```

   `design` edits V2 online (it turns on Adding signers for Finance review) and then uses it.

## Verified

On 2026-12-21, from a fresh SQLite database on Linux with Node.js 24.21.0 and pnpm 11.28.5, following the steps above: the first start skipped the import, `seed-users.sh` created the four people, the restart imported V1 with every person resolved, the offline and online checks reported no problems, `approvals test` passed 3 of 3 cases, `demo-data.cjs`, `request-info.cjs` and `capture.cjs` ran end to end, and V2 imported as a candidate after `raise-threshold.mjs`, where the tests passed again. `pnpm typecheck` passed.

The Pro steps were run the same day from a copy of this directory with `@nocobase/app-plugin-approvals-pro` 3.0.0-beta.0 from the commercial registry: `config check`, `pnpm typecheck` and `pnpm build` passed, `approvals check` reported no problems, `approvals test` passed 3 of 3 cases, and `capture-pro.cjs` ran end to end on a fresh database.

Not covered: delivery through email or other channels than the in-app inbox, and running a production build.
