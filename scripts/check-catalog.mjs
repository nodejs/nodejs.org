// Fails if a dependency used by more than one workspace package isn't
// referenced through the pnpm catalog, or if a catalog entry is unused.
// See docs/dependency-pinning.md
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DEP_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
];

// Workspace package paths, root included, as pnpm sees them
const workspaces = JSON.parse(
  execFileSync('pnpm', ['ls', '-r', '--depth', '-1', '--json'], {
    encoding: 'utf8',
  })
).map(({ path }) => path);

// Dependency name -> [{ pkg, spec }]
const usage = new Map();

for (const dir of workspaces) {
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

  for (const field of DEP_FIELDS) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (!usage.has(name)) {
        usage.set(name, []);
      }

      usage.get(name).push({ pkg: manifest.name, spec });
    }
  }
}

// Top-level keys of the `catalog:` block in pnpm-workspace.yaml
const workspaceYaml = readFileSync('pnpm-workspace.yaml', 'utf8');
const catalogBlock = workspaceYaml.split(/^catalog:\n/m)[1] ?? '';
const catalog = new Set(
  catalogBlock
    .split(/^\S/m)[0] // stop at the next top-level key
    .matchAll(/^ {2}'?([^'\s:#][^':]*)'?:/gm)
    .map(([, name]) => name)
);

const problems = [];

for (const [name, uses] of usage) {
  const packages = new Set(uses.map(({ pkg }) => pkg));
  const literal = uses.filter(
    ({ spec }) => !spec.startsWith('catalog:') && !spec.startsWith('workspace:')
  );

  if (packages.size > 1 && literal.length > 0) {
    const where = literal.map(({ pkg, spec }) => `${pkg} (${spec})`).join(', ');
    problems.push(`${name} is shared but not from the catalog in: ${where}`);
  }

  if (
    uses.some(({ spec }) => spec.startsWith('catalog:')) &&
    !catalog.has(name)
  ) {
    problems.push(`${name} uses catalog: but has no catalog entry`);
  }
}

for (const name of catalog) {
  if (!usage.has(name)) {
    problems.push(`catalog entry ${name} is unused`);
  }
}

if (problems.length > 0) {
  console.error(problems.map(problem => `✖ ${problem}`).join('\n'));
  process.exitCode = 1;
}
