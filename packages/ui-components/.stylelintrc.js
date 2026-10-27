// These are all the custom `@` (at) rules that we use within our custom PostCSS plugins
const CUSTOM_AT_RULES = [
  // Tailwind-specific at-rules
  'apply',
  'layer',
  'responsive',
  'reference',
  'utility',
  'theme',
  'custom-variant',
  'variant',
  'screen',
  'source',
  'tailwind',
  'variants',
];

// Enforces certain selectors to be only in camelCase notation
// We use these for id selectors and classname selectors
const ONLY_ALLOW_CAMEL_CASE_SELECTORS = [
  /^(?:[a-z]+(?:[A-Z][a-z]*)*)$/,
  { message: s => `Expected '${s}' to be in camelCase` },
];

export default {
  extends: ['stylelint-config-standard'],
  plugins: [
    'stylelint-order',
    'stylelint-selector-bem-pattern',
    // Uses "package self-referencing" (https://nodejs.org/api/packages.html#self-referencing-a-package-using-its-name)
    // TODO(@alexicum): move plugin to separate package
    '@node-core/ui-components/src/stylelint/one-utility-class-per-line.js',
  ],
  rules: {
    // Enforces Element Class Names to be camelCase
    'selector-class-pattern': ONLY_ALLOW_CAMEL_CASE_SELECTORS,
    // Enforces Element IDs to be camelCase
    'selector-id-pattern': ONLY_ALLOW_CAMEL_CASE_SELECTORS,
    // Allow Tailwind-based CSS Rules
    'at-rule-no-unknown': [true, { ignoreAtRules: CUSTOM_AT_RULES }],
    // Allow the Global CSS Selector
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['global', 'target-current'] },
    ],
    // Enforces the order of the CSS properties to be in alphabetical order
    'order/properties-alphabetical-order': true,
    'no-descending-specificity': null,
    // Disables the Level-4 Media Queries; Since they're more exotic and less known
    'media-feature-range-notation': 'prefix',
    // Adopts the import notation from `postcss-import`
    'import-notation': 'string',
    // Allow the `@apply` at rule as its part of Tailwind
    'at-rule-no-deprecated': [true, { ignoreAtRules: CUSTOM_AT_RULES }],
    // Tailwind utilities in the `@apply` prelude are not valid CSS syntax
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: CUSTOM_AT_RULES }],
    'nodejs/one-utility-class-per-line': true,
    // We need complex `:not()` for headings with anchor
    'selector-not-notation': null,
  },
};
