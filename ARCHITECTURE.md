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

- Appwrite 2.x self-hosted with Docker Compose, PostgreSQL as its database, combined worker topology (16 containers).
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
- **numbering**: hands out and checks document number series for each device.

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
- `branch`: only rows of the device's branch.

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
| sales | `sales`, `sale_lines`, `sale_returns`, `sale_return_lines`, `held_sales` |
| purchasing | `purchases`, `purchase_lines`, `purchase_returns`, `purchase_return_lines` |
| money | `accounts`, `payment_methods`, `payments`, `payment_allocations`, `expenses`, `expense_categories` |
| ledger | `vouchers`, `voucher_lines` |
| cheques | `cheques`, `cheque_events` |
| instalments | `instalment_plans`, `instalment_dues` |
| recovery | `recovery_promises`, `reminders` |
| cash | `cash_sessions`, `cash_counts` |
| tax | `tax_rates`, with tax columns on documents and lines |
| workspace | `views`, `view_columns`, `view_filters`, `user_preferences`, `custom_fields`, `custom_field_values` |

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

## 7. Repository layout

### Now

A single Vite React app in `src/`, with Redux slices per feature and a blob persistence layer (`store/persistence.js`, `services/userDocuments.js`) that the new design removes.

### Target

```
apps/web          the current app, moved from src/
apps/desktop      Electron shell around apps/web
apps/mobile       Expo app
packages/domain   business rules, no React, no Appwrite
packages/sync     the engine, no business knowledge
backend/          schema, client variants, generator, Functions, seed, backup scripts
ARCHITECTURE.md   this file
```

npm workspaces in this repository. One repository keeps the domain rules identical everywhere. Each package has its own `package.json` and tests, so splitting one out later is a release, not a rewrite. `CLAUDE.md`'s folder rules are updated when the move happens.

## 8. Phases

Each phase ends with `npm run lint`, `npm run build` and its tests passing.

| # | Phase | Done when |
| --- | --- | --- |
| 0 | Foundations | This file is agreed. Appwrite 2.x with PostgreSQL runs locally in Docker. The repository uses workspaces with the app in `apps/web`, unchanged in behaviour. |
| 1 | Schema | Every module in §6.1 is in `backend/schema/`. The generator produces `appwrite.config.json` and `manifest.json`, the schema pushes to the local server, and seed data loads. |
| 2 | Domain | `packages/domain` implements every posting rule, allocation, instalment schedules and ageing, with tests for each rule and invariant. |
| 3 | Engine | `packages/sync` passes scenario tests against the fake server: two devices, offline writes, retries, rejection, reconnects, scope, migrations. Then the same suite passes against the local Appwrite. |
| 4 | Functions | `post-document`, `audit` and `numbering` are deployed locally and covered by tests. |
| 5 | Frontend migration | Each feature reads and writes through the engine: inventory, then parties, sales, purchases, expenses, views and preferences. The blob layer and its environment variables are deleted. |
| 6 | Ledger screens | Khata, payments and allocation, recovery, cheques, instalments and day close, built from the existing components and list engine. |
| 7 | Deployment | A hub server is set up with a tunnel and nightly off-site backups, and a restore has been rehearsed. |
| 8 | Desktop | The Electron app wraps `apps/web`, finds the hub on the LAN, and prints thermal receipts. |
| 9 | Mobile | The Expo app uses `packages/sync` and `packages/domain` with SQLite. |

## 9. Open questions

- **Instalment markup:** recognise it all as income at the sale, or as each instalment is paid.
- **Local database on the web:** SQLite in WASM (same SQL everywhere) or IndexedDB. SQLite is the current lean.
- **Existing data:** whether anything stored in the current blobs must be imported into the new tables.
- **Credit limits offline:** whether a device may sell on credit past a party's limit while offline, and flag it later.
- **Instance per business or shared server:** this design assumes one Appwrite per business. A shared server for many businesses would rule out client-specific tables.
- **Tax:** which sales tax rules and FBR POS invoice reporting are needed in the first release.
- **Language:** when Urdu labels and receipts arrive.
