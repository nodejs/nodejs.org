# @node-core/ui-components

## 1.10.0

### Minor Changes

- [#9438](https://github.com/nodejs/nodejs.org/pull/9438) [`e26ab48`](https://github.com/nodejs/nodejs.org/commit/e26ab48e0cae16f31a8819d52fc14693f7e35182) Thanks [@avivkeller](https://github.com/avivkeller)! - `MetaBar` highlights the section being read in its table of contents, in browsers that support `:target-current`.

- [#9429](https://github.com/nodejs/nodejs.org/pull/9429) [`0662c90`](https://github.com/nodejs/nodejs.org/commit/0662c900dd87de43bc61035d1596407b5a967cb0) Thanks [@priyanshurav](https://github.com/priyanshurav)! - Add `openShortcutLabel` prop to `SearchBox`. The shortcut badge is now hidden unless a label is passed.

### Patch Changes

- [#9439](https://github.com/nodejs/nodejs.org/pull/9439) [`118508a`](https://github.com/nodejs/nodejs.org/commit/118508ac5d473e61d1ceea929eee8e4c100c236b) Thanks [@tobiager](https://github.com/tobiager)! - `ChangeHistory` closes when clicking outside of it.

- [#9411](https://github.com/nodejs/nodejs.org/pull/9411) [`0a4bf26`](https://github.com/nodejs/nodejs.org/commit/0a4bf266f88b4292c16057b19dbc95ffd8e2f80c) Thanks [@bmuenzenmeyer](https://github.com/bmuenzenmeyer)! - Selective rollback of beta docs in nav

- [#9437](https://github.com/nodejs/nodejs.org/pull/9437) [`1de06d8`](https://github.com/nodejs/nodejs.org/commit/1de06d84a76f74f79b27fd835301e570240b7def) Thanks [@moshams272](https://github.com/moshams272)! - Use 1-based tab anchor IDs in `CodeTabsWithHash` to match the tab labels.

- [#9416](https://github.com/nodejs/nodejs.org/pull/9416) [`3a8ac20`](https://github.com/nodejs/nodejs.org/commit/3a8ac2013b1f7a3808aacde5220171ed76bd52b9) Thanks [@sel-hamr](https://github.com/sel-hamr)! - `TableOfContents` renders nothing when no heading falls within its depth range, instead of an "On this page" disclosure that opens onto an empty panel.

- [#9438](https://github.com/nodejs/nodejs.org/pull/9438) [`e26ab48`](https://github.com/nodejs/nodejs.org/commit/e26ab48e0cae16f31a8819d52fc14693f7e35182) Thanks [@avivkeller](https://github.com/avivkeller)! - `[data-tooltip]` tooltips are no longer clipped by scrolling containers, and stay inside the viewport.

## 1.9.0

### Minor Changes

- [#9375](https://github.com/nodejs/nodejs.org/pull/9375) [`21ed8e5`](https://github.com/nodejs/nodejs.org/commit/21ed8e576cf77a4f58bb26d2f43cab68b1206a6c) Thanks [@avivkeller](https://github.com/avivkeller)! - `Breadcrumbs` takes a `mobileMaxLength`, truncating further below the `sm` breakpoint through CSS.

- [#9297](https://github.com/nodejs/nodejs.org/pull/9297) [`bcdaee2`](https://github.com/nodejs/nodejs.org/commit/bcdaee20ecb1c72af67fd82a0601df6284ad034f) Thanks [@hrithiksaini99](https://github.com/hrithiksaini99)! - Add ghost copy button visible on hover and focus for single-line code blocks with \`no-footer\`

- [#9377](https://github.com/nodejs/nodejs.org/pull/9377) [`129ad4b`](https://github.com/nodejs/nodejs.org/commit/129ad4ba58758f4e69e60ffb71331793159d6349) Thanks [@avivkeller](https://github.com/avivkeller)! - `Sidebar` collapses its navigation behind a native disclosure on mobile instead of duplicating every page into a `Select`. The `onSelect` prop is removed and `ref` is optional.

- [#9250](https://github.com/nodejs/nodejs.org/pull/9250) [`ed83104`](https://github.com/nodejs/nodejs.org/commit/ed83104d71cbe966922f0b9e87cb9b5ecf5b4c15) Thanks [@mcollina](https://github.com/mcollina)! - Adds a footer slot to the metabar

- [#9323](https://github.com/nodejs/nodejs.org/pull/9323) [`d73b195`](https://github.com/nodejs/nodejs.org/commit/d73b195a3c47c5a2bd0566171796ce6abd15c8cd) Thanks [@btea](https://github.com/btea)! - Add an optional `footer` prop to `ThemeToggle` that renders custom content (e.g. keyboard shortcut hints) at the bottom of the dropdown, below the theme options.

### Patch Changes

- [#9343](https://github.com/nodejs/nodejs.org/pull/9343) [`1375ec7`](https://github.com/nodejs/nodejs.org/commit/1375ec79c72993e6e54a1a7e7368b713597fa525) Thanks [@MattIPv4](https://github.com/MattIPv4)! - Skip the `Banner` animation for visitors who prefer reduced motion.

- [#9343](https://github.com/nodejs/nodejs.org/pull/9343) [`1375ec7`](https://github.com/nodejs/nodejs.org/commit/1375ec79c72993e6e54a1a7e7368b713597fa525) Thanks [@MattIPv4](https://github.com/MattIPv4)! - `animate-fade-and-slide-down` now ends at the element's own padding, and also collapses its minimum height and bottom margin.

- [#9343](https://github.com/nodejs/nodejs.org/pull/9343) [`1375ec7`](https://github.com/nodejs/nodejs.org/commit/1375ec79c72993e6e54a1a7e7368b713597fa525) Thanks [@MattIPv4](https://github.com/MattIPv4)! - Expose the `main` gap as `--main-gap`, and let `animate-fade-and-slide-down` collapse surrounding space via `--fade-and-slide-down-offset`.

- [#9376](https://github.com/nodejs/nodejs.org/pull/9376) [`707c57f`](https://github.com/nodejs/nodejs.org/commit/707c57f624fa0275db7a63c04a056bd007c9fed4) Thanks [@avivkeller](https://github.com/avivkeller)! - `NavBar` keeps no state, so it can be rendered from a React Server Component.

- [#9389](https://github.com/nodejs/nodejs.org/pull/9389) [`e00da3d`](https://github.com/nodejs/nodejs.org/commit/e00da3d8ece58e1681dba6e0ddb69ce466cf0f2e) Thanks [@robin11030o](https://github.com/robin11030o)! - The `NavBar` menu toggle can be reached and toggled with the keyboard on small screens.

- [#9372](https://github.com/nodejs/nodejs.org/pull/9372) [`7dd1d22`](https://github.com/nodejs/nodejs.org/commit/7dd1d22ca606db2b4182a9d53b43888c5957d456) Thanks [@bmuenzenmeyer](https://github.com/bmuenzenmeyer)! - Declare dependencies shared with other workspace packages through the pnpm catalog. The published version ranges are unchanged.

- [#9373](https://github.com/nodejs/nodejs.org/pull/9373) [`7ccee39`](https://github.com/nodejs/nodejs.org/commit/7ccee3989292431ccc1c967229b3647918720bb4) Thanks [@bmuenzenmeyer](https://github.com/bmuenzenmeyer)! - Use stable item values and heading text instead of array indexes as React keys in Select, StatelessSelect and TableOfContents.

## 1.8.1

### Patch Changes

- [#9235](https://github.com/nodejs/nodejs.org/pull/9235) [`d09eb7c`](https://github.com/nodejs/nodejs.org/commit/d09eb7c112c8272afd451229f10b26cf2e3d89d8) Thanks [@ovflowd](https://github.com/ovflowd)! - Stop installing `@vcarl/remark-headings` and `@orama/orama` at runtime. The `Heading` type now comes from `#ui/types`, and `@orama/orama` is only used by Storybook.

## 1.8.0

### Minor Changes

- [#9182](https://github.com/nodejs/nodejs.org/pull/9182) [`e1be372`](https://github.com/nodejs/nodejs.org/commit/e1be37253152778efae4445e6d65c61371898ecd) Thanks [@liangmiQwQ](https://github.com/liangmiQwQ)! - Add the Vite+ installation method icon and description.

### Patch Changes

- [#9142](https://github.com/nodejs/nodejs.org/pull/9142) [`bece5aa`](https://github.com/nodejs/nodejs.org/commit/bece5aa8daa400136db3d6c194dfd37733f57832) Thanks [@btea](https://github.com/btea)! - In the light theme, the background color of items in the history change component that contain code elements is incorrect when hovering.

- [#9177](https://github.com/nodejs/nodejs.org/pull/9177) [`c059a31`](https://github.com/nodejs/nodejs.org/commit/c059a31638452ab879553c8879b38121090457aa) Thanks [@dcavalcante](https://github.com/dcavalcante)! - Fix monospace box-drawing alignment on platforms without compatible system fonts

- [#9148](https://github.com/nodejs/nodejs.org/pull/9148) [`f50e151`](https://github.com/nodejs/nodejs.org/commit/f50e151d9ca399e7dcff07c19cf177a6907cf9b3) Thanks [@Botato300](https://github.com/Botato300)! - Fix sidebar height

## 1.7.6

### Patch Changes

- [#9097](https://github.com/nodejs/nodejs.org/pull/9097) [`27ec25e`](https://github.com/nodejs/nodejs.org/commit/27ec25e2dcac8074e60443e6f8b2a73131e4b699) Thanks [@avivkeller](https://github.com/avivkeller)! - Resolve the `#ui/*` import alias to the compiled output by default, so consumers
  of the published package no longer need to opt into a bundler-specific
  `rolldown` resolution condition. The uncompiled sources stay reachable through
  the new `source` condition, which this repository's own tooling opts into.

- [#9115](https://github.com/nodejs/nodejs.org/pull/9115) [`e5ec412`](https://github.com/nodejs/nodejs.org/commit/e5ec412ed2c07f4543fdc4c838fca9b212c0e2e4) Thanks [@avivkeller](https://github.com/avivkeller)! - Allow the ChangeHistory component to accept a ReactNode as it's content

## 1.7.5

### Patch Changes

- [#9093](https://github.com/nodejs/nodejs.org/pull/9093) [`96e49e7`](https://github.com/nodejs/nodejs.org/commit/96e49e7265d2bf73b9a0a632c322d6c146aa498e) Thanks [@avivkeller](https://github.com/avivkeller)! - Quality-of-life style improvements

- [#9062](https://github.com/nodejs/nodejs.org/pull/9062) [`58e004e`](https://github.com/nodejs/nodejs.org/commit/58e004e8e1177cf1a13162008444d982433b79c2) Thanks [@avivkeller](https://github.com/avivkeller)! - Widen the article layout to 120rem on 3xl screens and give the extra space to the
  metabar, so table of contents entries no longer wrap.

## 1.7.4

### Patch Changes

- [#9047](https://github.com/nodejs/nodejs.org/pull/9047) [`94e27d2`](https://github.com/nodejs/nodejs.org/commit/94e27d221d09665d7464498e3e9de37ac45168a1) Thanks [@avivkeller](https://github.com/avivkeller)! - Always mount CodeTabs, even when inactive

- [#9020](https://github.com/nodejs/nodejs.org/pull/9020) [`0492dea`](https://github.com/nodejs/nodejs.org/commit/0492dea85e2a7096cf89e26c1e24d1c41b7d595f) Thanks [@avivkeller](https://github.com/avivkeller)! - Migrate package versioning and publishing to Changesets.

- [#9024](https://github.com/nodejs/nodejs.org/pull/9024) [`ec199d0`](https://github.com/nodejs/nodejs.org/commit/ec199d069317b296cf88ef8c6cba0226a64ef9fd) Thanks [@avivkeller](https://github.com/avivkeller)! - Add a default `aria-label` to `ThemeToggle`.

- [#9028](https://github.com/nodejs/nodejs.org/pull/9028) [`ca47d6f`](https://github.com/nodejs/nodejs.org/commit/ca47d6fa908901335705782ee71216f711fa87c8) Thanks [@avivkeller](https://github.com/avivkeller)! - Account for a possible wrapper between a code boxes `pre` and `code`.

- [#9031](https://github.com/nodejs/nodejs.org/pull/9031) [`07a6844`](https://github.com/nodejs/nodejs.org/commit/07a684424a5895793899c20366bd9b4a0426be6b) Thanks [@avivkeller](https://github.com/avivkeller)! - Add light mode theming to code elements
