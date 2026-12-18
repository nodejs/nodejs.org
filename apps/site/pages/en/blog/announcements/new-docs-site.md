---
date: TBD
category: announcements
title: Announcing Node.js's Documentation Redesign
layout: blog-post
author: Aviv Keller
---

A few years ago, [nodejs.org](https://nodejs.org) went through an [extensive makeover](https://nodejs.org/en/blog/announcements/diving-into-the-nodejs-website-redesign). Since then, the Node.js Web Team has been hard at work bringing that same design to the API documentation, and today it is our pleasure to announce that the redesigned documentation is live at [nodejs.org/api](https://nodejs.org/api).

Although the most obvious change is visual, this redesign goes far beyond some simple CSS transformations. It is a brand-new documentation experience built on top of [`doc-kit`](https://github.com/nodejs/doc-kit), powered by reusable components from [`@node-core/ui-components`](https://www.npmjs.com/package/@node-core/ui-components), and designed to evolve alongside Node.js itself for years to come.

## What's New

### Built-In Search

One of the [most frequently requested additions](https://github.com/nodejs/node/issues/31598) to the Node.js documentation has been a proper [search system](https://github.com/nodejs/node/issues/49527). In the past, users were forced to rely on an external search engine, which was extremely inconvenient. Such results often directed users to documentation for [significantly outdated versions](https://github.com/nodejs/nodejs.org/issues/6577) of Node.js, or to pages not associated with the project at all.

The redesigned documentation includes first-party search powered by [locally hosted search indexes](https://github.com/nodejs/nodejs.org/pull/8836) that are generated as part of the documentation build, giving us complete control over what is indexed and how results are presented.

For users, this means they no longer have to leave the Node.js website and hope that an external search engine returns the correct version of the documentation.

### A Shared Design

The website and API documentation now use the same buttons, badges, navigation elements, signatures, sidebars, and other interface patterns. They all come from [`@node-core/ui-components`](https://www.npmjs.com/package/@node-core/ui-components), a framework-agnostic package of reusable Node.js interface components introduced in [nodejs/nodejs.org#7401](https://github.com/nodejs/nodejs.org/pull/7401), so they no longer need to be duplicated across the website's [Next.js app](https://github.com/nodejs/nodejs.org/tree/main/apps/site) and the [statically generated docs](https://github.com/nodejs/doc-kit).

### Better API Signatures

Historically, many of Node.js's functions and their signatures were rendered using generic HTML lists. While thorough, those lists were difficult to style consistently and did not always communicate the structure of an API clearly. In the new documentation, they have been replaced with both tables _and_ [TypeScript-compatible signatures](https://github.com/nodejs/doc-kit/pull/637), making it easy to understand the complete type of a Node.js function at a glance.

Other notable changes include:

- A [proper 404 page](https://github.com/nodejs/doc-kit/pull/780)
- A layout that works on mobile
- A sticky sidebar with reading time, historical information, and a table of contents

## How We Got Here

Like the [website](https://github.com/nodejs/nodejs.org/issues/4767), we've taken great care in approaching and implementing this design. As the saying goes, "Rome wasn't built in a day," and it's important that we highlight the often thankless work of the maintainers who made this redesign what it is today.

### Issues With The Old Design

As with most things in open source, it all started with [an issue](https://github.com/nodejs/node/issues/52343). Well, several.

The tooling behind the API docs [dates back to 2012 and Node.js v0.6](https://github.com/nodejs/node/tree/v0.6.0/tools/doctool). It [lived inside Node.js core](https://github.com/nodejs/node/tree/v24.0.0/tools/doc), and it worked. But as pointed out in that issue, and by many, many, **many** contributors over the years, the documentation experience and its underlying tooling were becoming increasingly difficult to use and maintain.

Beyond the [lack of first-party search](https://github.com/nodejs/node/issues/31598) and [mismatched search engine results](https://github.com/nodejs/nodejs.org/issues/6577), this came down to a few key issues:

1. The interface had accumulated outdated styles and [browser-specific quirks](https://github.com/nodejs/node/issues/40099).
2. [Navigation and anchor behavior](https://github.com/nodejs/node/issues/47858) could be inconsistent, particularly on extremely long pages, with links sometimes [jumping to the wrong heading](https://github.com/nodejs/node/issues/53584).
3. The generator was difficult for new contributors to understand and modify.
4. The old tooling made it difficult to introduce component-based interfaces or other modern documentation features.

To be clear, the problem was never that the old tooling was badly designed; it had simply been outgrown by the Node.js Project. [Brian Muenzenmeyer](https://github.com/bmuenzenmeyer) and [Claudio Wunder](https://github.com/ovflowd) captured this well in the title of [their Node.js Interactive talk](https://nodejs.org/en/blog/events/nodejs-interactive-2026#documentation-and-testing-are-infrastructure): _Replacing What Works_. Replacing something that works is a very different job from fixing something that's broken, and it shaped everything that followed.

### Constraints and Consensus

Replacing these high-visibility pages is risky, so before writing much code, the [original proposal](https://github.com/nodejs/node/issues/52343) laid out a few ground rules:

- **The source doesn't change.** Every transformation happens in memory at build time. The [Markdown files in `nodejs/node`](https://github.com/nodejs/node/tree/main/doc/api) stayed (almost) exactly as they are, so nothing changes for the people writing the docs.
- **Like-for-like first.** Before touching the design, the new tooling had to reproduce the legacy output 1:1, as a baseline.
- **Nobody gets left behind.** The new pages had to continue to work without JavaScript and offline, just like the legacy pages they replaced.

### Like-for-Like First

While it didn't have a name at the time, [`doc-kit`](https://github.com/nodejs/doc-kit) became our home for all of this work.

The idea was that, by converting the Node.js Markdown documentation into a custom [annotated abstract syntax tree](https://github.com/nodejs/doc-kit/tree/main/packages/core/src/generators/ast), we could feed that one structure into many generators, each producing a different output. That single pipeline can now produce the [redesigned pages](https://github.com/nodejs/doc-kit/tree/main/packages/react/src/html), [legacy HTML](https://github.com/nodejs/doc-kit/tree/main/packages/node-legacy/src/legacy-html), [man pages](https://github.com/nodejs/doc-kit/tree/main/packages/node/src/man-page), [JSON](https://github.com/nodejs/doc-kit/tree/main/packages/core/src/generators/json), [search indexes](https://github.com/nodejs/doc-kit/tree/main/packages/react/src/orama-db), and [`llms.txt`](https://github.com/nodejs/doc-kit/tree/main/packages/react/src/llms-txt), and keeps all of them in sync.

Following our own ground rules, our first goal was to recreate the output of the previous tooling, almost 1:1. We started with a [`legacy-json`](https://github.com/nodejs/doc-kit/pull/142) generator, followed by a [`legacy-html`](https://github.com/nodejs/doc-kit/tree/main/packages/node-legacy/src/legacy-html) one.

This way, we could swap out the legacy tooling for the new one long before the redesign was finished.

In fact, you probably didn't notice, but [for several releases before this redesign](https://github.com/nodejs/node/pull/57343), the docs you were reading, legacy look and all, were already generated by `doc-kit`. Today, the main Node.js build invokes [`@doc-kit/cli`](https://www.npmjs.com/package/@doc-kit/cli), along with the Node.js-specific generators in [`@node-core/doc-kit`](https://www.npmjs.com/package/@node-core/doc-kit), for outputs including the HTML and JSON documentation, [API links](https://github.com/nodejs/doc-kit/tree/main/packages/node/src/api-links), the [manual page](https://github.com/nodejs/node/pull/64157), and other generated documentation artifacts. You can see this integration in the [`nodejs/node` Makefile](https://github.com/nodejs/node/blob/main/Makefile).

### The Redesigned Generator

Once we had legacy-compatible generators in place, we began working toward our primary goal: the redesign.

However, we immediately hit a roadblock.

We needed a way to share components from the main Node.js website with `doc-kit`. At the time, those components were designed around [Next.js](https://github.com/vercel/next.js) and could not simply be imported by an independent documentation generator.

To remedy this, over the course of several months, we migrated shared interface components, many of them one by one, into the separate [`@node-core/ui-components`](https://www.npmjs.com/package/@node-core/ui-components) [package](https://github.com/nodejs/nodejs.org/tree/main/packages/ui-components).

Once that was complete, we could finally begin work on the massive next step: the [`jsx-ast`](https://github.com/nodejs/doc-kit/pull/273) and [`web`](https://github.com/nodejs/doc-kit/pull/285) (since renamed to [`html`](https://github.com/nodejs/doc-kit/tree/main/packages/react/src/html)) generators, our pipeline for AST -> JSX -> HTML.

### Working Backwards

Abstract syntax trees are built for machines, not people. Even a single heading from the API docs, like this one:

```md
## `fs.existsSync(path)`
```

turns into this tree, and that's after stripping out the position data attached to every node:

```json
{
  "type": "root",
  "children": [
    {
      "type": "heading",
      "depth": 2,
      "children": [
        {
          "type": "inlineCode",
          "value": "fs.existsSync(path)"
        }
      ]
    }
  ]
}
```

Now multiply that by every heading, paragraph, list, table, and code block in the API reference, add `doc-kit`'s own annotations on top, and it's clear there's no practical way to picture the finished page by reading the tree.

So we had to work backwards.

Before we could confidently design our new pages, we needed a way to turn that tree into a real page we could look at.

Thus, [the first version of the JSX generator](https://github.com/nodejs/doc-kit/pull/273) converted the Markdown syntax tree into a JSX-compatible tree using the [unified](https://github.com/unifiedjs/unified) and [recma](https://github.com/mdx-js/recma) ecosystems. That gave us a working path from AST to rendered HTML, so we could iterate on the more sophisticated documentation transformations afterward, checking each change against a real page.

Once we had that foundation, the next step was the nearly two-month-long PR adding the [`web` generator](https://github.com/nodejs/doc-kit/pull/285), responsible for taking the generated JSX, bundling the required components and JavaScript, and producing the redesigned static documentation pages.

### Ever-Expanding Feedback Loops

Landing the `web` generator was a major milestone, but it did not mean the work was finished. At that point, the `web` generator was about as complete as cake batter. Sure, it's got the core of a cake, but it's not really a cake yet, is it? (Although it's still delicious!)

To turn the batter into a cake, we relied on feedback loops that grew wider with each pass:

1. **Design.** The redesign began as designs built on the [website's design system](https://github.com/nodejs/nodejs.org/tree/main/packages/ui-components), proposed in the [original issue](https://github.com/nodejs/node/issues/52343).
2. **Collaborators.** [Node.js collaborators](https://github.com/nodejs/node#collaborators) and the [TSC](https://github.com/nodejs/TSC) weighed in on those designs and on the overall approach.
3. **The Web Team.** We took that feedback back to the [team](https://github.com/nodejs/web-team) to refine the plans and being implementing.
4. **Implementation.** The [`jsx-ast`](https://github.com/nodejs/doc-kit/pull/273) and [`web`](https://github.com/nodejs/doc-kit/pull/285) generators landed, followed by months of [new features](https://github.com/nodejs/doc-kit/pull/637), [search improvements](https://github.com/nodejs/nodejs.org/pull/8836), and lots and lots and lots of bug fixes.
5. **Beta.** In July, we announced a [public beta](https://nodejs.org/en/blog/announcements/new-api-docs-beta) so that users and collaborators alike could use the new docs for real work, side by side with the legacy docs.

Only after many rounds of that loop did the redesign [land in a Node.js release](https://github.com/nodejs/node/pull/66713).

That brings us to today: a completely redesigned Node.js documentation experience for you, and from the bottom of our hearts, we hope you enjoy it.

## Where We Are Going Next

This isn't the end for [`doc-kit`](https://github.com/nodejs/doc-kit/issues/594) or the Web Team.

### The Redesigned JSON Format

The JSON files published alongside the docs, such as [`fs.json`](https://nodejs.org/api/fs.json) and [`all.json`](https://nodejs.org/api/all.json), are getting the same treatment. Node.js core has already [moved](https://github.com/nodejs/node/pull/66248) to `doc-kit`'s [redesigned JSON generator](https://github.com/nodejs/doc-kit/pull/1079), which will ship in the [next major release](https://github.com/nodejs/release#release-schedule) of Node.js.

Instead of the [legacy](https://github.com/nodejs/doc-kit/pull/142) `modules`/`classes`/`methods`/`properties` layout, each file is a tree of the page's headings. Every entry has a `kind` and carries its signature or type, description, code examples, and version history, all described by a [versioned JSON schema](https://doc-kit.nodejs.org/schemas/api-doc/1.0.1.json). The goal is for tools to be able to learn everything the rendered docs show, in a more machine-readable format.

If you build tools on top of the legacy JSON output, this is a breaking change, so now is a great time to look at the [schema](https://doc-kit.nodejs.org/schemas/api-doc/1.0.1.json) and [let us know what you think](https://github.com/nodejs/doc-kit/issues).

### doc-kit In Other Projects

[`doc-kit`](https://github.com/nodejs/doc-kit), at the end of the day, isn't just for Node.js. It's for any open-source project that wants to use it, whether it's [Node.js core](https://github.com/nodejs/node), Node.js's [Undici](https://github.com/nodejs/undici-website), or even the (coming soon) [Webpack redesign](https://github.com/webpack/webpack-doc-kit); we want our tooling to be accessible to all.

As we continue to develop and iterate on [this tool](https://github.com/nodejs/doc-kit), we encourage you to [try it out](https://doc-kit.nodejs.org) in your own repositories, see how you like it, [report bugs](https://github.com/nodejs/doc-kit/issues), and [request features](https://github.com/nodejs/doc-kit/issues/new/choose).

## Thanks

If I could, I would list the name of [each and every person who's contributed to `doc-kit`](https://github.com/nodejs/doc-kit/graphs/contributors?all=1) (including you, by reading this article).

Thank you to the [Node.js Web Team](https://github.com/nodejs/web-team) for supporting the redesign and maintaining the infrastructure around it.

Thank you to the [Node.js collaborators](https://github.com/nodejs/node#collaborators) and the [TSC](https://github.com/nodejs/TSC), whose feedback on designs, previews, and pull requests shaped this redesign at every step.

Thank you to the people who built the foundation during the [nodejs.org redesign](https://github.com/nodejs/nodejs.org/issues/4767), including the [many contributors](https://github.com/nodejs/nodejs.org/graphs/contributors?all=1) who helped move the website toward its current architecture.

Thank you to every contributor who reported [search](https://github.com/nodejs/node/issues/49527), [scrolling](https://github.com/nodejs/node/issues/40099), [navigation](https://github.com/nodejs/node/issues/47858), accessibility, styling, and usability problems in the old documentation. We took each and every report into account when designing this new experience, and we hope you feel that your issues are resolved.

Thank you to the organizations that supported the broader Node.js website and design-system work, including the [OpenJS Foundation](https://openjsf.org), [Vercel](https://vercel.com), [Cloudflare](https://www.cloudflare.com), [Chromatic](https://www.chromatic.com), [Crowdin](https://crowdin.com), and [Sentry](https://sentry.io).

Finally, thank you to the [Node.js community](https://nodejs.org/en/about/get-involved). We love you.

Documentation is one of the primary ways people experience a project. Whether you are learning Node.js for the first time, checking a parameter in the middle of the night, maintaining a production application, or contributing to Node.js itself, we hope this redesign makes that experience a little faster, clearer, and more enjoyable.

Sincerely,
Aviv Keller & the entire Node.js Project
