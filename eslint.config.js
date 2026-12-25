import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const PARENT_FOLDER = {
  regex: '^\\.\\./',
  message: 'Import by absolute path from outside the script folder.',
};

const forbidImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

const forbidOtherPages = (module) => ({
  files: [`src/modules/${module}/**/*.{ts,tsx}`],
  rules: forbidImports(PARENT_FOLDER, {
    regex: `^(client/|modules/(?!${module}/)\\w+/pages/)`,
    message: 'A module must not import the app or the pages of another module.',
  }),
});

export default defineConfig(
  { ignores: ['dist', 'test-results', 'playwright-report'] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      'react-hooks/exhaustive-deps': 'error',
      curly: 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts'],
    rules: forbidImports(PARENT_FOLDER),
  },
  {
    files: ['src/common/**/*.{ts,tsx}'],
    rules: forbidImports(PARENT_FOLDER, {
      regex: '^(client|modules)/',
      message: 'Shared code must not import the app or a module.',
    }),
  },
  {
    files: ['src/modules/connection/**/*.{ts,tsx}'],
    rules: forbidImports(PARENT_FOLDER, {
      regex: '^(client/|modules/(entry|room|root|rules)/)',
      message: 'The connection module must not know the screens.',
    }),
  },
  ...['entry', 'room', 'rules'].map(forbidOtherPages),
  { files: ['*.config.{js,ts}'], languageOptions: { globals: globals.node } },
);
