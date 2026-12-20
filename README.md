# NocoBase 3 documentation examples

Companion example projects for the [NocoBase 3 documentation](https://docs.nocobase.com/).

Build complete applications progressively alongside the documentation.

## Repository structure

```text
docs-examples-v3/
├── README.md
└── apps/
    ├── README.md
    └── <example-app>/
```

Each independently runnable application belongs in its own directory under `apps/`.
An application that spans several documentation chapters stays in one directory.
Its README maps each chapter to the relevant source files and verification steps.

Every example documents its supported versions, setup, configuration, startup,
and checks. Follow that example's README to run it; the repository root is not an
application or a pnpm workspace.

See [application conventions](apps/README.md).

## Examples

- [Database basics](apps/database-basics/README.MD): table creation, required defaults, incremental upgrades, and isolated migration/Seed tests.

- [Agents guide](apps/agents-guide/README.md): model conversations, business Skills, and Runner setup.

- [Pages, routes and navigation](apps/pages-routes-navigation/README.MD): page registration, overlays, report tabs, access control and plugin component overrides, with reproducible documentation screenshots.

- [Themes and styles](apps/themes-and-styles/README.md): semantic tokens, brand presets, appearance hooks and preference defaults in a product catalog.

- [Localization](apps/localization/README.MD): product translations, plural counts, formatting, saved language preferences, partial Japanese resources and plugin overrides.

- [Customer Directory](apps/customer-directory/README.md): real data requests, URL query state, submission recovery, permission changes, and pagination correction.

- [Client services](apps/client-business-services/README.MD): shared client operations, React subscriptions, list refresh, cancellation and resource cleanup in a product catalog.

- [Product Catalog](apps/product-catalog/README.md): HTTP Web routes, custom APIs, Repository reads, downloads, permissions and API documentation.

- [Order services](apps/order-services/README.md): reusable server services, real authorization, transactions, application commands and background confirmation jobs.

- [Customer Access](apps/customer-access/README.md): native authentication, independent business actions, owned-record and field policies, and scoped order reassignment.

- [Approvals: expense claim](apps/approvals-expense-claim/README.md): a Community approval package with tests, fictional demo people and documents, and reproducible screenshots for the approvals guide.

- [Server localization](apps/server-localization/README.md): report messages in request and recipient languages, real session preferences, plugin overrides and localized API errors.
