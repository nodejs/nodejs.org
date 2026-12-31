/** @file Recursively copies `.d.css.ts` files from `src` to `dist`. */

import fs from 'node:fs';

fs.cpSync('src', 'dist', {
  recursive: true,
  force: true, // rewrite existing
  errorOnExist: false,
  filter: src => {
    const stat = fs.statSync(src);
    return stat.isDirectory() || src.endsWith('.d.css.ts');
  },
});
