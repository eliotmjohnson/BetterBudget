# Better Budget

Better Budget is a mobile-first household budgeting PWA with eager updates, exact-cent accounting, month-specific plans, income tracking, split transactions, historical carryover, and a PostgreSQL-ready backend.

It is designed for one household using one shared owner login. The default development workflow needs no external database: Next.js automatically migrates and seeds a file-persistent PGlite database. The same application can run against PostgreSQL locally or through the provider-neutral Docker image.

## Documentation map

This README is the human setup and operations manual: prerequisites, quick
start, environment variables, database workflows, deployment, troubleshooting,
and package scripts.

`AGENTS.md` is the engineering contract for anyone — person or coding agent —
changing application code, and it names these on-demand references:

| Topic                                        | File                                   |
| -------------------------------------------- | -------------------------------------- |
| Implemented product capabilities             | `docs/agents/product.md`               |
| Layout, motion, gesture, and sheet contracts | `docs/agents/design.md`                |
| Mutation lifecycle and optimistic rules      | `docs/agents/persistence.md`           |
| Better Buddy server and prompt rules         | `docs/agents/better-buddy.md`          |
| Bill reminders, push, and the service worker | `docs/agents/bill-reminders.md`        |
| Deployment model and host contracts          | `docs/agents/deployment.md`            |
| Formatting, size budgets, and major releases | `docs/agents/conventions.md`           |
| Live AWS resources, operations, and rollback | `docs/aws/ec2-cloudfront-migration.md` |

When behavior changes, update whichever file actually documents it rather than
restating it in both.

## Current status

Version 1 implements the complete product foundation: month-scoped budgets with
notes and navigation, household category and budget-item definitions with
per-month plans, month copying and clearing, budget resets, planned amounts with
forward-looking carryover, expense and refund transactions with exact splits,
expected and received income, searchable and filterable transaction history,
URL-backed budget-item and income-source details, a Settings organizer, and a
Settings JSON backup export with merge or replace import.

Underneath that: optimistic updates with idempotent mutation retries, conflict
detection, isolated rollback, and offline feedback; Better Auth email/password
sessions with public signup disabled; a mobile bottom navigation, desktop side
navigation, and responsive summary rail; and PGlite, PostgreSQL, and Docker
development paths.

Version 5 adds Better Buddy, an optional in-app budget assistant driven by Claude.
Version 6 adds Move money, fill-from-Left-to-budget, calculator math, a
long run of mobile and desktop interface polish, and, in 6.12.0, push bill
reminders.

`docs/agents/product.md` holds the complete implemented-capability inventory.
Approved design references live in [`docs/design`](./docs/design).

## Version 6 interface release

Version `6.0.0` rolls up everything shipped since `5.0.0`: new budgeting tools,
a reworked desktop layout, and a long run of iOS polish. It changes no API,
data, authentication, or deployment contract; the major number marks the
release rather than an incompatibility.

**Budgeting:**

- **Move money** between budget items from a Budget row's swipe action, as a
  planned-amount move or a paired transfer of what's remaining.
- **Fill** a planned amount with what's left to budget, or take back an
  overage, from a chip on the Budget row and in the line-item detail; a
  transaction split can likewise fill with what's left.
- **Calculator math** in every money field, such as `$120.00 + 5`, with
  exact cents and an operator bar above the iOS number pad.
- **Halloween mode**, a purple theme with pumpkins, ghosts, bunting, witch hats, and a countdown, turned on per device in Settings from October 1 through October 31. It shares Christmas mode's cookie and resets each season.
- **Christmas mode**, a theme with snow, trees, lights, Santa hats, and a countdown, turned on per device in Settings from November 1 through January 1. The choice is stored in the `better-budget-holiday-v1` cookie and resets each season.
- A **touch-and-hold menu** on transactions with Edit, Duplicate, and Delete.
- Items with carryover on show the logo coin at the end of their progress bar.
- **Bill reminders**: turn on **Bill reminder** in a line item's detail, pick
  the day it's due each month and how early to hear about it, and optionally
  move this month's due day. Each device that turned on **Settings →
  Notifications** gets a push the morning the reminder day arrives (the first
  check after 9 AM Central, usually by 9:30), and another the day after the due
  date if no expense was recorded on the item. Bill rows show "Due the 15th"
  after the name.

**Budget page and navigation:**

- On phones, a **Left to budget strip** docks under the header as the summary
  card scrolls away, with a compact Planned/Remaining switch, and a floating
  add button appears once the page's own add button scrolls away.
- The line-item detail docks a remaining-this-month strip under its collapsing
  header.
- Budget-row swipe actions fan out like iOS, and drag reordering is smoother.
- The month picker hangs from the header, and the month actions button is a
  calendar with a gear, shown the same way on every page.
- **Desktop** shows Planned, Spent, and Available side by side from 1100 px,
  and the summary rail leads with Add transaction and lists recent
  transactions that open for editing.
- The installed iOS app runs edge to edge, with a landscape layout for phones taller than 402 pt on their side and a prompt to turn shorter ones upright.

**Sheets and fields:**

- Fields no longer slide the page when focused, and sheets make room for the
  keyboard without jumping. Sheets have no close button: swipe down, tap
  outside, or press Escape. They dim the page slightly, close smoothly, and
  return focus to whatever opened them.
- On Add and Edit transaction, the Expense/Income selector is a compact
  rounded-square bar fixed in the header, and Income turns it and the submit buttons
  green.
- The Add transaction sheet starts a fresh draft each time it opens.
- The Record income date field stays inside its sheet on iPhone.

**Better Buddy and reliability:**

- Better Buddy explains a failed reply and offers Try again. Throw him and he
  can topple over, or beam him up to his spaceship to turn him off, with Undo.
  His chat now fits the keyboard and scrolls like every other sheet.
- A save that finally fails shows a persistent toast with Retry instead of
  vanishing, sheets keep their drafts when a save is refused offline, and a
  slow save no longer disappears while a refresh is in flight.

**Migrations:** none. There is no schema, environment-variable,
authentication, or infrastructure change, and a push to `main` deploys it like
any other release.

**Compatibility:** every Version 1 product boundary and every Version 2–5
deployment and assistant rule is unchanged.

## Version 5 assistant release

Version `5.0.0` adds Better Buddy, a budget assistant: a floating robot button
on every authenticated page that opens a chat. The person asks about their budget in
plain language or describes a change, and the assistant reads the month or
commits the change through the same validated mutation service the interface
uses. Every existing flow, the database schema, and the authentication model
are unchanged.

**What it does:**

- Answers questions about the household's budget: planned, spent, available,
  carry-in, left to budget, expected and received income, transactions, and the
  month note, for any month.
- Answers averages, totals, trends, and over-planned questions across up to 24
  months with exact server-computed figures, for one item, one category, or the
  whole budget. Over planned counts expenses alone; income into an item is
  reported separately.
- Sets planned amounts and carryover; adds, edits, and deletes expense and
  income transactions (refunds in the data model), including exact splits; adds, edits, and deletes expected-income sources,
  including whether each is one-time (deleting a source deletes its received income with it); records, corrects, and deletes received income; adds and renames categories and items; and writes the
  month note.
- Declines anything unrelated to Better Budget, and declines archiving,
  deleting definitions, copying, clearing, or resetting a month, reordering,
  and backups, pointing to where the person can do those
  themselves.
- Knows which items are bills, their due day, any this-month day, and the
  reminder timing, so it can answer "when is rent due?". It can't turn
  reminders on or change them; asked to, it points to the item's **Bill
  reminder** row and **Settings → Notifications**.
- Holds context for one conversation only. The conversation lives in the
  browser's memory; **New chat** or a reload starts over, and nothing is stored
  on the server.

- Remembers where you leave him separately for the folded iPhone Duo, the phone
  layout, and the wide layout (computer, large iPad, or a phone on its side).
- Can be turned off per device with the **Better Buddy** switch in Settings,
  stored in the `better-budget-assistant-v1` cookie like the default amount
  view. It is on by default wherever the server has a key.

**Cost design:** the assistant uses Claude Haiku 5.5, the cheapest current
model, with extended thinking off and a 4,096-token reply cap. A reply that
reaches the cap logs a warning and ends with a note asking the person to check
the budget and continue, and any tool call it cut off is never run. The system
prompt and the sixteen tool definitions form a frozen prefix of roughly 7,000
tokens, well above Haiku 5.5's 512-token minimum cacheable prefix, so
it is written to the prompt cache once and then read at a tenth of the input
price. A second cache breakpoint follows the growing conversation. Tools return
compact text rather than snapshot JSON, and items, categories, and income
sources are referenced by name rather than by UUID. Expect roughly $0.0003 to
$0.001 per message. A turn makes at most six model calls, a conversation holds
at most twenty messages, and each household may start at most forty turns in
any ten minutes. Set a monthly spend limit on the Anthropic Console as well.

**Claude API failures:** the SDK retries rate limits, overloads, server errors,
and dropped connections twice before a call fails. A failed call is logged as
`[assistant] Claude API error` with its status, error type, request ID, and
message, and the chat shows one of three replies: a 429 says the assistant is
busy; a rejected key, a permission error, or an exhausted credit balance (a
`billing_error`, or a 400 whose message names the credit balance) says the
Claude account needs attention, because retrying cannot fix it; anything else
says the assistant could not be reached. A turn has a 25-second deadline shared
by every model call and retry. It must stay below the CloudFront origin read
timeout (30 seconds on the live distribution) and the browser's 35-second
request timeout, or CloudFront answers 504 while the server keeps working and
committing changes after the chat has given up. A failed reply offers **Try
again** while it is the latest message and the failure was `unavailable` or
`rate_limited`; it resends the same message without repeating it in the
transcript. When a call fails after a tool has already committed a change in that turn,
the turn succeeds with a reply saying it was cut off, so the client still
refreshes the changed months and the conversation keeps the tool calls it made.

**Required configuration and migration:**

- The assistant is off unless `ANTHROPIC_API_KEY` is set. Without it, the
  floating button is not rendered and `/api/assistant` answers `unavailable`.
  Production startup rejects a placeholder key but accepts an absent one.
- In production the key is the optional `anthropic_api_key` field of the
  existing Secrets Manager entry. `scripts/aws/bootstrap-ec2.sh` reads it, so
  the updated host script must be installed over Systems Manager before the key
  reaches the container.
- The application container must be able to reach `api.anthropic.com` over
  HTTPS. The production host has no public IPv4 address and no NAT, so the
  updated host script gives the `better-budget` Docker network IPv6 with NAT,
  after first keeping the host's router-advertised IPv6 route alive with
  forwarding on. `docs/agents/deployment.md` records the order and why.
- Using the assistant sends the relevant budget data (names, amounts, dates,
  merchants, and notes) to Anthropic's API.

**Retained boundaries:**

- Every Version 1 non-goal still stands. The assistant is conversational only:
  it sends no notifications, keeps no memory between conversations, and adds no
  automation, import, or bank connection.
- Assistant writes are server-confirmed rather than optimistic, and each one
  carries a fresh `clientMutationId` and the `expectedVersion` read from the
  server immediately before it, so every financial invariant, idempotency rule,
  and conflict check applies unchanged.
- Every Version 2, 3, and 4 deployment rule is unchanged.

## Version 4 deployment release

Version `4.0.0` kept the Version 1 budgeting product and database model while
moving the production host from an x86_64 `t3a.micro` to an arm64 `t4g.nano`.
The application source is unchanged. Nothing in the dependency tree blocked the
port: both container base images are pinned to multi-platform manifest digests,
every native npm package is build-time only and publishes `linux-arm64` builds,
PGlite is WebAssembly, and `pg` is pure JavaScript.

**What changed:**

- GitHub Actions builds `linux/arm64` only, natively on a GitHub-hosted
  `ubuntu-24.04-arm` runner. `linux/amd64` is no longer built, because no host
  can run it.
- `scripts/aws/bootstrap-ec2.sh` resizes both containers for 512 MiB of RAM.
  PostgreSQL drops to `shared_buffers=32MB`, `max_connections=10`, and a 192 MiB
  container limit. The application container gains a 320 MiB limit and a 256 MiB
  V8 old-space limit, having previously had no limit at all. journald is capped
  and `vm.swappiness` is raised to 80. The 2 GiB swap file is unchanged.
- The deployment helper prunes dangling images before pulling, because
  decompressing a new image beside a running container is the memory peak of the
  whole deployment.
- The deployment helper refuses an image whose architecture does not match the
  host, before it writes the image tag or restarts anything. A wrong-architecture
  image pulls successfully and only fails when the container execs.
- The ECR repository has a lifecycle policy. It expires untagged images after a
  day, keeps the two most recent owner-bootstrap images, and keeps the twenty
  most recent overall.
- `better-budget-metrics.timer` publishes available memory, root-volume usage,
  and a database `select 1` result to CloudWatch every five minutes, with an
  alarm on each. No CloudWatch agent is installed; a resident agent would cost a
  quarter of what a 512 MiB host has spare. Every alarm emails through the
  `better-budget-alarms` SNS topic on both failure and recovery.
- The instance uses Unlimited CPU credits. Standard credits throttle a
  `t4g.nano` partway through a deployment and roll back a working image.
- The existing production data was not migrated. The new cluster started empty
  and the owner was recreated from the secret.

**Retained boundaries and superseded guidance:**

- Every Version 3 database, TLS, IPv6, and backup rule is unchanged. The
  replacement host carries the same `Backup=daily` volume tag and the same
  seven-day snapshot retention.
- Deployment still requires exactly one _running_ instance carrying both
  production tags, which is why the outgoing host is stopped rather than left
  running during a cutover.
- A fresh host pulls the seed image tag in `bootstrap_host()` before any
  deployment runs, so that tag must name a commit whose image includes an arm64
  manifest.
- Every Version 1 non-goal still stands.

The migration completed on September 11, 2026, taking the monthly bill from
about $8.80 to about $4.75.

## Version 3 deployment release

Version `3.0.0` kept the Version 1 budgeting product and database model while
moving the database off Amazon RDS. PostgreSQL 17 now runs as a second container
on the same EC2 host that serves the application, with its data directory on the
host's EBS root volume and a private Docker network between the two containers.
The only application-source change is a guard in `src/db/index.ts` that never runs the development seed during owner bootstrap, regardless of `NODE_ENV`.

This was a cost decision. RDS was about $20 of a $26.78 monthly bill — instance,
storage, a billed public IPv4 address, and backups — for a few megabytes of
single-household data. The co-located container adds nothing to the bill, which
now runs around $9 per month including daily snapshots.

**Breaking changes and required migration:**

- The production Secrets Manager entry gained `postgres_password`,
  `postgres_server_cert`, and `postgres_server_key`, and its `database_url` and
  `database_ssl_ca` were replaced. It now holds eight fields, six of which are
  read at runtime; a deployment missing any of those six will not start.
- `DATABASE_SSL_CA` is now a private certificate authority generated for the
  deployment rather than the Amazon RDS bundle. The `verify-full` requirement is
  unchanged.
- `scripts/aws/bootstrap-ec2.sh` installs a second systemd unit,
  `better-budget-db.service`. GitHub Actions deploys only the application image,
  so an existing host must have the updated script installed over Systems
  Manager before it can serve.
- The existing production data was not migrated. The new cluster started empty
  and the owner was recreated from the secret.

**Retained boundaries and superseded guidance:**

- Verified TLS with a trusted CA bundle is still mandatory in production.
  `runtime-environment.mjs` is unchanged and must not be weakened for a
  host-local database.
- The database is reachable from outside AWS over IPv6 only, restricted by a
  security group to one personal `/64`. No Better Budget resource has a public
  IPv4 address. The Version 2 guidance about RDS public access no longer
  applies.
- Backups are daily EBS snapshots of the root volume, retained seven days. They
  are crash-consistent rather than transactionally clean, and there is no
  point-in-time recovery, so the runbook still carries a manual `pg_dump`
  command for anything destructive.
- Every Version 1 non-goal still stands.

The migration completed on September 11, 2026. RDS, its public address, its
security group, and its automated backups have been deleted.

## Version 2 deployment release

Version `2.0.0` kept the Version 1 budgeting product and database model while
changing the production deployment architecture. CloudFront serves the public
application from a single private `t3a.micro` EC2 VPC origin with no public
IPv4, SSH access, NAT gateway, or load balancer. Pushes to `main` deploy
immutable `linux/amd64` images through GitHub OIDC and Systems Manager, and a
failed liveness or readiness check restores the previous image tag.

The migration completed on August 22, 2026 with no data migration. Production is
[`https://ddz00reob9ubc.cloudfront.net`](https://ddz00reob9ubc.cloudfront.net).
Its RDS database was publicly accessible by deliberate operator choice; Version 3
replaced RDS entirely.

The [EC2 and CloudFront production runbook](docs/aws/ec2-cloudfront-migration.md)
records the live resources, VPC names, routine operations, rollback process, and
replacement-host procedure. `docs/agents/deployment.md` records the engineering
boundaries that come with it.

## Stack

| Area           | Technology                                                   |
| -------------- | ------------------------------------------------------------ |
| Application    | Next.js 16 App Router, React 19, strict TypeScript           |
| Styling        | Tailwind CSS 4, Radix UI primitives, Lucide icons            |
| Client data    | TanStack Query with server-hydrated month snapshots          |
| Validation     | Zod request and response contracts                           |
| Database       | Drizzle ORM, file/in-memory PGlite, PostgreSQL 17            |
| Authentication | Better Auth email/password sessions                          |
| Code quality   | Prettier 3.9.6 and ESLint Stylistic 5.10.0                   |
| Packaging      | Next.js standalone output, multi-stage non-root Docker image |

Exact dependency versions are pinned in `package-lock.json`.

Known development-tool exception: `npm audit` currently reports four moderate entries from the same deprecated esbuild chain inside `drizzle-kit@0.31.10`. The application does not use that esbuild copy at runtime. The repository intentionally avoids npm overrides and will take the upstream fix when it reaches a stable Drizzle Kit release.

## Prerequisites

For the default local workflow, install:

- Node.js 24 or newer.
- npm 11.17.0 or a compatible npm 11 release.

Docker Desktop or another Docker Compose-compatible runtime is optional and is only needed for PostgreSQL/container parity.

Confirm the local runtime:

```bash
node --version
npm --version
```

The Node version must be at least 24. The repository declares npm 11.17.0 in `package.json`, and all install, build, database, and Docker workflows use npm directly.

## Quick start: file-persistent PGlite

From the repository root:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

No PostgreSQL service is required. On the first database access, the application:

1. Creates `.data/pglite`.
2. Applies the ordered SQL migrations in `drizzle/`.
3. Inserts deterministic development data.
4. Serves the current month's budget, with the previous month seeded as history so carryover behavior is visible immediately.

The database persists between development-server restarts and is ignored by Git.

Authentication is bypassed by default in non-production so product work can begin immediately. See [Using real authentication locally](#using-real-authentication-locally) to exercise the sign-in flow.

### Open the development app on a phone

Connect the phone and development computer to the same trusted local network, then start the server with LAN access:

```bash
npm run dev:mobile
```

On macOS, find the current Wi-Fi address with:

```bash
ipconfig getifaddr en0
```

Open `http://<mac-ip-address>:3000` on the phone. For example, an address of `192.168.1.50` becomes `http://192.168.1.50:3000`.

At development-server startup, `next.config.ts` automatically allows the computer's active IPv4 network addresses to access Next.js development assets. Restart `npm run dev:mobile` after changing Wi-Fi networks or receiving a different local address. Client-generated UUIDs also include a fallback for plain-HTTP LAN development, where browsers may withhold secure-context crypto APIs.

`next.config.ts` also sets `experimental.reactDebugChannel` to `false`. With Next.js's default, every launch of the installed iOS app against `next dev` loaded the page and then reloaded it about 2 s later: the dev-only debug channel reads the standalone launch's navigation timing as a Safari tab-duplication restore and calls `location.reload()`. The setting only affects the development server; production never reloads.

Use this only on a trusted network. Real Better Auth sessions also require `BETTER_AUTH_URL` to exactly match the LAN origin; the default `AUTH_BYPASS=true` workflow does not.

The Claude desktop app's browser pane starts the app from `.claude/launch.json`, whose `dev` entry runs `npm run db:reset && npm run dev:mobile`. Every launch from there therefore discards `.data/pglite` and starts from a freshly migrated, reseeded database; a server that is already running is reused rather than reset. Start `npm run dev:mobile` yourself to keep local data between runs.

### Optional environment file

The application has safe local defaults, so an environment file is not required for the PGlite quick start. To make settings explicit or customize them:

```bash
cp .env.example .env.local
```

Do not commit `.env.local` or real credentials.

## Application routes

| Route            | Purpose                                                                |
| ---------------- | ---------------------------------------------------------------------- |
| `/`              | Budget plan, month summary, category groups, and month activity        |
| `/transactions`  | Search and manage expenses plus refund-backed Income entries           |
| `/income`        | Expected-income plans and received-income receipts                     |
| `/organize`      | URL-backed Settings detail for category/item organization and ordering |
| `/settings`      | Security/session controls and non-production failure scenarios         |
| `/sign-in`       | Shared household owner sign-in                                         |
| `/api/snapshot`  | Authenticated canonical month snapshot                                 |
| `/api/backup`    | Authenticated JSON backup export (GET) and merge/replace import (POST) |
| `/api/mutations` | Validated/idempotent mutation endpoint and mutation status lookup      |
| `/api/live`      | Process-only container liveness check                                  |
| `/api/ready`     | Database-backed traffic readiness check                                |
| `/api/health`    | Backward-compatible alias for `/api/ready`                             |
| `/api/auth/*`    | Better Auth handlers                                                   |

Month-aware routes accept a query such as `?month=2026-08` and default to the current month. The UI preserves the selected month when moving between primary sections.

### Transaction history and filters

The Transactions route is intentionally different from the combined activity
surfaces. It contains expense and refund records only, labels refunds as
**Income**, and does not duplicate received-income or paycheck receipts from the
Income page.

Search matches the merchant, budget-item subtitle, and note, ignoring case,
accents, punctuation, and spaces (`kids` finds "Kid's"), and text that
reads as a dollar amount also matches transactions whose total or any split
part falls in it, at the precision typed: `12` or `$12` finds $12.00–$12.99,
`12.5` finds $12.50–$12.59, and `12.34` is exact. The All, Expenses,
and Income pills apply immediately, while the sliders button opens a filter
sheet whose changes stay drafts until **Apply filters** is pressed.
`docs/agents/design/budget-and-inputs.md` holds the precise filter, badge, and
clear-control contract.

Deleted expenses and refunds stay in **Recently deleted**, the trash tile under
the sliders button, which switches the list to the month's deleted transactions
with search and filters still applying. Check transactions and press
**Restore** to put them all back in their budget items in one step; the server
restores them together or refuses them all if one changed elsewhere. A
transaction whose budget item was later deleted has no checkbox but a **Choose
item** button, which opens a sheet of the month's live items; for a split, only
the part on the deleted item moves, merging into the chosen item's part.

## Seeded development data

The local seed builds a household scenario in the current month, with the previous month seeded as carryover history. Its merchants, amounts, categories, and structure are fixed, so every reset produces the same scenario; only the calendar months follow today's date, which keeps a fresh checkout from opening on an empty month. It includes:

- Category and budget-item structure.
- Planned amounts.
- Carryover-enabled items and prior-month history.
- Expected-income rows and received-income receipts.
- Expenses, refunds, and received-income activity. The Transactions view omits received-income receipts and labels refunds as Income.
- Recently deleted entries: Corner Cafe and Bookstore, which restore in place, and Iron Temple Gym, whose Old gym membership item is deleted from the current month, so restoring it needs **Choose item**.

The seed is idempotent: repeated application does not intentionally duplicate the deterministic scenario. It exists for local development and verification, is never invoked by production database initialization, and refuses to run when `NODE_ENV=production`.

## Environment variables

The example values are in `.env.example`.

| Variable                    | Default/example             | Purpose                                                                                                               |
| --------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_KIND`             | `pglite`                    | Selects `pglite` or `postgres`.                                                                                       |
| `PGLITE_DATA_DIR`           | `.data/pglite`              | File-persistent PGlite directory.                                                                                     |
| `DATABASE_URL`              | Local `postgres://...` URL  | Complete PostgreSQL connection URL. It takes precedence over individual connection variables.                         |
| `DATABASE_HOST`             | `localhost`                 | PostgreSQL host when `DATABASE_URL` is absent.                                                                        |
| `DATABASE_PORT`             | `5432`                      | PostgreSQL port when `DATABASE_URL` is absent.                                                                        |
| `DATABASE_USER`             | `better_budget`             | PostgreSQL user when `DATABASE_URL` is absent.                                                                        |
| `DATABASE_PASSWORD`         | `better_budget`             | PostgreSQL password when `DATABASE_URL` is absent. Never use this development value in production.                    |
| `DATABASE_NAME`             | `better_budget`             | PostgreSQL database when `DATABASE_URL` is absent.                                                                    |
| `DATABASE_POOL_SIZE`        | `5`                         | Maximum PostgreSQL connection-pool size. Keep it small for lightweight deployments.                                   |
| `DATABASE_SSL`              | `disable` locally           | `disable`, `require`, or `verify-full`. Production requires `verify-full`.                                            |
| `DATABASE_SSL_CA`           | unset                       | Trusted PostgreSQL CA bundle. Production requires the PEM that signed the server certificate.                         |
| `MIGRATIONS_PRESTART`       | unset                       | Set to `true` when the container prestart already applies migrations.                                                 |
| `BETTER_AUTH_SECRET`        | development placeholder     | Better Auth signing secret. Production requires a strong random value of at least 32 characters.                      |
| `BETTER_AUTH_URL`           | `http://localhost:3000`     | Public application origin used by Better Auth. Must match the origin being used.                                      |
| `AUTH_BYPASS`               | `true` locally              | Bypasses login in non-production development. Must be `false` in production.                                          |
| `ALLOW_INSECURE_LOCAL_AUTH` | `false`                     | Additional local-container guard for auth bypass. Never enable in production.                                         |
| `APP_BUILD_SHA`             | unset                       | Public build-time Git revision shown in Settings; the production workflow supplies `github.sha`.                      |
| `ANTHROPIC_API_KEY`         | unset                       | Claude API key that enables the budget assistant. Unset hides the assistant; placeholders are rejected in production. |
| `BOOTSTRAP_OWNER_EMAIL`     | `family@betterbudget.local` | Email used by the one-time shared-owner bootstrap command.                                                            |
| `BOOTSTRAP_OWNER_PASSWORD`  | local placeholder           | Password used only when the bootstrap creates a new owner; minimum 10 characters.                                     |
| `BETTER_BUDGET_BOOTSTRAP`   | command-managed             | Limits the signup exception to the one-time owner command.                                                            |

The application also respects standard `NODE_ENV` and `CI` values in their normal contexts.

Next.js automatically loads `.env.local` for `dev` and `build`. The production preflight that runs before `npm start` and the standalone `npm run db:*` scripts read the shell environment directly; they do not automatically load `.env.local`. Export or prefix the required values for those commands. Production container platforms must inject them through runtime environment and secret references.

Production startup fails before migrations or HTTP serving unless PostgreSQL, migration prestart, verified TLS, a non-placeholder Better Auth secret, the HTTPS auth origin, and disabled auth-bypass guards are all configured. The local full-Compose profile is the only explicit exception: it requires both local auth-bypass guards and a loopback `BETTER_AUTH_URL`.

## Database workflows

### Default PGlite workflow

`npm run dev` selects PGlite unless `DATABASE_KIND` says otherwise. Migrations and deterministic seeding occur automatically when the database singleton is first opened.

Useful explicit commands:

```bash
npm run db:migrate
npm run db:seed
```

`db:migrate` applies migrations using the selected database adapter. `db:seed` applies the deterministic seed to the selected database.

### Reset and reseed local PGlite

To return to a known scenario:

1. Stop the development server so the PGlite files are not open.
2. Run the guarded reset.
3. Start the application again.

```bash
npm run db:reset
npm run dev
```

The next database access recreates, migrates, and seeds `.data/pglite`.

The reset script is deliberately restrictive. It refuses to run in production, refuses PostgreSQL, and refuses targets outside the repository's `.data` directory. It permanently removes the selected local PGlite data, so export anything valuable before running it.

### PostgreSQL parity with Docker

Start only the database service:

```bash
docker compose up -d postgres
docker compose ps
```

The included service exposes PostgreSQL 17 on `localhost:5432` with these development-only credentials:

```text
database: better_budget
user: better_budget
password: better_budget
```

Copy the example environment if needed, then start Next.js with the PostgreSQL adapter:

```bash
cp .env.example .env.local
npm run dev:postgres
```

`npm run dev:postgres` sets `DATABASE_KIND=postgres`; the default `DATABASE_URL` in `.env.example` points to the Compose service. On first access the app migrates and seeds PostgreSQL unless `MIGRATIONS_PRESTART=true` is set.

Check database readiness:

```bash
curl --fail http://localhost:3000/api/ready
```

Stop the service while preserving its named volume:

```bash
docker compose stop postgres
```

### Full container-boundary workflow

To build and run the production-style application image plus PostgreSQL:

```bash
docker compose --profile full up --build
```

Open `http://localhost:3000` and verify:

```bash
curl --fail http://localhost:3000/api/live
curl --fail http://localhost:3000/api/ready
docker compose --profile full ps
```

The `app` service:

- Uses the standalone multi-stage image.
- Runs as a non-root user.
- Waits for PostgreSQL health.
- Runs the advisory-lock-protected production migration prestart.
- Uses process-only liveness and database-backed readiness endpoints.
- Enables the two explicit local auth-bypass guards for this Compose-only workflow.

Stop the containers while preserving the database volume:

```bash
docker compose --profile full stop
```

Remove containers and the network while preserving the volume:

```bash
docker compose --profile full down
```

Do not add `--volumes` unless you intend to permanently delete the local Compose database.

The `app` service never seeds. To load the deterministic development data into
the Compose database, run the seed from the host with the development migrator
switched off, since the container's prestart already migrated it:

```bash
MIGRATIONS_PRESTART=true DATABASE_KIND=postgres DATABASE_SSL=disable \
DATABASE_URL=postgres://better_budget:better_budget@localhost:5432/better_budget \
npm run db:seed
```

### Schema changes and migrations

The Drizzle schema is defined in `src/db/schema.ts`; generated SQL migrations are committed under `drizzle/`.

For a schema change:

1. Update `src/db/schema.ts` and associated domain/server types.
2. Generate a new migration.
3. Inspect the generated SQL and constraints.
4. Apply it to a fresh/reset PGlite database.
5. Apply it to PostgreSQL.
6. Run Prettier formatting and its read-only check, then strict typecheck, lint, production build, and focused manual browser checks relevant to the change.

```bash
npm run db:generate
npm run db:migrate
```

The default migration command targets PGlite. To explicitly migrate the local Compose PostgreSQL database from the host shell:

```bash
DATABASE_KIND=postgres \
DATABASE_URL=postgres://better_budget:better_budget@localhost:5432/better_budget \
DATABASE_SSL=disable \
npm run db:migrate
```

Never rewrite an already-applied migration to alter existing environments. Add a new ordered migration instead.

## Using real authentication locally

Public registration is disabled. Development normally uses `AUTH_BYPASS=true`, but the repository provides a one-time owner bootstrap command.

Create or update `.env.local` with at least:

```dotenv
AUTH_BYPASS=false
BETTER_AUTH_SECRET=replace-with-a-random-secret-of-at-least-32-characters
BETTER_AUTH_URL=http://localhost:3000
BOOTSTRAP_OWNER_EMAIL=family@example.com
BOOTSTRAP_OWNER_PASSWORD=choose-a-strong-password
```

Export the same values for the standalone bootstrap process, then create the owner once against the selected database:

```bash
export DATABASE_KIND=pglite
export PGLITE_DATA_DIR=.data/pglite
export BETTER_AUTH_SECRET=replace-with-a-random-secret-of-at-least-32-characters
export BETTER_AUTH_URL=http://localhost:3000
export BOOTSTRAP_OWNER_EMAIL=family@example.com
export BOOTSTRAP_OWNER_PASSWORD=choose-a-strong-password
npm run db:owner
```

For PostgreSQL, export `DATABASE_KIND=postgres` and the appropriate `DATABASE_URL` instead of the two PGlite values.

Then start the application:

```bash
npm run dev
```

Open `http://localhost:3000/sign-in` and use the configured email/password. The settings route exposes sign-out, password-change, and other-session-revocation controls.

Important behavior:

- Public sign-up remains disabled unless Better Auth is running inside `npm run db:owner`.
- The password must be at least 10 characters.
- The command is idempotent for the same email: it creates or reuses the Better Auth user, creates the empty household when needed, and ensures the owner membership.
- The command refuses to attach a different owner after the shared household already has one.
- Keep `AUTH_BYPASS=false` and `ALLOW_INSECURE_LOCAL_AUTH=false` in any real deployment.
- Every authenticated request resolves the owner membership on the server; client-provided household identifiers are never authorization.
- Sessions last 30 days and slide forward with use. Server Components cannot set cookies, so server-side session reads pass `disableRefresh` and never extend a session; instead `useSessionRefresh` (`src/components/shell/use-session-refresh.ts`) calls Better Auth's `/api/auth/get-session` on launch and on return to the foreground, at most once an hour per device. Better Auth extends the database row and the cookie together at most once a day. Without that client call, the database would keep extending a session whose cookie still expires 30 days after sign-in.

### Production owner bootstrap container

The regular runtime image intentionally excludes source files and development tooling. Build the dedicated one-time bootstrap target from the same revision:

```bash
docker build \
    --platform linux/arm64 \
    --target owner-bootstrap \
    --tag better-budget-owner-bootstrap:local \
    .
```

Run that image once with the same production database, TLS, Better Auth, and migration-prestart values as the application plus `BOOTSTRAP_OWNER_EMAIL` and `BOOTSTRAP_OWNER_PASSWORD`. The `db:owner` command sets its internal bootstrap guard itself. Do not set `BETTER_BUDGET_BOOTSTRAP` on the long-running application task. The database must already be migrated.

#### Bootstrapping the current AWS deployment

The production EC2 host has no source checkout, so it cannot build the target above. Instead the deployment workflow publishes that image to ECR on request, and the host runs it with one command. Nothing is exported by hand and no production secret reaches a workstation.

In **GitHub**, then **Actions**, run **Deploy production to Amazon EC2** with **build_owner_image** enabled and `image_tag` left empty. That is the whole procedure; the workflow does the rest:

1. Builds and pushes `better-budget/app:owner-<commit-sha>` alongside the normal runtime image.
2. Deploys and health-checks the application as usual. This is what creates the schema, through migration prestart.
3. Invokes `better-budget-owner` on the host through Systems Manager, which pulls the owner image, reads `owner_email` and `owner_password` from the production secret, runs the bootstrap against the same database URL and CA the application uses, and deletes the image afterwards.

The ordering matters: the bootstrap image never creates the schema, because production requires `MIGRATIONS_PRESTART=true` and `src/db/index.ts` skips its own migration when that is set. Running it before a successful deployment would fail against missing tables, which is why it is the workflow's last step.

The input cannot be combined with a rollback `image_tag`, because the checkout would not match the tag being deployed. Running `sudo better-budget-owner [sha]` on the host directly is still available, for retrying without a rebuild or bootstrapping from a different image.

Because the command reuses the application's own secret files, it cannot target a different database by accident. The Docker build target remains the right path for Compose and other provider-neutral deployments.

The long-running production task must provide:

```dotenv
DATABASE_KIND=postgres
DATABASE_URL=postgres://user:password@database.example:5432/better_budget
DATABASE_POOL_SIZE=5
DATABASE_SSL=verify-full
DATABASE_SSL_CA=<trusted PostgreSQL CA bundle>
MIGRATIONS_PRESTART=true
BETTER_AUTH_SECRET=<high-entropy secret of at least 32 characters>
BETTER_AUTH_URL=https://budget.example.com
AUTH_BYPASS=false
ALLOW_INSECURE_LOCAL_AUTH=false
```

Keep `DATABASE_URL`, `DATABASE_SSL_CA`, and `BETTER_AUTH_SECRET` in the deployment secret store. The CA may be injected as a multiline PEM or with literal `\n` separators. Do not include `ssl`, `sslmode`, `sslcert`, `sslkey`, or `sslrootcert` query parameters in `DATABASE_URL`; the shared connection policy owns TLS for the application, migrations, and bootstrap command.

### Automatic production deployment from GitHub

Pushes to `main` run `.github/workflows/deploy-production.yml`. The workflow
uses GitHub OIDC to obtain temporary AWS credentials, builds the `runtime`
Docker target for `linux/arm64` on a native arm runner, pushes an image tagged
with the Git commit SHA, finds the one running EC2 instance tagged
`Application=better-budget` and `Environment=production`, and invokes its
deployment helper through Systems Manager. The helper pulls before stopping the current container, waits for
`/api/live` and `/api/ready`, and restores the prior image automatically if the
candidate fails. The workflow fails closed unless the production ECR repository
uses immutable tags, and safely reuses an existing commit image when a workflow
is rerun. Its external actions and the Node runtime base image are pinned to
immutable commit and image digests.

The workflow does not store AWS access keys or application secrets in GitHub.
The instance role reads the existing Secrets Manager value at each service
start. Secret values remain in process memory and memory-backed files rather
than GitHub, systemd configuration, Docker arguments, or persistent host files.

The EC2 and CloudFront migration is complete. The
[`production operations runbook`](docs/aws/ec2-cloudfront-migration.md) records
the live resource inventory and recovery procedure. The lasting GitHub
configuration is:

1. Open IAM **Identity providers**, choose **Add provider**, and select
   **OpenID Connect**.
2. Use `https://token.actions.githubusercontent.com` for the provider URL and
   `sts.amazonaws.com` for the audience. Skip this step if that provider
   already exists in account `563692880710`.
3. In IAM **Policies**, create a customer-managed policy from
   [`docs/aws/github-actions-deploy-policy.json`](docs/aws/github-actions-deploy-policy.json).
4. Create the IAM role `better-budget-github-deploy`, select the GitHub OIDC
   provider as its trusted identity, and attach the policy from the previous
   step.
5. Open the role's **Trust relationships**, choose **Edit trust policy**, and
   replace it with
   [`docs/aws/github-actions-trust-policy.json`](docs/aws/github-actions-trust-policy.json).
6. Configure ECR repository `better-budget/app` with image-tag mutability set to
   **Immutable**.
7. In GitHub **Settings**, **Secrets and variables**, **Actions**, create the
   repository variable `PRODUCTION_URL` with the exact CloudFront HTTPS origin
   and no trailing slash.

The trust policy accepts tokens only for this repository's immutable GitHub
owner/repository IDs and the `main` branch. The permissions policy can inspect
and push only to `better-budget/app` and send the fixed deployment command only
to the correctly tagged production instance. It cannot change ECR repository
settings, update ECS, or pass an ECS role. Publish an updated version of the
customer-managed policy before the next deployment whenever its version-
controlled JSON changes.

This configuration is the required production state. For a replacement account
or disaster recovery, recreate it exactly and validate one manual deployment
before relying on pushes to `main`. Production startup applies only missing
migrations before serving traffic; it does not seed, reset, or recreate the
owner.

Each deployment keeps the current and preceding image locally and leaves the
commit-tagged ECR images available for rollback. Run the workflow manually with
an existing full SHA in `image_tag` to skip the build and redeploy that image.

The production image also embeds that commit SHA as public build metadata. The
Settings page reads the app version and description from `package.json` and
shows the first seven commit characters beside its production-build label. Its
Budget section explains the fixed USD and `America/Chicago` configuration,
stores the default Available/Planned amount view per browser or installed PWA,
and opens the category and budget-item organizer for the selected month. The
organizer uses mobile push navigation with Back, browser history, and a
left-edge swipe to dismiss, plus the shared centered modal on desktop. Its
collapsible Budget-style list supports hold-to-drag and keyboard reordering,
category appearance and item-name editing, history-preserving deletion that
moves affected transactions to a chosen item, and permanent deletion of
definitions that were never used. New structure remains a Budget-page
task rather than an organizer action.

## Release versioning

Better Budget follows Semantic Versioning from `1.0.0`. Each completed
application change set receives exactly one bump: patch for backward-compatible
fixes and corrections, minor for backward-compatible features, major for
incompatible changes requiring migration or coordinated adoption. A mixed change
set takes the highest applicable bump. `package.json` is canonical and the root
versions in `package-lock.json` must stay synchronized. Changes limited to
documentation, comments, formatting, or read-only investigation do not bump.

`AGENTS.md` summarizes the classification, `/handoff` applies it, and every
major release adds a version section here and to `docs/agents/releases.md`, with
its load-bearing rules summarized under **Release guardrails** in `AGENTS.md`.
The Version 2 sections are the worked example.

## Eager persistence model

The application is intentionally optimistic for safe, fully validated operations. A normal write follows this sequence:

```text
Server-render canonical month snapshot
              |
              v
Hydrate TanStack Query client cache
              |
              v
Validate form -> capture narrow rollback -> apply optimistic patch
              |                              |
              |                              v
              +----------------------> UI changes immediately
              |
              v
Send clientMutationId + expectedVersion
              |
              v
Atomic server transaction + mutation receipt
              |
              v
Replace cache with canonical server snapshot
```

The guarantees that matter when reading the code: safe actions update within one
animation frame and under the 100 ms acceptance target; every mutation carries a
unique `clientMutationId`; the mutation receipt commits atomically with the
financial change, so retries cannot duplicate transactions, receipts,
allocations, or copied months; direct versioned edits send `expectedVersion` and
a mismatch produces a conflict rather than an overwrite; routine success is
silent; and offline financial writes are not queued in version 1.

Server-confirmed actions such as month copy, plan clearing, archival (which
moves any affected activity to a chosen destination item), password changes, and cross-month transaction moves show only a local
pending state. The client refreshes authoritative state on focus, route/month
navigation, successful writes, and a 5-second interval while the tab is
visible. Those background refreshes never replace a field being edited, and an
edit started before another device's change is refused as a conflict rather
than overwriting it.

`docs/agents/persistence.md` holds the full mutation lifecycle rules, the
safe-versus-server-confirmed operation lists, and the reconciliation contract.

### Failure scenario panel

In non-production, open `/settings` to simulate:

- Normal persistence.
- Approximately 1.8 seconds of latency.
- Timeout/ambiguous completion.
- Transient failure and retry recovery.
- Version conflict.
- Validation failure.
- Offline state.

Use the panel to verify saving feedback, retry behavior, isolated rollback, retained drafts, and canonical reconciliation. It is intentionally unavailable as production behavior.

## Financial rules

Financial correctness is shared between optimistic client patches and
authoritative server services. The rules a reader needs up front:

- All monetary values are signed integer cents in code and PostgreSQL `bigint`
  in storage, serialized as base-10 strings. JavaScript floating-point
  arithmetic is never used for money.
- A month key has the validated `YYYY-MM` form.
- `Left to budget = expected income - planned amounts`. Received income is
  tracked separately and does not change that math.
- `Available = planned - net spending + carry in`, where refunds and credits
  reduce net spending.
- Carryover is derived chronologically from history, so correcting an older
  transaction or plan changes every later affected month. Both positive and
  negative balances carry.
- Every transaction owns at least one allocation, and split allocation cents
  must equal the transaction total exactly.

`AGENTS.md` holds all sixteen numbered financial invariants, including the
copy, clear, reset, archive, and cross-month-move rules. Changes to any of them
must update `src/domain/`, server services, mutation contracts, optimistic
patches, and documentation together.

## Verification

The repository intentionally has no unit, component, or end-to-end test suite.
Use static checks plus focused manual verification appropriate to the change.

```bash
npm run lint:fix
npm run format
npm run format:check
npm run typecheck
npm run lint
npm run build
```

Run `lint:fix` before `format`, because ESLint's structural fixes can add or
remove blank lines that Prettier must then normalize. The read-only
`format:check` and `lint` commands — not merely the autofix commands — must pass
before handoff. `npm run build` produces the standalone output used by the
Docker image; it also rewrites `next-env.d.ts` to its production form, so run
`git checkout -- next-env.d.ts` afterward rather than committing the flip.

Prettier owns deterministic source layout: an 80-character print width,
four-space indentation using spaces, single quotes in JavaScript/TypeScript and
JSX, semicolons, LF endings, and no trailing commas. ESLint Stylistic
complements it with structural whitespace. Source code carries no comments
except JSDoc; explanations belong in this README, `AGENTS.md`, or
`docs/agents/`, as `docs/agents/conventions.md` details. Because comment
separation and variable grouping are enforced together, a JSDoc block cannot sit
between two consecutive `const`, `let`, or `var` declarations, and
`npm run lint:fix` cannot resolve that combination — start it at a block or
object-literal start, or above a preceding non-declaration statement.

For financial changes, manually exercise the affected exact-money, carryover,
split, optimistic reconciliation, retry, conflict, and authorization flows. For
database changes, also verify PGlite reset/migration and PostgreSQL parity. For
container changes, build the full Compose profile and check `/api/live` plus
`/api/ready`.

### Pre-handoff check

The full pre-handoff sequence — autofix order, verification commands, the
`next-env.d.ts` restore, and the required version bump — is the **Definition of
done** in `AGENTS.md`. Coding agents can run it with the `/handoff` command in
`.claude/commands/handoff.md`.

## Package scripts

| Command                | Description                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`          | Start Next.js development using the environment-selected database, PGlite by default.           |
| `npm run dev:mobile`   | Start development on all local interfaces for testing from a phone on the same trusted network. |
| `npm run dev:postgres` | Start development while forcing `DATABASE_KIND=postgres`.                                       |
| `npm run build`        | Create a production webpack/standalone build.                                                   |
| `npm run start`        | Validate production configuration and serve the previously built application.                   |
| `npm run format`       | Format all supported repository files with the pinned Prettier version, printing only problems. |
| `npm run format:check` | Check repository formatting without writing files.                                              |
| `npm run lint`         | Run ESLint over the repository.                                                                 |
| `npm run lint:fix`     | Apply ESLint autofixes, including structural blank-line rules.                                  |
| `npm run typecheck`    | Run strict TypeScript checking without emit.                                                    |
| `npm run verify`       | Read-only gate: `format:check`, then `typecheck`, then `lint`.                                  |
| `npm run verify:fix`   | Apply ESLint autofixes and Prettier, then run the read-only gate.                               |
| `npm run db:generate`  | Generate a new Drizzle migration from schema differences.                                       |
| `npm run db:migrate`   | Apply migrations to the selected database.                                                      |
| `npm run db:seed`      | Insert the deterministic development scenario; refuses production.                              |
| `npm run db:reset`     | Guarded deletion of the local PGlite data directory.                                            |
| `npm run db:inspect`   | Print months with planned/spent totals and transaction counts. Stop dev servers first.          |
| `npm run db:owner`     | Idempotently create the shared owner, empty household, and membership.                          |

The database CLI scripts intentionally set the `react-server` Node condition because they execute server-only modules outside a Next.js process.

## Project structure

```text
.
├── drizzle/                       Ordered SQL migrations
├── docs/
│   ├── agents/                    On-demand engineering references
│   │   └── design/                Interaction contracts, one file per area
│   ├── aws/                       AWS runbook and least-privilege policies
│   └── design/                    Approved visual concepts
├── public/                        PWA icons and static files
├── scripts/
│   ├── aws/                       EC2 bootstrap, app and database services
│   ├── create-owner.ts            Shared-owner bootstrap
│   ├── generate-ios-startup-images.mjs
│                                  iOS launch-image generator
│   ├── migrate.ts                 Development migration command
│   ├── migrate-production.mjs     Advisory-lock container prestart
│   ├── reset-local.ts             Guarded local PGlite reset
│   ├── seed.ts                    Explicit deterministic seed command
│   └── validate-production-environment.mjs
│                                  Production startup validation
├── src/
│   ├── app/                       App Router pages, metadata, and API routes
│   │   └── styles/                Stylesheets by area; import order = cascade order
│   ├── components/assistant/      Floating assistant button and chat sheet
│   ├── components/auth/           Sign-in form
│   ├── components/budget/         Budget page views and sheets
│   ├── components/holiday/        Holiday mode themes
│   ├── components/income/         Income page views, forms, and detail
│   ├── components/organize/       Category/item organizer
│   ├── components/transactions/   Activity list and add/edit flow
│   ├── components/settings/       Settings page
│   ├── components/shell/          App shell, query lifecycle, optimistic patches
│   ├── components/shared/         Primitives more than one view needs
│   ├── components/ui/             Sheet, gesture, sortable, hold-menu, and input primitives
│   ├── db/                        Drizzle schema, adapters, migrations, seed
│   ├── domain/                    Exact money, calculations, and shared types
│   ├── lib/                       Authentication and supporting libraries
│   └── server/                    Access checks, contracts, budget services, and the assistant
├── .claude/                       Project permissions and the /handoff command
├── AGENTS.md                      Durable implementation guide for coding agents
├── compose.yaml                   PostgreSQL and full-app Compose services
├── Dockerfile                     Runtime and owner-bootstrap image targets
└── package.json                   Toolchain, dependencies, and commands
```

## PWA and accessibility

The application installs as **Better Budget** with white-background `any` and maskable icons, white theme/background metadata, safe-area support, and standalone display configuration. The installed iOS app runs edge to edge under the status bar (`statusBarStyle: 'black-translucent'` in `src/app/layout.tsx`), so every top-anchored surface pads itself by the `--safe-area-top` token (`env(safe-area-inset-top)`, backed on launch by the height saved on the phone, because iOS sometimes reports it a frame late; the inline head scripts live in `src/app/safe-area-launch.ts`), and full-height surfaces, starting with `html` and `body`, use `--viewport-height` from `tokens.css` (`100lvh` in the installed app), because iOS otherwise sizes the installed app's viewport a status bar short and leaves a band at the bottom. When an occasional launch still resolves `100lvh` short (seen on the folded iPhone Duo), a head script raises the token to the height a fixed element spans. A phone turned on its side gets the desktop layout adapted for landscape: the sidebar clears the Dynamic Island on whichever side it is, and the Budget page uses the phone's summary card in a centered column. Short landscape screens (narrower than 760 pt and at most 500 pt tall, such as the folded iPhone Duo or an iPhone SE, or at most 402 pt tall, such as the iPhone 18 Pro) show a full-screen prompt to turn the phone upright instead. iOS reads the status-bar style when the app is added to the home screen, so a change to it only appears after removing and re-adding the app. To verify installation behavior, use a production build or a browser environment that permits local PWA installation; installed icon changes can remain cached by iOS and may require removing and reinstalling the home-screen app.

On mobile, the app intentionally disables pinch/double-tap page zoom, text
selection, touch callouts, document-level pull-to-refresh, and cancelable Safari
history gestures beginning in the leftmost 20 px. Each route scrolls inside the
app content surface behind the floating glass bottom navigation. Sheets use
a transparent overlay, shared entrance/exit motion, a fixed header, an
independently scrolling body, and downward drag-to-dismiss on mobile.
Budget-item and income-source details push over the page from the right on
mobile and remain centered modals on desktop.

Corners are continuous (iOS-style, curvature-smoothed) for everything that is
not a circle or a pill (the tab bar and switches get smoothed pill ends), drawn by CSS `corner-shape` and tuned by tokens in
`src/app/styles/tokens.css`. That needs Chromium or Safari 27.3 or later; older
browsers show plain rounded corners. Setting `--corner-superellipse: 1` and
`--corner-extent: 1` turns the effect off without a code change.

Bill reminders use Web Push through a push-only service worker,
`public/sw.js`, registered when a device turns on **Settings →
Notifications**. On iPhone and iPad that works only in the installed
home-screen app on iOS 16.4 or later; in Safari the row asks you to add the app
to the Home Screen first. Desktop Chrome works on `http://localhost`, but a
phone opening the dev server at a plain-HTTP LAN address cannot subscribe, so
test the phone against a deployed HTTPS origin.

Pushes are sent as Declarative Web Push messages, so iOS 18.4 and later show
them and open the item on a tap without the service worker. That matters
because WebKit does not run the worker's `notificationclick` for a push tapped
while the home-screen app is already open. Other browsers, and earlier iOS,
hand the message to the worker, which shows it, records the tapped target, and
lets the app route there on launch, on returning to the foreground, or on the
worker's message; on iOS before 18.4 a tap while the app is open only brings it
forward. Chrome on macOS sometimes only brings Chrome forward when a
notification is clicked, without dispatching the click to the page, notably
for notifications grouped in Notification Center; that is outside the app.

In development, `POST /api/push/run` with `{ "now": "2026-10-22T15:00:00Z", "dryRun": true }`
reports which reminders would go out at that moment without sending or
changing anything; omit `dryRun` to send and record them. The route answers 404 in production. If a
notification is sent but never appears on a Mac, check System Settings →
Notifications → Google Chrome and any active Focus mode.

`docs/agents/design.md` and the topic files it indexes under
`docs/agents/design/` hold the exact gesture, motion, swipe, reordering, and
navigation-detail contracts these behaviors must satisfy.

The iOS launch images under `public/ios-startup/` are generated assets, not
hand-authored ones. `scripts/generate-ios-startup-images.mjs` rebuilds them from
`public/better-budget-icon-512-v3.png` and the viewport list in
`src/app/ios-startup-viewports.json`:

```bash
node scripts/generate-ios-startup-images.mjs
```

It is a deliberate one-time asset command with no npm script. `sharp` is a
declared devDependency for exactly this purpose. Regenerate and commit the
output only when the source icon, the viewport list, or the launch layout
changes.

The source icon carries white padding around its glyph, so
the generator trims it once to measure the glyph's visible bounds and spaces and
centers the title against the glyph rather than the icon's full square. Without
that, the fixed gap reads roughly three times larger than it is.

UI changes should preserve:

- 44 px minimum touch targets.
- Logical keyboard focus movement and focus return for sheets/dialogs.
- Visible focus styles.
- Accessible names for icon-only controls.
- Status announcements for saving, failure, retry, conflict, and offline state.
- Reduced-motion behavior.
- Mobile safe-area padding.
- Usability at 390 x 844 and 1440 x 1000 reference viewports.

## Troubleshooting

### The assistant button is missing or says it can't be reached

The button appears only when `ANTHROPIC_API_KEY` is set when the server starts;
add it to `.env.local` and restart `npm run dev`. "Couldn't be reached" means the
Claude API call failed: check the key, the account's credit, and outbound HTTPS
to `api.anthropic.com`. The server logs the API status code as
`[assistant] Claude API error`, and warns with `prompt cache unused` if the
cached prefix ever falls below the model's minimum.

### The app opens with old or unexpected data

The PGlite database is intentionally persistent. Stop the development server and run:

```bash
npm run db:reset
npm run dev
```

This permanently replaces local PGlite data with the deterministic scenario on next access.

### Port 3000 is already in use

Stop the existing process or existing Compose application before starting Next.js. A different application on port 3000 will prevent Better Budget from starting.

### The app loads on a phone but buttons or sheets do not respond

Stop and restart the server with `npm run dev:mobile`, then reload the phone page using the computer's current LAN IPv4 address. Next.js reads its allowed development origins at startup, so an old process will not recognize an address obtained after a network change.

### PostgreSQL cannot connect

Check service health and port mapping:

```bash
docker compose ps
docker compose logs postgres
```

Then verify `DATABASE_KIND=postgres` and that `DATABASE_URL` points to `localhost:5432` when Next.js runs on the host. Inside Compose, the application uses the `postgres` service hostname instead.

### Production reports a degraded database

In production the database is a second container on the same EC2 host. Check it over Systems Manager:

```bash
sudo systemctl status better-budget-db.service --no-pager
sudo docker logs --tail 50 better-budget-db
sudo docker exec better-budget-db pg_isready -U better_budget
```

A TLS handshake failure surfaces as an opaque `/api/ready` 503, so read the application container log for the real cause. The usual causes are a `postgres_server_key` whose file mode is not `0600` owned by uid 70, which makes PostgreSQL refuse to start, and a `database_url` host that does not match a subject alternative name on the server certificate, which fails `verify-full` hostname verification. The [production operations runbook](docs/aws/ec2-cloudfront-migration.md) has the full database-access section.

### Sign-in redirects back to sign-in

Check that:

- `AUTH_BYPASS=false` when using real sessions.
- The owner was bootstrapped into the same selected database the app is using.
- `BETTER_AUTH_URL` exactly matches the browser origin.
- `BETTER_AUTH_SECRET` is stable across restarts.
- The credentials match `BOOTSTRAP_OWNER_EMAIL` and `BOOTSTRAP_OWNER_PASSWORD` used at bootstrap time.

### A mutation reports a conflict

The server rejected an outdated `expectedVersion`, normally because the entity changed in another tab/device or after a refetch. Let the app load the authoritative snapshot, review the newer value, and reapply the intended edit. Do not work around conflicts by disabling version checks.

### A transaction split is rejected

Enter non-negative allocation amounts whose exact cent sum equals the transaction total and choose valid budget items for the transaction month. Cross-month edits may require reselecting destination allocations.

### The full Docker app is unhealthy

Inspect both services:

```bash
docker compose --profile full ps
docker compose --profile full logs postgres
docker compose --profile full logs app
```

The app validates production configuration, waits for PostgreSQL, runs migration prestart, then serves port 3000. Check `/api/live` for the process and `/api/ready` for database connectivity. A validation, migration, connection, or readiness failure should appear in the application logs.

## Version 1 non-goals

The current scope intentionally excludes bank syncing, account reconciliation, recurring transactions, multi-currency conversion, imports/exports other than the Settings JSON backup, notifications other than bill reminders, realtime WebSockets, queued offline writes, and multi-household/member-role workflows.

Offline form drafts are preserved where practical, but the app never claims offline financial data was saved. Version 1 requires connectivity to persist a write.

## Contributing and handoff expectations

Read `AGENTS.md` before making implementation changes. It records the architecture, financial invariants, eager-persistence contract, design rules, migration policy, and definition of done.

In particular:

- Keep all money in exact integer cents.
- Share calculation functions between optimistic and authoritative paths.
- Keep every financial mutation idempotent and version-aware where applicable.
- Keep database writes atomic.
- Preserve household authorization on the server.
- Manually verify affected financial and persistence behavior in proportion to risk.
- Update this README and `AGENTS.md` whenever commands, environment variables, architecture, or product behavior change.
