import { writeFileSync } from 'node:fs';

import generateSearchData from './generate.mjs';

const searchData = await generateSearchData();

writeFileSync(
  new URL(`../../public/search-data.json`, import.meta.url),
  JSON.stringify(searchData),
  'utf8'
);
