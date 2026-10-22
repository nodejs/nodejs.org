---
'@node-core/website-i18n': patch
'@node-core/rehype-shiki': patch
'@node-core/remark-lint': patch
---

Tighten package `files` whitelists to exclude internal configs (TypeScript, Turborepo, ESLint, lint-staged) and test directories from published tarballs, simplify `exports` to direct path targets, drop deprecated `main`/`module` fields in `@node-core/website-i18n`, and remove redundant `build` scripts and `types` exports in `@node-core/rehype-shiki`.
