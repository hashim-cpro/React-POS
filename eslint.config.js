import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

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
    files: ['src/**/*.{js,jsx}'],
    rules: {
      'max-lines': ['error', { max: 200, skipBlankLines: true }],
    },
  },
  {
    files: ['src/ui/**/*.{js,jsx}', 'src/main.jsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/engine/*', '!**/engine/index'], message: 'Import the engine only through src/engine/index.js.' },
            { group: ['appwrite'], message: 'Only the engine talks to Appwrite.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/engine/**/*.js', 'src/lib/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/ui/**', '**/ui'], message: 'The engine and lib never import UI code.' },
            { group: ['react', 'react-dom', 'react-redux', 'react-router-dom'], message: 'The engine and lib are plain JavaScript without React.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/engine/**/*.jsx', 'src/lib/**/*.jsx'],
    rules: { 'no-restricted-syntax': ['error', { selector: 'Program', message: 'No JSX in the engine or lib.' }] },
  },
]
