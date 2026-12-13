# Project rules

## Code style
- No comments in code. Names and structure must explain the code.
- No new markdown files, except this one and the existing README.
- Keep code minimal and modular. Never repeat markup or logic: if something appears twice, make it a shared component, hook or helper.
- Use one component per file, with a clear, descriptive name.
- `npm run verify` (lint, every test, build) must pass before work is considered done.

## Folder structure (`backend/`)
- `appwrite/`: table, function and bucket definitions included by the root `appwrite.config.json`.
- `functions/gateway/`: the one Appwrite Function: HTTP actions in `src/actions/`, row event handling in `src/events.js` and `src/effects.js`, access rules in `src/policy.js`.

## Folder structure (`src/`)
- `app/`: the app root, navigation metadata (`navigation.js`), route pages (`routes.js`), the keyboard shortcut registry (`shortcuts.js`) and app constants (`config.js`).
- `components/`: generic, reusable UI with no business logic (Button, Card, Dialog, Overlay, DataTable, TextField, SearchField, SegmentedControl, Badge, KeyCombo, Toast, …). Build new UI from these before writing raw elements.
- `features/<feature>/`: everything one feature or page owns: its page, components, Redux slice and helpers. If several features use something, it belongs to the feature that owns the domain (for example product UI lives in `inventory/`).
- `features/views/`: the shared list engine (views, columns, fields, formulas, layouts). Every list page declares its fields and built-in views in a `<feature>List.js`, registers it in `listPages.js` and renders it with `useListView` + `ListView`. Never build a list table by hand.
- `layout/`: the app shell (nav rail with its sliding indicator, phone bottom bar, top bar and its `TopBarActions` slot).
- `hooks/`: generic React hooks (`useForm`, `useModal`, `useSort`, `useAsync`, …).
- `lib/`: pure helpers with no React (formatting, pricing, sorting, search, spreadsheets).
- `services/`: Appwrite client and data access for things the sync engine doesn't own (auth, teams, gateway actions, read-only team tables).
- `store/`: Redux store setup, `createRecordsSlice`, and the bridge to the sync engine (`syncBridge.js`, `recordActions.js`, `docSync.js`).
- `sync/`: the sync engine, the critical core. See "Sync engine" below.
- `theme/`: theme tokens, presets, per-device appearance (theme, text size, density, motion) and the Vite plugin that writes theme CSS and the first-paint script.

## Backend (Appwrite Cloud, Free plan)
- `appwrite.config.json` plus `backend/appwrite/*.json` are the source of truth for the database, tables, bucket and function (`appwrite push`). Change the schema there first, then apply it.
- Stay inside the Free plan: one database (`pos`), one function (`gateway`), one bucket (`avatars`), at most 100 stores (one Appwrite Team per store). Every client write costs about three database writes (row, permission stamp, audit entry), against 250K writes a month.
- Every store-owned row has `storeId` (= the store's Team ID). Filter by it when debugging.
- Access is Appwrite team roles named after capabilities (`sales_create`, `inventory_edit`, …). `backend/functions/gateway/src/policy.js` is the only place that defines capabilities, role presets and each table's read/write/create rules. The frontend imports it from there.
- Clients create rows with `initialPermissions(table, storeId)`. The gateway's row events check access, stamp `rowPermissions`, apply stock, balance and bill-number effects, and write `audit_log`. Never update `quantity`, `balance` or `number` from the client.
- Members, roles, devices, staff PIN login and payments go through the `gateway` function (`{ action, ...input }`). `members`, `role_presets`, `devices`, `secrets`, `stores` and `audit_log` are never written by clients.

## Sync engine (`src/sync/`): critical, read before touching data
- It is the only path between local state and the database for store data (`products`, `stock_moves`, `parties`, `sales`, `purchases`, `expenses`, `drafts`), store config (`store_config`) and account prefs. It has no React, Redux or app imports; ESLint enforces this, and app code may import it only through `src/sync/index.js`.
- Redux record slices are read-only projections of the engine's view. Features change data only through the thunks in `store/recordActions.js` (`createRecord`, `updateRecord`, `removeRecord`, `runAction`), never by reducing records locally.
- Never write whole documents or blobs. Creates send one validated row; updates send only the fields that changed; settings and config change through path ops (`set`, `unset`, `add`, `pull`) merged into the server's current value. A save that would erase anything it didn't target is refused.
- Never drop a change silently. Network, 429 and 5xx failures retry forever with backoff; an ended session pauses saving; anything the server refuses becomes an issue the user sees and must retry or discard themselves. Invalid data is rejected at the call site with a clear message, never truncated, coerced or zeroed.
- Never compute stock, balances or bill numbers on the client and write them. The gateway applies them; `src/sync/effects.js` only predicts them for display and must mirror `backend/functions/gateway/src/effects.js` (a test checks this).
- Gateway actions called through the engine must be idempotent, because a change can be sent more than once (`requestId`, expected counts).
- Any change in `src/sync/`, `store/syncBridge.js`, `store/docSync.js`, `store/recordActions.js` or the gateway's effects needs tests in `src/sync/tests/` that fail without it. Run `npm run test:sync`. Never weaken or delete an existing sync test to make a change pass.
- A new synced table needs, in the same change: its columns in `backend/appwrite/tables.json`, its rules in `src/sync/schema.js`, a `TABLE_POLICIES` entry, gateway events in `backend/appwrite/functions.json`, and an entry in `store/syncedTables.js`.

## Design
- The OrderUp design system is the spec: https://claude.ai/artifact/4VvqyNookqwpNY1ZpyoguW. Its rail, icons, divider lines, corner rounding, spacing, colours and fonts are deliberate. Refactors must keep every component pixel-identical to it. Never restyle or "improve" the design unless explicitly asked.
- Shared components in `components/` implement the design system's components. Before changing one, check every page that uses it.
- Products are text-first: show names with `ProductName` and tiles with `ProductTile`; never show a grey placeholder image.
- Keyboard first: declare every shortcut in `src/app/shortcuts.js`, bind it with `useShortcut` and show it on its control (`shortcut` prop or `KeyCombo`). Focus lands in the page's main field and returns there after each action.
- Undo, don't ask: reversible actions show a toast with Undo (`useToast`) instead of a confirmation dialog.
- Only `transform` and `opacity` animate, using the `duration-*` tokens so the Motion settings apply. The two signature motions (splash in `app/splash.js`, rail glide in `layout/useRailIndicator.js`) use GSAP from `lib/motion.js`, which follows the Speed setting and `prefersStillness()`.

## Theming
- All colours come from theme tokens. Never hard-code colours.
- Tailwind only exposes theme tokens (`bg-surface`, `text-text`, `text-text-muted`, `bg-accent`, `bg-success-soft text-success-text`, `rounded-lg`, `shadow-card`, `h-control-md`, `text-title-2`, …), so raw palette classes like `bg-red-500` will not work.
- Never build Tailwind class names dynamically (`btn-${variant}`). Tailwind only generates classes it finds written out in full, so map values to complete class names.
- To add a theme, drop a JSON file in `src/theme/presets/`. It is picked up automatically, appears in Settings, and may use `"extends": "<theme id>"` to override only some values. Adding a theme must never require code changes.
- To add a new token, add it to `src/theme/tokens.js` and `light.json`, the base theme.
- Appearance settings are per device (localStorage), not synced to the account. Components never check which theme is on; they only read tokens.

## Git workflow
- Never commit or push unless asked. Do new work on a new branch, never directly on `main`.
- When the work on a branch is finished, always end by asking whether to open a pull request with the GitHub CLI (`gh pr create`). Open it only after a yes.
