# OrderUp architecture

The system design and the plan to get there. Keep it current: when a decision changes, change this file in the same branch.

## 1. Goal

A point of sale and business ledger for retailers, wholesalers and spare-parts shops, built for Pakistan first and usable anywhere.

- Every device keeps working with no network and syncs when it can.
- One self-hosted Appwrite server per business is the source of truth. It runs on a shop mini PC or a small VM (2 vCPU, 4 GB RAM, 2 GB swap).
- The same data reaches the web app, the desktop app (Electron) and the mobile app (React Native).
- The ledger is complete: customers, suppliers, credit, partial payments, instalments, cheques and recovery.

### Hard rules

- **No blobs.** Every piece of business data lives in real tables with typed columns, on the server and on the device. No JSON-string columns and no catch-all `data` or `extra` fields.
- **Money is an integer number of paisa.** Never a float.
- **Posted records are never edited.** A mistake is corrected with a reversing record.
- **Balances and stock are derived** from ledger lines and stock movements. They are never stored as editable numbers.
- **The sync engine knows nothing about the business.** It only reads the schema manifest.
- **Complete backend, lean frontend.** The schema records everything a business could need. The apps only get screens for what owners use every day: selling, buying, khata and statements, paying and receiving, stock, and recovery. A module gets screens when a real client needs it, not before.

## 2. Glossary

| Term | Meaning |
| --- | --- |
| Khata | A party's running account: everything they owe or are owed |
| Udhaar | Goods or money given on credit |
| Qist | An instalment of a payment plan |
| Wasooli | Recovery: collecting money owed |
| Galla | The cash drawer, counted at day close |
| Munshi | The bookkeeper or accountant |
| Parchi / bill | A sale or purchase invoice |
| PDC | Post-dated cheque, received now and cashed on its date |
| JazzCash, Easypaisa | Mobile wallets, treated as money accounts |
| Party | Anyone the business trades with: customer, supplier or both |
| Voucher | One balanced accounting entry made of debit and credit lines |

## 3. System overview

```
 apps/web            apps/desktop            apps/mobile
 (React, Vite)       (Electron shell          (Expo / React Native)
                      around apps/web)
      │                     │                        │
      └──────────── packages/domain ─────────────────┘   posting rules, money, allocation
      └──────────── packages/sync ───────────────────┘   local database + outbox + replication
                            │
                    schema manifest (generated from backend/schema)
                            │
               Appwrite 2.x, self-hosted, PostgreSQL
               TablesDB · Realtime · Functions · Teams · Storage
               reachable on the LAN and remotely through a tunnel
```

Three parts with one contract between them, the **schema manifest**:

1. **Backend**: Appwrite with real tables, generated from schema code in `backend/schema/`. Appwrite Functions validate and post business documents.
2. **Engine** (`packages/sync`): a local database on every device, an outbox of pending writes, and replication with Appwrite. It is driven entirely by the manifest.
3. **Frontend**: React apps that read from the local database through engine hooks and write through the engine. They never call Appwrite for business data directly.

`packages/domain` holds the business rules (how a sale becomes vouchers and stock movements, how payments are allocated, how instalments are scheduled). The apps and the Appwrite Functions both run it, so device and server always agree.

## 4. Backend

### 4.1 Hosting

- Appwrite 2.x self-hosted with Docker Compose, PostgreSQL as its database, combined worker topology (18 services in `backend/server/docker-compose.yml`).
- One Appwrite instance and one database per business. No extra databases or services.
- Development runs the same stack locally in Docker.
- Production runs on a shop mini PC or a VPS. Remote devices reach it through Cloudflare Tunnel or Tailscale.
- Backups: a nightly database dump plus the Appwrite volumes, copied off-site. Restores are rehearsed, not assumed.

### 4.2 Schema as code

```
backend/
  schema/
    modules/          one file per module: its tables, columns, indexes, relations, sync policy
    index.js          the default schema: every module, in order
  clients/
    <client>.js       a client's variant: enabled modules, added columns, added tables
  generate.js         merges modules and a client variant into:
                        appwrite.config.json   pushed with the Appwrite CLI
                        manifest.json          read by the engine and the apps
  functions/          Appwrite Functions (post-document, audit, numbering)
  seed/               development data
```

A column is declared once, with its type, constraints, label and whether users can filter and sort by it. The generator turns that into Appwrite columns and indexes, the device's local tables, and the field metadata the list engine (`features/views`) uses for columns, filters and forms.

### 4.3 Changing the schema

The default schema is complete. Changing it is a code change, not a runtime setting:

1. Edit or add a module in `backend/schema/modules/`, or a client file in `backend/clients/`.
2. Run the generator and review the diff of `appwrite.config.json` and `manifest.json`.
3. Push to the server with the Appwrite CLI. Devices pick up the new manifest version and migrate their local tables.

Rules that keep changes safe:

- **Additive only.** Add tables and columns. Never rename or change a column's type in place: add a new one, move the data, then deprecate the old one.
- **Every manifest has a version.** Devices migrate their local tables when it rises. A device on an older app ignores columns it does not know.
- **The accounting core is locked.** A client variant may add columns to vouchers, documents or parties, but never removes or changes the core ledger columns. Posting rules stay in `packages/domain`.
- **Client variants produce real columns and tables**, exactly like the default schema. Nothing is stored as loose key/value data.

### 4.4 Fields users create in the app

The list engine lets users add their own fields. These are stored in two real tables, never inside the record:

- `custom_fields`: id, table, name, type, options, position.
- `custom_field_values`: fieldId, rowId, plus one typed column per field type (`textValue`, `numberValue`, `dateValue`, `boolValue`, `refValue`).

Formula fields are computed and not stored. A user field that every client needs gets promoted to a real column in the default schema.

### 4.5 Functions

- **post-document**: receives a sale, purchase, payment, return, expense or other document with its lines. It recomputes the vouchers and stock movements with `packages/domain`, checks the invariants (§6.4), and writes everything in one TablesDB transaction. Sending the same document id twice is a no-op.
- **audit**: an event trigger that writes `audit_log` rows for every create, reversal and deletion.
- **register-device**: records the device in `devices` and gives it a short number prefix (`T2`). Each device then keeps its own `number_series` rows locally, so numbers like `S-T2-00042` never collide even offline. Before a device is registered it numbers with `L` plus the end of its id.
- The functions are listed in `backend/functions/catalog.ts`. `npm run functions:build -w @orderup/backend` bundles each into `backend/dist/functions/<id>` with esbuild, and the generated `appwrite.config.json` deploys them from there.

### 4.6 Access

- An Appwrite Team per business, with roles: owner, manager, munshi, cashier.
- Row permissions come from the team and role. Per-branch limits use a `branchId` column and role checks in Functions.
- Each signed-in device is registered in `devices`, which gives it its number series and its audit identity.

## 5. Sync engine (`packages/sync`)

### 5.1 Principles

- It reads the manifest and nothing else. Adding a table or column never requires an engine change.
- It owns a real local database with the same tables and columns as the server.
- Every write lands locally first, in one local transaction together with its outbox entry. The interface updates at once.
- It is fully tested against an in-memory fake server before it ever talks to Appwrite.
- It has no imports from the apps, so it can be published to npm later.

### 5.2 Parts

```
engine
 ├─ manifest       tables, columns, sync policy and scope, version
 ├─ storage        adapter: SQLite (web via WASM, Electron, React Native)
 ├─ remote         adapter: Appwrite TablesDB + Realtime + Functions; a fake for tests
 ├─ outbox         pending writes that survive reloads, retried with backoff
 ├─ pull           changes since a cursor for each table, paged
 ├─ live           Realtime subscription, used as a signal to pull
 ├─ migrations     local tables follow the manifest version
 └─ hooks          useRows, useRow, useMutation for the apps
```

### 5.3 Sync policy per table

Each table in the manifest declares one policy:

| Policy | Used for | Behaviour |
| --- | --- | --- |
| `record` | parties, items, prices, settings, views | Latest write wins for the whole row. Deletes are soft (`deletedAt`) so they sync. |
| `append` | voucher lines, stock movements, cheque events, audit | Rows are only created. Creating a row that already exists counts as success. |
| `document` | sales, purchases, payments, returns, expenses, instalment plans | Pushed through `post-document` as one unit with its lines. The server accepts it whole or rejects it whole. |

### 5.4 Sync scope

Each table declares what a device keeps locally:

- `all`: items, parties, accounts, price lists, settings.
- `recent(days)`: sales, purchases and their lines for the last N days.
- `open`: documents with an outstanding balance, unpaid instalment dues, uncleared cheques.
- `parent`: child rows follow their parent's scope.
- `branch` is planned for multi-branch businesses and not built yet.

Anything outside the scope (old history, reports across years) is queried from Appwrite directly when online.

### 5.5 Flow

- **Write**: the app calls a mutation. The engine writes the rows locally and adds an outbox entry in one transaction.
- **Push**: the outbox is sent in order. A `record` write is an upsert, an `append` write is a create, a `document` write calls `post-document`.
- **Rejected**: if the server rejects a document (for example, a payment larger than what is owed), the engine marks it rejected and the app shows it in a "needs attention" list. Nothing is silently dropped.
- **Pull**: for each table, the engine asks for rows updated after its cursor, within its scope, and applies them locally.
- **Live**: a Realtime event starts a pull for that table. The engine does not rely on event payloads alone, so a missed event cannot lose data.
- **IDs**: rows get their id on the device, so a device never waits for the server and retries never duplicate.
- **Numbers**: documents get a number from the device's own series (`T1-00042`), so offline tills never collide.

## 6. Ledger and business model

### 6.1 Modules and tables

| Module | Tables |
| --- | --- |
| core | `branches`, `devices`, `staff`, `number_series`, `settings`, `audit_log` |
| parties | `parties` (name, Urdu name, phone, WhatsApp, CNIC, address, area, isCustomer, isSupplier, creditLimit, termsDays), `party_notes` |
| catalog | `items` (name, Urdu name, SKU, part number, brand, category, base unit, prices, tax rate, reorder level), `item_codes` (barcode, OEM and alternate numbers), `item_units` (unit, factor to base, price), `item_fitments` (make, model, years), `brands`, `categories`, `units`, `price_lists`, `price_list_items` |
| stock | `locations`, `stock_movements`, `stock_counts`, `stock_count_lines`, `transfers`, `transfer_lines` |
| sales | `sales`, `sale_lines`, `sale_tenders`, `sale_returns`, `sale_return_lines` |
| purchasing | `purchases` (with the supplier's own bill number and bill date), `purchase_lines`, `purchase_tenders`, `purchase_returns`, `purchase_return_lines` |
| statements | `statement_checks` (party, period, the balance the party claims, our balance, difference, checked by, checked at), `statement_check_lines` (each document in the period: matched, missing on their side, missing on ours, amount differs, note) |
| money | `accounts`, `payment_methods`, `payments`, `payment_allocations`, `expenses`, `expense_categories` |
| ledger | `vouchers`, `voucher_lines`, `reversals` (a document that undoes another; the source becomes `reversed` on the server) |
| cheques | `cheques`, `cheque_events` |
| instalments | `instalment_plans`, `instalment_dues` |
| recovery | `recovery_promises`, `reminders` |
| cash | `cash_sessions`, `cash_counts` |
| tax | `tax_rates`, with tax columns on documents and lines |
| workspace | `views`, `view_columns`, `view_filters`, `view_filter_values`, `view_phone_fields`, `user_preferences`, `shortcut_overrides`, `navigation_items`, `custom_fields`, `custom_field_options`, `custom_field_values`, `field_names` |
| drafts | `held_sales`, `held_sale_lines`, `purchase_drafts`, `purchase_draft_lines`: unfinished bills, synced so a bill held on one till can be recalled on another |

Every table has `id`, `createdAt`, `updatedAt`, `createdBy`, `deviceId`, and `deletedAt` where deletion applies. Documents also have `branchId`, `number`, `date`, `status` (draft, held, posted, reversed) and, when posted, `voucherId`.

### 6.2 Chart of accounts

Seeded with system accounts that posting rules refer to by key, not by name:

- **Assets:** cash, each bank, each wallet (JazzCash, Easypaisa), cheques in hand, receivables, inventory.
- **Liabilities:** payables, sales tax payable, customer advances.
- **Equity:** owner capital, opening balances.
- **Income:** sales, discount received, other income.
- **Expenses:** cost of goods sold, discount allowed, each expense category, bad debts, cash short/over.

A party's khata is every voucher line on receivables or payables that carries their `partyId`. Their balance is the sum of those lines.

### 6.3 Posting rules

`packages/domain` turns each document into a voucher and stock movements:

| Event | Debit | Credit |
| --- | --- | --- |
| Cash sale | Cash / bank / wallet | Sales, sales tax payable |
| Credit sale (udhaar) | Receivables (party) | Sales, sales tax payable |
| Part-paid sale | Cash for the amount paid, receivables (party) for the rest | Sales, sales tax payable |
| Discount on a sale | Discount allowed | Sales (sales post at list price, the discount is shown apart) |
| Every sale | Cost of goods sold | Inventory, plus stock movements out |
| Sale return | Sales | Cash or receivables (party); stock movements in, reversing cost |
| Credit purchase | Inventory | Payables (supplier); stock movements in at cost |
| Payment received | Cash / bank / wallet | Receivables (party) |
| Payment made | Payables (supplier) | Cash / bank / wallet |
| Cheque received | Cheques in hand | Receivables (party) |
| Cheque cleared | Bank | Cheques in hand |
| Cheque bounced | Receivables (party) | Cheques in hand |
| Advance received | Cash | Customer advances (party) |
| Instalment sale | Receivables (party), for the total including markup | Sales, markup income (see open questions) |
| Expense | Expense category | Cash / bank / wallet, or payables |
| Opening balance | Receivables or inventory | Opening balances (or the reverse for payables) |
| Write-off | Bad debts | Receivables (party) |
| Day close difference | Cash short/over or cash | Cash or cash short/over |

Payments are applied with `payment_allocations`: to chosen invoices, oldest first, to instalment dues, or held as an advance.

### 6.4 Invariants

`post-document` and the domain tests enforce these:

1. Every voucher balances: total debits equal total credits.
2. All amounts are whole paisa.
3. A posted document and its voucher are never edited. A reversal voucher undoes it and links back with `reversesVoucherId`.
4. Allocations never exceed what a document or instalment due still owes.
5. Stock movements are in base units. Quantity on hand is their sum per item and location.
6. A document, its lines, its voucher and its stock movements are written in one transaction or not at all.
7. Posting the same document id twice changes nothing.

### 6.5 Recovery

- Ageing of receivables and payables: 0–30, 31–60, 61–90 and 90+ days.
- Due today and overdue lists, from invoice due dates and instalment dues.
- Promises to pay, with date and amount, and whether each was kept.
- Statements and reminders shared over WhatsApp.

### 6.6 Party statements and verification

Many suppliers are paid only every few months, often after six months of purchases. The owner must be able to see exactly what is owed and check it against the supplier's own invoices before paying.

- **Statement for any party and any period:** opening balance, then every bill, return, payment, cheque and adjustment in date order with a running balance, then the closing balance. Built from voucher lines, so it always matches the khata.
- **Unpaid bills:** every bill still open, with its date, the supplier's bill number, amount, what has been paid against it, what remains and its age.
- **Supplier bill numbers:** every purchase stores the supplier's own bill number and date, so each line on their statement can be found in ours.
- **Verification:** a `statement_checks` row records the balance the supplier claims for a period. Each document in that period is marked matched, missing on their side, missing on ours, or amount differs. The difference is shown until it is resolved, and the check stays on record.
- **Long terms:** a supplier's `termsDays` can be 180 or more. Nothing is flagged overdue before the agreed terms.
- **Paying after verification:** a payment can be applied to exactly the verified bills, oldest first, or held on account.
- **Printing and sharing:** the statement can be printed or shared as a PDF and on WhatsApp.

Customers get the same statement, so recovery visits can show a customer every bill and payment.

## 7. Monorepo

### 7.1 Why one repository

The domain rules must be identical in the web, desktop and mobile apps and in the Appwrite Functions. Separate repositories would mean publishing and bumping packages for every rule change, and balances would drift. One repository with npm workspaces keeps them in step. Each package still has its own `package.json`, tests and public entry point, so `packages/sync` can be published to npm later without extraction work.

### 7.2 Layout

```
package.json            workspaces and root scripts: lint, build, test across every workspace
eslint.config.js        shared lint rules, including import boundaries
CLAUDE.md, ARCHITECTURE.md, README.md, LICENSE
apps/
  web/                  the current app: src/, index.html, Vite, Tailwind and PostCSS config, vercel.json, sample.env
  desktop/              Electron main and preload, loads the apps/web build
  mobile/               Expo app
packages/
  domain/               money, posting rules, allocation, instalments, ageing, statements; tests
  sync/                 engine, storage adapters, remote adapters, React hooks; tests
  books/                the domain over the engine: post, reverse, numbering, khata, payments, stock levels, system rows; tests
backend/
  schema/modules/       one file per module
  schema/index.ts       the default schema
  clients/              client variants
  src/                  generator, push, seed and function build scripts
  generated/            appwrite.config.json and manifest.json, committed so every schema change is reviewed as a diff
  functions/            post-document, audit, register-device, and the catalog that deploys them
  seed/                 system rows every device and the server share, and development data
  server/               Docker Compose and environment example for local Appwrite, backup and restore scripts
```

### 7.3 Dependency direction

- `packages/domain` depends on nothing in the repository.
- `packages/sync` depends on nothing in the repository. It receives a manifest at runtime.
- `packages/books` depends on `packages/domain` and `packages/sync`.
- `backend/functions` depends on `packages/domain`.
- The apps depend on `packages/domain`, `packages/sync`, `packages/books`, `backend/generated/manifest.json` and the shared system seed.
- Nothing depends on an app. ESLint import restrictions enforce these rules.

### 7.4 Tooling

- npm workspaces, keeping the current npm and `package-lock.json`.
- Vitest in every package. Root `npm test` runs all of them.
- No build orchestrator (Turborepo, Nx) until builds are slow enough to need one.
- Node `^20.19.0 || >=22.12.0`, as today.

### 7.5 Setting it up (phase 0 in detail)

1. **Workspaces.** Add the root `package.json` with workspaces. Move the app with `git mv` into `apps/web` (`src/`, `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `sample.env`) so history is kept. Point Vercel's root directory and Dependabot at `apps/web`. Check that `dev`, `lint` and `build` behave exactly as before.
2. **Empty packages.** Create `packages/domain`, `packages/sync` and `backend`, each with a `package.json`, Vitest and one passing test.
3. **Local Appwrite.** Put the Appwrite 2.x Compose setup (PostgreSQL, combined workers) and an environment example in `backend/server/`, with start, stop, backup and restore scripts. Keep secrets and the CLI API key out of git.
4. **Rules.** Update `CLAUDE.md`'s folder structure for the monorepo. `apps/web/src/` keeps today's structure.

## 8. Phases

Each phase ends with lint, build and every test passing. The first slice built from schema to screen is the **supplier khata** (§6.6), because a real owner asked for it, and it tests the whole design early: parties, items, purchases, payments, vouchers, statements and sync.

| # | Phase | Done when |
| --- | --- | --- |
| 0 | Foundations | §7.5 is complete. The app runs from `apps/web` with no change in behaviour, and Appwrite 2.x with PostgreSQL runs locally. |
| 1 | Schema | Every module in §6.1 is in `backend/schema/`, starting with core, parties, catalog, stock, purchasing, money, ledger and statements, then sales, cheques, instalments, recovery, cash, tax and workspace. The generator writes `generated/`, the schema pushes to the local server, and seed data loads. |
| 2 | Domain | `packages/domain` implements every posting rule, allocation, instalment schedules, ageing and statements, with a test for each rule and invariant. Purchases, payments, allocation and statements come first. |
| 3 | Engine | `packages/sync` passes scenario tests against the fake server: two devices, offline writes, retries, rejection, reconnects, scope and migrations. Then the same suite passes against the local Appwrite. |
| 4 | Functions | `post-document`, `audit` and `numbering` run on the local server and are covered by tests. |
| 5 | Supplier khata slice | Items, parties, purchases with supplier bill numbers, supplier payments, the supplier statement and verification all work through the engine in `apps/web`, offline and across two devices. Shown to the business owner for feedback. |
| 6 | Rest of the frontend | Sales, returns, customer khata and recovery, stock, expenses, views and preferences move onto the engine. The blob layer and its environment variables are deleted. Only the screens in §1's lean-frontend rule are built. |
| 7 | Deployment | A hub server is set up with a tunnel and nightly off-site backups, and a restore has been rehearsed. |
| 8 | Desktop | The Electron app wraps `apps/web`, finds the hub on the LAN and prints thermal receipts. |
| 9 | Mobile | The Expo app uses `packages/sync` and `packages/domain` with SQLite. |
| 10 | More modules on demand | Cheques, instalments, cash sessions, tax and multi-branch screens are added as clients need them. |

## 9. Open questions

- Whether any production data stored in the old blobs must be imported. The redesign assumes it is development data only.
- When FBR POS invoice reporting is needed, and for which clients.
- When Urdu labels and receipts arrive in the interface.

## 10. Decision log

What was agreed, so later work does not drift. Add a dated entry when something new is decided; never rewrite an old one, supersede it.

### 2026-12-15

**Where we started**
- The current app saves each feature as one JSON string per user in Appwrite (`store/persistence.js`, `services/userDocuments.js`), rewritten whole two seconds after any change, cached in `sessionStorage`. It has no conflict handling, no realtime, no offline durability, no server-side queries and no tests. That design was chosen to stay on Appwrite Cloud's free plan.

**Backend**
- Self-host Appwrite. Appwrite Cloud's free plan is rejected: two projects, one database per project, projects pause after about a week without console activity and are deleted after 90 days paused, and Realtime traffic counts against 5 GB of bandwidth.
- Appwrite 2.x with PostgreSQL and the combined worker topology. One instance and one database per business, sized for a small server (2 vCPU, 4 GB RAM, 2 GB swap). Develop locally in Docker first, move to a shop mini PC or VPS later.
- Keep relying on Appwrite. No Next.js and no API layer of our own: Appwrite is the backend, Appwrite Functions hold the rules a device must not be trusted with.
- **No blobs, anywhere.** Real tables, typed columns, rows. This was stated repeatedly and is final.
- Backups are our job on self-hosted: nightly database dump plus volumes, copied off-site, restores rehearsed.

**Offline and devices**
- Every device keeps its own local database and works with no network. Appwrite is the hub everyone syncs with.
- Shop devices reach the hub on the LAN; phones and the web app reach it from anywhere through a tunnel. A LAN server alone is not enough, because phones leave the shop and the shop's internet or server can go down.
- Appwrite is not bundled inside Electron: it needs Docker, 16 containers and 4 GB of RAM.
- Devices keep a working set, not the whole database. History outside it is queried from the server.
- Targets: web app, Electron desktop app, React Native mobile app, all on the same data.

**Sync engine**
- Build our own engine, not RxDB: RxDB's Appwrite plugin is beta and browser-only, and its production SQLite storage for Electron and React Native is paid. With append-only money and stock, the remaining conflicts are simple enough to own.
- The engine knows nothing about the business. It is driven by the schema manifest, uses pluggable storage and remote adapters, is tested against a fake server first, and can become an npm package later.
- The earlier idea of a temporary adapter over the current blobs is dropped. The engine is built straight onto real tables.

**Schema**
- One extensive default schema, split into modules, covering what retailers, wholesalers and spare-parts shops need, in Pakistan and elsewhere.
- Changes and client variants are code (modules and client files) that generate real columns and tables. Not runtime plug-and-play, because that would need blobs.
- Changes are additive, versioned, and the accounting core is locked.
- Fields users create in the app live in typed rows, not inside records.

**Ledger**
- One party table for customers and suppliers. Double-entry vouchers underneath, a simple khata on screen.
- Integer paisa, append-only postings, reversals instead of edits, balances and stock derived from entries, device-generated ids and per-device number series.
- Must cover credit sales, part payments, instalments, recovery, supplier credit with long terms, post-dated cheques and mobile wallets.
- A business owner reported supplier khatas running about six months between payments. The system must give the full amount owed, list every bill from that supplier with the supplier's own bill numbers, and help verify the supplier's invoices and statement (§6.6). This is the first slice to build.

**Frontend**
- Keep the current React app, design system, components and list engine. Do not restart the frontend.
- Backend first; the frontend is rewired onto the engine afterwards.
- The frontend stays lean: only the screens owners use every day. Modules get screens when a client needs them.

**Repository and process**
- One monorepo with npm workspaces (`apps/*`, `packages/*`, `backend`), not separate repositories, so domain rules stay identical everywhere.
- Open-source POS projects are not forked. Frappe Books is a reference for ledger modelling only; ERPNext-based ones depend on a different stack, and the rest are young.
- `ARCHITECTURE.md` is the plan and is allowed by `CLAUDE.md`, which also carries the no-blobs rule.

### 2026-12-15, execution start

- Everything in the phases is built now, in one branch and one pull request. Subagents take independent pieces; the main session owns the structure, the contracts and the integration.
- Mistakes are guarded with checks (lint rules, tests, types, schema validation), not new rules in `CLAUDE.md`.
- **TypeScript** for `packages/*` and `backend/`, with strict type checks in CI. `apps/web` stays JavaScript for now.
- **Local database:** SQLite everywhere. The web app uses the official SQLite WASM build with OPFS storage in a worker; tests use the same WASM build in memory; Electron and React Native get their own SQLite adapters.
- **Instalment markup** is recognised as income at the sale: receivables for the full amount, sales for the cash price, markup income for the rest.
- **Credit limits offline:** a device may sell past a party's limit while offline. The sale is flagged for the owner, not blocked.
- **Statement verification** supports both styles: record the balance the supplier claims, and optionally mark each document.
- **Tax:** one tax rate per line, tax columns on documents and lines. FBR reporting comes later.
- **Urdu:** Urdu name columns exist from the start; interface translation comes later.
- **No Docker on the development machine yet:** the local Appwrite setup is written and scripted, and the engine is proven against the fake server until Docker is installed.

### 2026-12-15, integration

- **Quantities** are whole numbers of the base unit. Packs and boxes convert through `unitFactor`.
- **Schema change checks** compare against `main`, so a branch may change the schema many times before it bumps the version once.
- **System rows** (main branch, shop location, pieces unit, the chart of accounts, payment methods, expense categories) have fixed ids. Every device seeds them locally without queueing a write, and the server seed writes the same rows, so a new till works offline from its first minute.
- **Undo** posts a `reversals` document. Until the server marks the source `reversed`, local queries hide any document with a pending reversal.
- **Swap returns** use a "Return credit" payment method on the cash account: the return refunds into it and the new sale is paid from it, so the drawer nets to zero.
- **Receipt numbers** are reserved from the device's series as the bill is charged, so the receipt prints at once and the posting claims the same number.
- **Held bills and purchase drafts** are real tables in a `drafts` module, not local storage, so they survive a reload and follow the shop across tills.
- **Khata screen:** one lean page lists every party with what you owe and what they owe. Opening a party shows its unpaid bills with the supplier's own bill numbers and how late each is, a check against the balance on their statement, the statement with running balances for 3, 6 or 12 months, and a payment form. A payment is allocated to the oldest bills first.
- **Desktop receipts** print silently through the Electron bridge; the browser falls back to the print dialog.
- Follow-ups: a `totalCost` column on `stock_movements` for exact cost of goods per movement, and a flag on payments that leave an advance.


### 2026-12-15, mobile app

- **Scope:** `apps/mobile` is the owner's khata and recovery app: every party's balance, a party's statement (since the balance was last zero, else six months) with unpaid bills, their supplier bill numbers and overdue days, recording payments received or made (oldest bills first), calling, WhatsApp and sharing a plain-text statement, a recovery list ordered by the most overdue bill with ageing buckets, and sync and sign-in. Selling and buying stay on the till.
- **Stack:** Expo SDK 58 with React 19.3 and React Native 0.88, TypeScript, plain React Native styles with tokens copied from the web light theme, and a two-level navigator (tabs plus a party screen) instead of a router.
- **React versions:** the web app keeps React 18 at the root. npm nests React 19, React Native and the Expo runtime under `apps/mobile/node_modules`; Metro pins `react` and `react-native` to that copy, and the tsconfig maps the `react` types the same way. Expo's build tools are hoisted to the root and must find `expo`, so the mobile scripts set `NODE_PATH` to the app's `node_modules`.
- **Appwrite:** the app uses the `appwrite` web SDK, the same `Client` the engine's remote adapter is typed against. It runs on React Native with fetch and WebSocket; the session cookie lives in the native cookie store, which both send. `react-native-appwrite` has its own incompatible `Client`.
- **Device:** the device id and server settings are kept in the secure store. System rows are seeded on every start (seeding skips rows that exist) and the engine is rebuilt when the server or the signed-in user changes, so realtime reconnects with the new session.

### 2026-12-15, merging main's engine and UI split

- Main gained an engine/UI split (#73) while this branch was open. The web app takes its shape: `apps/web/src/engine` (plain JavaScript, one public `index.js`) and `apps/web/src/ui` (React), with ESLint enforcing the boundary and a 200-line file limit.
- Main's blob sync (a JSON outbox in localStorage, per-user documents, `createRecordsSlice`) is not kept: it contradicts the no-blob rule. `engine/` holds this branch's read models and commands over `@orderup/sync` instead.
- Main's error reporting is kept: error kinds, `classifyError`, privacy scrub, the on-device report log, global handlers, per-page error boundaries and Settings › Reports. Reports are written to a `problem_reports` table that syncs like everything else, instead of a separate collection.
- Saving workspace settings (views, fields, keyboard, navigation, account) lives in `ui/features/workspace`, because it depends on UI state shapes; it reaches the database only through the engine's `runCommand` and `defineReadModel`.

