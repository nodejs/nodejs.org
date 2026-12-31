import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import * as importX from 'eslint-plugin-import-x';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  js.configs.recommended,
  tseslint.configs.recommended,
  tseslint.configs.stylistic,
  importX.flatConfigs.typescript,

  {
    ignores: [
      'node_modules',
      '.turbo',
      '.next',
      'build',
      'lcov.info',
      'global.d.ts',
      'junit.xml',
      'storybook-static/**',
      '**/.wrangler',
      '**/.open-next',
      'test-results',
      'playwright-report',
      'dist',
    ],
  },
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  {
    name: '@node-core',
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    rules: {
      '@typescript-eslint/array-type': ['error', { default: 'generic' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-empty-function': 'off',

      'import-x/namespace': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-unresolved': 'off',
      'import-x/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'object',
            'type',
            ['sibling', 'parent'],
            'index',
          ],
          pathGroups: [
            {
              // Subpath imports
              pattern: '#*/**',
              group: 'internal',
              position: 'before',
            },
            {
              pattern: '{.,..}/**/*.css',
              group: 'sibling',
              position: 'after',
            },
            {
              pattern: './**/*.css',
              group: 'sibling',
              position: 'after',
            },
            {
              pattern: '../**/*.css',
              group: 'sibling',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['type'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],

      'no-restricted-syntax': [
        'error',
        {
          selector:
            "ImportDeclaration[source.value='react'][specifiers.0.type='ImportDefaultSpecifier']",
          message:
            'Default React import not allowed since we use the TypeScript jsx-transform. If you need a global type that collides with a React named export (such as `MouseEvent`), try using `globalThis.MouseHandler`',
        },
        {
          selector:
            "ImportDeclaration[source.value='react'] :matches(ImportNamespaceSpecifier)",
          message:
            'Named * React import is not allowed. Please import what you need from React with Named Imports',
        },
      ],

      'object-shorthand': 'error',
      curly: ['error', 'all'],
    },
  },
  {
    name: '@node-core/browser-env',
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    languageOptions: {
      globals: { ...globals.browser },
    },
  },
  {
    name: '@node-core/browser-and-node-env',
    files: [
      '**/__tests__/**/*.{js,jsx,ts,tsx,mjs}',
      '**/*.config.{js,mjs,ts}',
      '**/*.mjs',
      'scripts/**',
    ],
    languageOptions: {
      globals: { ...globals.browser, ...globals.nodeBuiltin },
    },
  },

  // TODO(@alexicum): uncomment to switch to Type Aware rules config:
  // {
  //   files: ['**/*.ts', '**/*.tsx'],
  //   extends: [
  //     tseslint.configs.recommendedTypeChecked,
  //     tseslint.configs.stylisticTypeChecked,
  //   ],
  //   languageOptions: {
  //     parserOptions: {
  //       projectService: true,
  //       tsconfigRootDir: import.meta.dirname,
  //     },
  //   },
  // },
  // {
  //   name: '@node-core/disable-type-aware-rules-for-js',
  //   files: ['**/*.{js,jsx,mjs,cjs}'],
  //   extends: [tseslint.configs.disableTypeChecked],
  // },
]);
