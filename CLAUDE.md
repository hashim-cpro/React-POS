# Project rules

## Guard mistakes with checks, not rules
- When something goes wrong, do not add a rule to this file. Add the check that would have caught it: a lint rule, a test, a type, a schema validation or a build check. A mistake fixed this way cannot come back silently.
- Rules in this file are only for what no check can express.

## Code style
- No comments in code. Names and structure must explain the code.
- No new markdown files, except this one, the existing README and `ARCHITECTURE.md`.
- `ARCHITECTURE.md` is the system design and plan. Follow it, and update it in the same branch whenever a decision changes.
- No blobs: business data lives in real tables with typed columns, on the server and on the device. Never store records as JSON strings or in catch-all columns.
- Keep code minimal and modular. Never repeat markup or logic: if something appears twice, make it a shared component, hook or helper.
- Use one component per file, with a clear, descriptive name.
- `npm run check` (lint, type checks, tests, build) must pass before work is considered done.

## Repository layout
- npm workspaces. `ARCHITECTURE.md` §7 describes the layout and the dependency direction, which ESLint enforces.
- `apps/web/`: the React app. `apps/desktop/`: the Electron shell. `apps/mobile/`: the Expo app.
- `packages/domain/`: business rules in TypeScript, no React, no Appwrite. `packages/sync/`: the sync engine in TypeScript, no business knowledge. `packages/books/`: the domain running over the engine (posting, numbering, khata, payments).
- `backend/`: the schema as code, the generator, Appwrite Functions, seed data and the local server setup.

## Web app folder structure (`apps/web/src/`)
`apps/web/src/` has two sides with a hard boundary, enforced by ESLint:

- `engine/`: everything that talks to the local database, the books and the backend. Plain JavaScript, no React, no JSX.
  - `index.js`: the engine's only public API. The UI imports the engine through this file and nothing else.
  - `database.js`, `start.js`, `writeQueue.js`, `readModels.js`, `watchQuery.js`, `commands.js`: the `@orderup/sync` engine on this device, its start-up, the serial write queue, read models that load Redux slices from tables, live queries and commands.
  - `<feature>/`: the ledger glue for inventory, sales, purchases, expenses, khata and drafts: read models, commands, and mappers between rows and what the screens show.
  - `loaded.js`: the actions read models dispatch; slices handle them in `extraReducers`.
  - `backend/`: the Appwrite client and the hub connection, auth, profile pictures and problem reports. Only the engine imports `appwrite`, `@orderup/sync`, `@orderup/books` and `@orderup/backend`.
  - `sync/`: the sync status slice.
  - `reporting/`: error capture, privacy scrub, the on-device report log and upload, global error handlers.
  - `errors/`: `EngineError`, error kinds and `classifyError`.
  - `storage/`: `localStorage` access with an in-memory fallback.
  - `__tests__/`: Vitest tests for all of the above.
- `ui/`: everything React.
  - `app/`: the app root, the Redux store (`store.js`), navigation metadata (`navigation.js`), route pages (`routes.js`) and the keyboard shortcut registry (`shortcuts.js`).
  - `components/`: generic, reusable UI with no business logic (Button, Card, Dialog, Overlay, DataTable, TextField, SearchField, SegmentedControl, Badge, KeyCombo, Toast, ErrorBoundary, …). Build new UI from these before writing raw elements.
  - `features/<feature>/`: everything one feature or page owns: its page, components, Redux slice and helpers. If several features use something, it belongs to the feature that owns the domain (for example product UI lives in `inventory/`).
  - `features/views/`: the shared list engine (views, columns, fields, formulas, layouts). Every list page declares its fields and built-in views in a `<feature>List.js`, registers it in `listPages.js` and renders it with `useListView` + `ListView`. Never build a list table by hand.
  - `features/workspace/`: saving views, fields, keyboard, navigation and account preferences to their tables, through the engine's `runCommand` and `defineReadModel`.
  - `features/reports/`: the Reports section in Settings (report a problem, recent problems).
  - `layout/`: the app shell (nav rail with its sliding indicator, phone bottom bar, top bar and its `TopBarActions` slot, sync status).
  - `hooks/`: generic React hooks (`useForm`, `useModal`, `useSort`, `useAsync`, …).
  - `theme/`: theme tokens, presets, per-device appearance (theme, text size, density, motion) and the Vite plugin that writes theme CSS and the first-paint script.
- `lib/`: pure helpers with no React, shared by both sides (formatting, pricing, sorting, search, spreadsheets, `appConfig.js` app constants). `lib/` never imports from `ui/`.

## Size and boundaries
- Every file under `apps/web/src/` stays at or below 200 lines (ESLint `max-lines`). Split a file before it grows past that.
- `ui/` imports the engine only from `engine/index.js`. `engine/` and `lib/` never import `ui/` or React.

## Engine rules (`apps/web/src/engine/`)
- Every behaviour change comes with a test in `engine/__tests__/`.
- Never swallow an error silently: classify it and send it to the reporter with an `area` and `context`.

## Error handling
- Every route page has its own `ErrorBoundary`, and the app root has one too. Boundaries report what they catch.
- Uncaught errors, unhandled promise rejections, failed writes and loads, and unexpected rejected thunks are reported automatically.
- Reports never contain emails, long numbers or secrets: route text through `scrub`.
- Users see recent problems and can write a report in Settings › Reports. Reports are saved as `problem_reports` rows and sync like any other table.

## Design
- The OrderUp design system is the spec: https://claude.ai/artifact/4VvqyNookqwpNY1ZpyoguW. Its rail, icons, divider lines, corner rounding, spacing, colours and fonts are deliberate. Refactors must keep every component pixel-identical to it. Never restyle or "improve" the design unless explicitly asked.
- Shared components in `ui/components/` implement the design system's components. Before changing one, check every page that uses it.
- Products are text-first: show names with `ProductName` and tiles with `ProductTile`; never show a grey placeholder image.
- Keyboard first: declare every shortcut in `ui/app/shortcuts.js`, bind it with `useShortcut` and show it on its control (`shortcut` prop or `KeyCombo`). Focus lands in the page's main field and returns there after each action.
- Undo, don't ask: reversible actions show a toast with Undo (`useToast`) instead of a confirmation dialog.
- Only `transform` and `opacity` animate, using the `duration-*` tokens so the Motion settings apply. The two signature motions (splash in `ui/app/splash.js`, rail glide in `ui/layout/useRailIndicator.js`) use GSAP from `lib/motion.js`, which follows the Speed setting and `prefersStillness()`.

## Theming
- All colours come from theme tokens. Never hard-code colours.
- Tailwind only exposes theme tokens (`bg-surface`, `text-text`, `text-text-muted`, `bg-accent`, `bg-success-soft text-success-text`, `rounded-lg`, `shadow-card`, `h-control-md`, `text-title-2`, …), so raw palette classes like `bg-red-500` will not work.
- Never build Tailwind class names dynamically (`btn-${variant}`). Tailwind only generates classes it finds written out in full, so map values to complete class names.
- To add a theme, drop a JSON file in `apps/web/src/ui/theme/presets/`. It is picked up automatically, appears in Settings, and may use `"extends": "<theme id>"` to override only some values. Adding a theme must never require code changes.
- To add a new token, add it to `apps/web/src/ui/theme/tokens.js` and `light.json`, the base theme.
- Appearance settings are per device (localStorage), not synced to the account. Components never check which theme is on; they only read tokens.

## Git workflow
- Never commit or push unless asked. Do new work on a new branch, never directly on `main`.
- When the work on a branch is finished, always end by asking whether to open a pull request with the GitHub CLI (`gh pr create`). Open it only after a yes.
