# Project rules

## Code style
- No comments in code. Names and structure must explain the code.
- No new markdown files, except this one and the existing README.
- Keep code minimal and modular. Never repeat markup or logic: if something appears twice, make it a shared component, hook or helper.
- Use one component per file, with a clear, descriptive name.
- ESLint must pass (`npm run lint`) and the build must succeed (`npm run build`) before work is considered done.

## Folder structure (`src/`)
- `app/`: the app root, routes and navigation (`navigation.js`), plus app constants (`config.js`).
- `components/`: generic, reusable UI with no business logic (Button, Card, Modal, FormModal, DataTable, FormField, …). Build new UI from these before writing raw elements.
- `features/<feature>/`: everything one feature or page owns: its page, components, Redux slice and helpers. If several features use something, it belongs to the feature that owns the domain (for example product UI lives in `inventory/`).
- `layout/`: the app shell (sidebar, top bar).
- `hooks/`: generic React hooks (`useForm`, `useModal`, `useSort`, `useAsync`, …).
- `lib/`: pure helpers with no React (formatting, pricing, sorting, search, spreadsheets).
- `services/`: Appwrite client and data access.
- `store/`: Redux store setup, persistence and `createRecordsSlice`.
- `theme/`: theme tokens, presets and theme application.

## Design
- The visual design is intentional: icons, divider lines, corner rounding, spacing, colours and fonts are all deliberate. Refactors must keep every component pixel-identical. Never restyle or "improve" the design unless explicitly asked.
- Shared components in `components/` reproduce the existing markup and classes exactly. Before changing one, check every page that uses it.

## Theming
- All colours come from theme tokens. Never hard-code colours.
- Tailwind only exposes theme colours (`bg-bg-secondary`, `text-text-primary`, `bg-accent-primary`, …), so raw palette classes like `bg-red-500` will not work.
- Never build Tailwind class names dynamically (`btn-${variant}`). Tailwind only generates classes it finds written out in full, so map values to complete class names.
- To add a theme, drop a JSON file in `src/theme/presets/`. It is picked up automatically, appears in Settings, and may use `"extends": "<theme id>"` to override only some values. Adding a theme must never require code changes.
- To add a new token, add it to `src/theme/tokens.js` and `light.json`, the base theme.

## Git workflow
- Never commit or push unless asked. Do new work on a new branch, never directly on `main`.
- When the work on a branch is finished, always end by asking whether to open a pull request with the GitHub CLI (`gh pr create`). Open it only after a yes.
