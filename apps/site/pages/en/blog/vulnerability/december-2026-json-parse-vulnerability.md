---
date: 2026-12-17T00:00:00.000Z
category: vulnerability
title: Node.js 26.15.1 fixes a critical vulnerability in JSON.parse
slug: december-2026-json-parse-vulnerability
layout: blog-post
author: The Node.js Project
---

## Summary

Node.js 26.15.1 fixes a critical memory corruption vulnerability in
`JSON.parse()` that affects every earlier release of the 26.x line.

`JSON.parse()` is implemented by V8, the JavaScript engine that Node.js bundles.
The V8 team had already fixed this issue upstream. Node.js 26.15.1 brings that
fix to the 26.x line.

**Node.js 24 and 22 are not affected.** They ship older V8 versions that do
not contain the affected code, and no action is needed on those lines.

A remote, unauthenticated attacker who can send JSON to a Node.js 26
application can crash the process and, as demonstrated to the project, run
arbitrary code on the server.

**If you run Node.js 26, upgrade to 26.15.1 or later.**

## Why this is announced after the release

The fix shipped in Node.js 26.15.1, a regular release, on December 17th.
The full security impact was confirmed by the project only after that release
was prepared. We are publishing this notice so that users treat 26.15.1 as a
security update and do not postpone it.

## About the timing

We are sorry about the timing of this announcement. The project does not usually
publish security patches on a Thursday or a Friday, nor close to holidays, so
that teams have time to plan and apply the update.

This vulnerability is rated critical, so it did not follow our regular security
release schedule. We decided that making the fix and this notice available
right away was better for users than waiting for a more convenient date.

## Details

### Memory corruption in `JSON.parse()` on malformed input (CVE-2026-143945) - (Critical)

When `JSON.parse()` rejects certain deeply nested, malformed documents, the JSON
parser in V8 14.6, the version bundled with Node.js 26, leaves internal state
in an inconsistent condition. The call throws
a `SyntaxError` as expected, but the process continues to run with corrupted
memory.

Catching the error does not help. An application that wraps `JSON.parse()` in
`try`/`catch`, or that relies on a framework's JSON body parser, is still
affected.

Impact:

- Denial of service: the process crashes.
- Remote code execution: a working exploit against an official Node.js 26.15.0
  binary running a minimal HTTP application was reported to the project and
  reproduced by the Node.js security team.

Conditions for remote code execution:

The exploit reported to the project does not work against every application.
In our tests it needed all of the following:

- An endpoint that sends the parsed JSON back in its response, as is or wrapped
  in another object, so that the attacker controls the size of the response.
- The exact Node.js binary the exploit was written for. It has to be adapted
  for any other build.
- A connection that reaches Node.js without an HTTP reverse proxy in between.
  With nginx in front of the application, the exploit did not work.

These conditions describe the exploit we received and are not a guarantee.
Applications that do not meet them, including those behind nginx, can still be
crashed, and other ways to exploit the same memory corruption may exist.
Upgrading is the only fix.

Affected versions:

- Node.js 27 alpha releases up to 27.0.0-alpha.0.3.0 are affected. The fix is available in 27.0.0-alpha.0.4.0.
- Node.js 26, up to 26.15.0, is affected. The fix is available in 26.15.1.
- Node.js 24 is **not** affected.
- Node.js 22 is **not** affected.

The fix is a backport of the upstream V8 change
([c00d450dc609](https://chromium.googlesource.com/v8/v8/+/c00d450dc6098c50b94569ec8ae8a5c0ca77cb7f)),
landed in [#68338](https://github.com/nodejs/node/pull/68338).

Thanks to Tyler Nighswander in collaboration with Claude and
Anthropic Research for reporting this vulnerability, and to
the V8 team for fixing it.

## Downloads and release details

- [Node.js 26.15.1](https://nodejs.org/en/blog/release/v26.15.1)
- [Node.js 27.0.0-alpha.0.4.0](https://nodejs.org/en/blog/release/v27.0.0-alpha.0.4.0)

## Recommended action

1. Check your version with `node --version`.
2. If it reports any `v26.x.x` version below `v26.15.1`, upgrade now.
3. Restart every Node.js process after upgrading, including long-running
   services and containers built from older base images.

## Contact and future updates

The current Node.js security policy can be found at
[https://nodejs.org/en/security/](https://nodejs.org/en/security/). Please
follow the process outlined in
[https://github.com/nodejs/node/security/policy](https://github.com/nodejs/node/security/policy)
if you wish to report a vulnerability in Node.js.

Subscribe to the low-volume announcement-only nodejs-sec mailing list at
[https://groups.google.com/forum/#!forum/nodejs-sec](https://groups.google.com/forum/#!forum/nodejs-sec)
to stay up to date on security vulnerabilities and security-related releases of
Node.js and the projects maintained in the
[nodejs GitHub organization](https://github.com/nodejs).
