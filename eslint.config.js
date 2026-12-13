import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

const UI_PACKAGES = ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit', 'react-router-dom']
const APP_FOLDER_NAMES = ['app', 'components', 'features', 'hooks', 'layout', 'lib', 'services', 'store', 'theme']
const APP_IMPORTS = APP_FOLDER_NAMES.flatMap((folder) => [`**/src/${folder}/**`, `../${folder}/**`, `../../${folder}/**`])

const syncBoundary = (files, packages) => [
  {
    files,
    ignores: ['src/sync/tests/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: packages.map((name) => ({ name, message: 'The sync engine must stay independent of the UI, Redux and the app. Inject what it needs instead.' })),
          patterns: [{ group: APP_IMPORTS, message: 'The sync engine must not import app code. The app depends on the engine, never the other way round.' }],
        },
      ],
    },
  },
]

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-target-blank': 'off',
      'react/prop-types': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['backend/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/sync/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/sync/*'], message: 'The sync engine is the critical core. Import it only through src/sync/index.js.' }] }],
    },
  },
  ...syncBoundary(['src/sync/**/*.js'], ['appwrite', ...UI_PACKAGES]),
  ...syncBoundary(['src/sync/appwriteTransport.js'], UI_PACKAGES),
]
