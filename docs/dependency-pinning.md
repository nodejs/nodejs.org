## Dependency Pinning

Based on the initial discussions from [this discussion thread](https://github.com/nodejs/nodejs.org/discussions/5491), we've decided to use a more strict strategy for handling dependencies within the Node.js Website.

The intent here is to prevent the build process, or the website itself, from breaking due to changes in dependencies. As some dependencies do not respect semantic versioning, this is a real concern. Pinning dependencies also ensures that we stay fixed on a specific dependency version. For security updates, Dependabot is still configured to give us security alerts when specific dependencies got security advisories.

### When adding dependencies

The following recommendations are in order when adding a new dependency:

- A dependency should be a `dependencies` if it is part of the build process of the Website or used within runtime code.
  - Some non-code dependencies are required for the bootstrap of the repository. They are either used on basic build scripts or Git Hooks. Examples include `husky`, `lint-staged` and others.
- A dependency should be a `devDependencies` if it is not invoked anywhere within the codebase.
  - This applies to runtimes, tooling, utility/dev-only commands, type packages and others
- Sometimes, a dependency should be a `devDependency` even if invoked within the codebase, but only used within a development environment or during a test runner. Examples include `storybook` and others.
- A dependency should be a `peerDependencies` if it is a runtime dependency of the Website, but the Website itself does not install it. Examples include `react`, `react-dom` and others.

### When pinning dependencies

When adding dependencies, you should consider if that dependency should be saved as an exact dependency (`--save-exact`) or use either a `^` or `~` version range operator. The following guidelines are in order:

- A dependency, in general, should be pinned to its exact dependency if it's either a tooling or a CLI dependency. Examples include `husky`, `prettier`, and others.
- A dependency should generally use `~` if we're interested in patch updates (such as hot-fixes and bug-fixes) and the package is part of the Development or Testing Environment. (Such as `storybook`, for example)
- A dependency should generally use `^` if they're part of the Website Application itself, such as `react`, `next-intl` etc. This is done because we intentionally want to get these dependencies' latest features and bug-fixes.
  - If we're not interested in getting the latest features and bug fixes, we should consider using `~` instead.
- Node. js-only dependencies used in scripts or during the build process of the Website (not used within actual Application code) should use `~` instead. Examples include `glob`, `@nodevu/core`
- TypeScript type packages of corresponding packages should follow the same `semver` of their respective packages

### Shared dependencies and the catalog

A dependency used by more than one workspace package (`apps/*`, `packages/*`, `platforms/*` or the root `package.json`) has its version declared once, in the `catalog` section of [`pnpm-workspace.yaml`](../pnpm-workspace.yaml). Each package that uses it references the catalog instead of repeating the version:

```json
"dependencies": {
  "semver": "catalog:"
}
```

This keeps every package on the same version and lets Dependabot update a shared dependency in one place. The pinning guidelines above still apply: choose the range (exact, `~` or `^`) for the catalog entry.

When a package is published, pnpm replaces `catalog:` with the catalog's range, so consumers of `@node-core/*` packages see ordinary version ranges.

The workspace sets `catalogMode: strict`, which changes how `pnpm add` and `pnpm update` behave:

- Adding a dependency that is already in the catalog saves it as `catalog:`, even when you name a version, as long as that version is within the catalog range.
- Asking for a version outside the catalog range fails with `ERR_PNPM_CATALOG_VERSION_MISMATCH`. To move to that version, change the catalog entry in `pnpm-workspace.yaml` instead, which updates every package that uses it.
- Adding a dependency that is not in the catalog yet creates a catalog entry for it and saves it as `catalog:`.

Strict mode does not check hand-edited `package.json` files: `pnpm install` accepts a literal range for a dependency that has a catalog entry. When you add a dependency to a second package by hand, move it into the catalog and reference it with `catalog:` in both packages.

`node --run lint:catalog` checks this, and runs in CI with the other lint tasks. It fails when:

- a dependency used by more than one workspace package has a literal range instead of `catalog:`
- a package references `catalog:` for a dependency that has no catalog entry
- a catalog entry is not used by any package

### About manual updates

This document intends to outline the strategy we have when adding dependencies. We also recommend that Team members only add new dependencies when explicitly needed. The more dependencies, the harder it gets to review and understand the complexity of the Website Application. You can avoid adding new dependencies if possible.

Manual updates should be avoided. Dependabot is configured for updating our dependencies. Updating a dependency is only needed if the update breaks the current `semver` constraint. In these situations, good judgement should be used (as a dependency should generally only be updated in these scenarios if the updated version brings new features desired by the team).

An exception to the manual rule is the version of Node.js defined within `.nvmrc`, and the corresponding `@types/node` dependency. The `@types/node` semver MAJOR version should be kept in sync with the version of Node.js the site is built with.

Lastly, in general, a Pull Request should not contain `package-lock.json` changes, nor changes to dependencies on `package.json`.
