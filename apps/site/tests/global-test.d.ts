/**
 * Extends the global 'mdast' Data interface to include `hProperties`.
 *
 * NOTE: website package inherits `mdast-util-to-hast` transitively,
 * but the test runner and `tsconfig.test.json` lacks this direct dependency.
 * This declaration patches the types for standalone type-checking of unit tests.
 */

import 'mdast';

declare module 'mdast' {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Data {
    hProperties?: Record<string, string | boolean | number> | undefined;
  }
}
