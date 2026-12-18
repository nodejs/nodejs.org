'use strict';

import { readFile, glob } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

/**
 * This method is used to generate the Node.js Website Download Snippets
 * for self-consumption during RSC and Static Builds
 *
 * Snippets are locale-agnostic: their natural-language comments are i18n
 * messages (`layouts.download.codeBox.snippets`) resolved at render time
 *
 * @returns {Promise<Array<import('../../types').DownloadSnippet>>}
 */
export default async function generateDownloadSnippets() {
  // Creates the base path for the snippets for Node to read from
  const basePath = join(process.cwd(), 'snippets/download');

  // Note that we get the files original language (Bash/PowerShell, etc)
  const filenames = await Array.fromAsync(glob('**/*.bash', { cwd: basePath }));

  return Promise.all(
    filenames.map(async filename => ({
      name: basename(filename, extname(filename)),
      language: extname(filename).slice(1),
      content: await readFile(join(basePath, filename), 'utf-8'),
    }))
  );
}
