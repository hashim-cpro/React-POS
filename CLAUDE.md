# Project rules

## Code style
- No comments in code. Names and structure must explain the code.
- No new markdown files, except this one and the existing README.
- Keep code minimal and modular. Never repeat markup or logic: if something appears twice, make it a shared component, hook or helper.
- Use one component per file, with a clear, descriptive name.
- ESLint must pass (`npm run lint`), the tests must pass (`npm test`) and the build must succeed (`npm run build`) before work is considered done.

## Folder structure (`src/`)
`src/` has two sides with a hard boundary, enforced by ESLint:

- `engine/`: the sync engine and everything that talks to the backend. Plain JavaScript, no React, no JSX. Stricter rules apply (see below).
  - `index.js`: the engine's only public API. The UI imports the engine through this file and nothing else.
  - `backend/`: Appwrite config and client, auth, profile pictures, user documents, reports. Only the engine imports `appwrite`.
  - `sync/`: the sync engine (`createSyncEngine`: change outbox, debounced saves, one save at a time, retries with backoff, offline hold, local snapshot) and its Redux slice.
  - `records/`: `createRecordsSlice`, the slice factory for synced record lists.
  - `reporting/`: error capture, privacy scrub, the on-device report log and upload, global error handlers.
  - `errors/`: `EngineError`, error kinds and `classifyError`.
  - `storage/`: `localStorage` access with an in-memory fallback.
  - `__tests__/`: Vitest tests for all of the above.
- `ui/`: everything React.
  - `app/`: the app root, the Redux store (`store.js`), navigation metadata (`navigation.js`), route pages (`routes.js`) and the keyboard shortcut registry (`shortcuts.js`).
  - `components/`: generic, reusable UI with no business logic (Button, Card, Dialog, Overlay, DataTable, TextField, SearchField, SegmentedControl, Badge, KeyCombo, Toast, ErrorBoundary, …). Build new UI from these before writing raw elements.
  - `features/<feature>/`: everything one feature or page owns: its page, components, Redux slice and helpers. If several features use something, it belongs to the feature that owns the domain (for example product UI lives in `inventory/`).
  - `features/views/`: the shared list engine (views, columns, fields, formulas, layouts). Every list page declares its fields and built-in views in a `<feature>List.js`, registers it in `listPages.js` and renders it with `useListView` + `ListView`. Never build a list table by hand.
  - `features/reports/`: the Reports section in Settings (report a problem, recent problems).
  - `layout/`: the app shell (nav rail with its sliding indicator, phone bottom bar, top bar and its `TopBarActions` slot, sync status).
  - `hooks/`: generic React hooks (`useForm`, `useModal`, `useSort`, `useAsync`, …).
  - `theme/`: theme tokens, presets, per-device appearance (theme, text size, density, motion) and the Vite plugin that writes theme CSS and the first-paint script.
- `lib/`: pure helpers with no React, shared by both sides (formatting, pricing, sorting, search, spreadsheets, `appConfig.js` app constants). `lib/` never imports from `ui/`.

## Size and boundaries
- Every file under `src/` stays at or below 200 lines (ESLint `max-lines`). Split a file before it grows past that.
- `ui/` imports the engine only from `engine/index.js` and never imports `appwrite`. `engine/` and `lib/` never import `ui/` or React.

## Sync engine rules (`src/engine/`)
- Every behaviour change comes with a test in `src/engine/__tests__/`, and `npm run test:engine` must pass.
- Engine code takes its dependencies (backend calls, storage, timers, clock) as parameters, so tests run without a browser or a server. The default instances live in `sync/syncEngine.js` and `reporting/reporter.js`.
- Backend calls go through `backend/guarded.js`, so every failure becomes an `EngineError` with a `kind` and `retryable` flag.
- Never swallow an error silently: classify it and send it to the reporter with an `area` and `context`.
- Never let a failed load overwrite server data: collections that failed to load stay blocked until they load again.

## Error handling
- Every route page has its own `ErrorBoundary`, and the app root has one too. Boundaries report what they catch.
- Uncaught errors, unhandled promise rejections and unexpected rejected thunks are reported automatically.
- Reports never contain emails, long numbers or secrets: route text through `scrub`.
- Users see recent problems and can write a report in Settings › Reports. Reports upload to the Appwrite collection in `VITE_REPORTS_COLLECTION` when it is set; otherwise they stay on the device.

## Design
- The OrderUp design system is the spec: https://claude.ai/artifact/4VvqyNookqwpNY1ZpyoguW. Its rail, icons, divider lines, corner rounding, spacing, colours and fonts are deliberate. Refactors must keep every component pixel-identical to it. Never restyle or "improve" the design unless explicitly asked.
- Shared components in `ui/components/` implement the design system's components. Before changing one, check every page that uses it.
- Products are text-first: show names with `ProductName` and tiles with `ProductTile`; never show a grey placeholder image.
- Keyboard first: declare every shortcut in `src/ui/app/shortcuts.js`, bind it with `useShortcut` and show it on its control (`shortcut` prop or `KeyCombo`). Focus lands in the page's main field and returns there after each action.
- Undo, don't ask: reversible actions show a toast with Undo (`useToast`) instead of a confirmation dialog.
- Only `transform` and `opacity` animate, using the `duration-*` tokens so the Motion settings apply. The two signature motions (splash in `ui/app/splash.js`, rail glide in `ui/layout/useRailIndicator.js`) use GSAP from `lib/motion.js`, which follows the Speed setting and `prefersStillness()`.

## Theming
- All colours come from theme tokens. Never hard-code colours.
- Tailwind only exposes theme tokens (`bg-surface`, `text-text`, `text-text-muted`, `bg-accent`, `bg-success-soft text-success-text`, `rounded-lg`, `shadow-card`, `h-control-md`, `text-title-2`, …), so raw palette classes like `bg-red-500` will not work.
- Never build Tailwind class names dynamically (`btn-${variant}`). Tailwind only generates classes it finds written out in full, so map values to complete class names.
- To add a theme, drop a JSON file in `src/ui/theme/presets/`. It is picked up automatically, appears in Settings, and may use `"extends": "<theme id>"` to override only some values. Adding a theme must never require code changes.
- To add a new token, add it to `src/ui/theme/tokens.js` and `light.json`, the base theme.
- Appearance settings are per device (localStorage), not synced to the account. Components never check which theme is on; they only read tokens.

## Git workflow
- Never commit or push unless asked. Do new work on a new branch, never directly on `main`.
- When the work on a branch is finished, always end by asking whether to open a pull request with the GitHub CLI (`gh pr create`). Open it only after a yes.
