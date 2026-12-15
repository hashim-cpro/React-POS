import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/noComments.js";

const project = { rules: { "no-comments": noComments } };

const forbid = (patterns) => ["error", { patterns: patterns.map((group) => ({ group: [group], message: `This layer must not depend on ${group}.` })) }];

export default tseslint.config(
  { ignores: ["**/dist", "**/node_modules", "**/generated", "apps/mobile/.expo", "**/build"] },
  {
    plugins: { project },
    rules: { "project/no-comments": "error" },
  },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true }, sourceType: "module" },
    },
    settings: { react: { version: "18.3" } },
    plugins: { react, "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      "react/jsx-no-target-blank": "off",
      "react/prop-types": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [...tseslint.configs.strict],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
    },
  },
  {
    files: ["apps/mobile/**/*.{ts,tsx}"],
    settings: { react: { version: "19.3" } },
    plugins: { react, "react-hooks": reactHooks },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      "react/prop-types": "off",
      "no-restricted-imports": forbid(["@orderup/web", "@orderup/desktop", "**/apps/web/**", "**/apps/desktop/**", "node-appwrite"]),
    },
  },
  {
    files: ["apps/web/src/**/*.{js,jsx}"],
    rules: { "max-lines": ["error", { max: 200, skipBlankLines: true }] },
  },
  {
    files: ["apps/web/src/ui/**/*.{js,jsx}", "apps/web/src/main.jsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["**/engine/*", "!**/engine/index"], message: "Import the engine only through src/engine/index.js." },
            { group: ["appwrite", "node-appwrite"], message: "Only the engine talks to Appwrite." },
            { group: ["@orderup/sync", "@orderup/sync/*", "@orderup/books", "@orderup/backend", "@orderup/backend/*"], message: "Only the engine talks to the local database and the books." },
            { group: ["@orderup/desktop", "**/apps/desktop/**"], message: "The web app never depends on the desktop shell." },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/src/engine/**/*.js", "apps/web/src/lib/**/*.js"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["**/ui/**", "**/ui"], message: "The engine and lib never import UI code." },
            { group: ["react", "react-dom", "react-redux", "react-router-dom", "@orderup/sync/react"], message: "The engine and lib are plain JavaScript without React." },
            { group: ["node-appwrite", "@orderup/desktop", "**/apps/desktop/**"], message: "The web engine never depends on server or desktop code." },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/src/engine/**/*.jsx", "apps/web/src/lib/**/*.jsx"],
    rules: { "no-restricted-syntax": ["error", { selector: "Program", message: "No JSX in the engine or lib." }] },
  },
  {
    files: ["packages/domain/**"],
    rules: { "no-restricted-imports": forbid(["react", "react-*", "appwrite", "node-appwrite", "@orderup/*", "**/apps/**", "**/backend/**"]) },
  },
  {
    files: ["packages/sync/src/**"],
    ignores: ["packages/sync/src/react/**", "packages/sync/src/adapters/**"],
    rules: { "no-restricted-imports": forbid(["react", "react-*", "appwrite", "node-appwrite", "@orderup/*", "**/apps/**", "**/backend/**"]) },
  },
  {
    files: ["packages/books/src/**"],
    rules: { "no-restricted-imports": forbid(["react", "react-*", "appwrite", "node-appwrite", "@orderup/web", "@orderup/backend", "**/apps/**", "**/backend/**"]) },
  },
  {
    files: ["backend/**"],
    rules: { "no-restricted-imports": forbid(["react", "react-*", "**/apps/**", "@orderup/web"]) },
  },
);
