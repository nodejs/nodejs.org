---
date: '2026-12-10T12:00:00.000Z'
category: announcements
title: 'node:sqlite is now stable'
layout: blog-post
author: Guilherme Araújo
---

`node:sqlite` is stable. The built-in SQLite module is now marked [Stability: 2](https://nodejs.org/docs/latest-v27.x/api/sqlite.html), almost two and a half years after it first shipped in [Node.js 22.5.0](/blog/release/v22.5.0).

The change is available today in Node.js v26.X.0 and v24.X.0 _(TODO: versions, with links to their release notes)_, and in the [Node.js 27 alpha](https://github.com/nodejs/node/releases/tag/v27.0.0-alpha.0.2.0). If you maintain a library, test against the alpha as well and [open an issue](https://github.com/nodejs/node/issues) if something breaks.

No install step, no native addon, no flag:

```js
import { Database } from 'node:sqlite';

using db = new Database(':memory:');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
  ) STRICT
`);

const sql = db.createTagStore();
const name = 'Ada';

sql.run`INSERT INTO users (name) VALUES (${name})`;
console.log(sql.all`SELECT id, name FROM users WHERE name = ${name}`);
// [ [Object: null prototype] { id: 1, name: 'Ada' } ]
```

In this post:

- [Why SQLite belongs in core](#why-sqlite-belongs-in-core)
- [Features](#features)
- [Security](#security)
- [Breaking changes](#breaking-changes)
- [`node:sqlite` and better-sqlite3](#nodesqlite-and-better-sqlite3)
- [Benchmarks](#benchmarks)
- [Try it](#try-it)
- [Thank you](#thank-you)

## Why SQLite belongs in core

Most applications need to store something. For a CLI cache, a test fixture, a desktop app or a small service, a file-backed SQL database is often all it takes.

Before `node:sqlite`, that meant a native addon: a prebuilt binary to download or a C++ toolchain to compile with, and a dependency that had to keep pace with every Node.js release. With `node:sqlite`, the database engine ships inside the `node` binary. On official builds, if Node.js runs, SQLite runs.

Node.js already relies on the same engine for Web Storage, so the runtime carries one maintained copy of SQLite either way.

## Features

The stable API is synchronous and maps closely to SQLite's C API.

- **Prepared statements.** `database.prepare()` returns a `Statement` with `run()`, `get()`, `all()` and `iterate()`. Bind anonymous (`?`) or named (`$name`, `:name`, `@name`) parameters.
- **Tagged-template queries.** `database.createTagStore()` turns `` sql.get`SELECT ... ${value}` `` into a cached prepared statement with bound parameters. The cache is LRU and holds 1,000 statements by default.
- **JavaScript inside SQL.** Register scalar functions with `database.function()`, aggregate and window functions with `database.aggregate()`, and virtual tables or table-valued functions with `database.createModule()`.
- **Sessions and changesets.** `database.createSession()` records changes; `database.applyChangeset()` replays them on another database, with a conflict handler you control.
- **Backup and snapshots.** `sqlite.backup()` copies a live database page by page and returns a promise. `database.serialize()` and `database.deserialize()` move a whole database through a `Uint8Array`.
- **Explicit resource management.** `Database`, `Statement` and `Session` implement `Symbol.dispose`, so `using db = new Database(path)` closes the connection at the end of the scope.
- **Predictable types.** `INTEGER` reads as `number`, or as `bigint` with `readBigInts`. Reading an integer outside the safe range without that option throws instead of losing precision. `returnArrays` returns rows as arrays.
- **Introspection.** `statement.columns()` describes the result set, `statement.stat()` exposes SQLite's per-statement counters, and the `sqlite.db.query` diagnostics channel (experimental) reports each executed statement with its duration.
- **A full-featured SQLite build.** The bundled SQLite is 3.54.1, compiled with FTS5, R\*Tree, Geopoly, math functions and the session extension. Builds linked against a system SQLite with `--shared-sqlite` may differ.

One behavior to know before you ship: a JavaScript `number` is always written as `REAL`, and a `bigint` as `INTEGER`. Column affinity hides the difference for typed columns, but it matters when comparing against `TEXT` or untyped columns. The docs cover it under [Writing numbers and BigInts](https://nodejs.org/docs/latest-v27.x/api/sqlite.html#writing-numbers-and-bigints).

Not every API exists on every release line: `createModule()` and `statement.stat()`, for example, were added in Node.js 26. The [`node:sqlite` documentation](https://nodejs.org/docs/latest-v27.x/api/sqlite.html) lists the version each API was added in.

## Security

The defaults are the safe ones. You opt out of protection; you don't opt in.

- **Defensive mode is on.** SQL features that let ordinary SQL deliberately corrupt the database file are disabled (`defensive: true`).
- **Extension loading is off.** `loadExtension()` and the `load_extension()` SQL function need `allowExtension: true` at construction. A connection opened without it cannot enable loading later.
- **Foreign keys are enforced.** `enableForeignKeyConstraints` defaults to `true`.
- **Double-quoted string literals are rejected.** `enableDoubleQuotedStringLiterals` defaults to `false`.
- **Parameters are bound, not interpolated.** Prepared statements and the tag store both bind values. Building SQL with an untagged template literal and `database.exec()` is still string interpolation, and still injectable.

For applications that run SQL they did not write, two more controls are available:

```js
import { Database, constants } from 'node:sqlite';

const db = new Database('data.db', {
  readOnly: true,
  limits: { sqlLength: 10_000, exprDepth: 50 },
});

const denied = new Set([constants.SQLITE_ATTACH, constants.SQLITE_PRAGMA]);

db.setAuthorizer(action =>
  denied.has(action) ? constants.SQLITE_DENY : constants.SQLITE_OK
);
```

`limits` caps what a single statement can consume. `setAuthorizer()` lets you allow, deny or ignore each operation SQLite compiles.

In Node.js 27, `Database` also enforces the Permission Model. [Breaking changes](#breaking-changes) covers what that means for existing code.

Shipping in core also shortens the supply chain: there is no install script, no binary download and nothing to compile. SQLite is updated with Node.js itself, and vulnerabilities are handled through the Node.js [security policy](https://github.com/nodejs/node/blob/main/SECURITY.md).

## Breaking changes

On Node.js 26 and 24, nothing changes: marking the module stable is a documentation change.

Node.js 27 changes behavior only when the [Permission Model](https://nodejs.org/docs/latest-v27.x/api/permissions.html) is enabled with `--permission` ([#62957](https://github.com/nodejs/node/pull/62957)):

- **File access is checked.** Opening a read-only database needs `--allow-fs-read` for its path, and a read-write database needs read and write. The check covers every file SQLite opens, including `ATTACH` targets, backup destinations and journal, WAL and SHM files. A grant for a database also covers its own sidecar files. In-memory databases are exempt. A denied open throws `ERR_ACCESS_DENIED`.
- **URI filenames are rejected.** `URL` objects and paths starting with `file:` throw. Pass a plain file path instead.

Loading extensions was already blocked under `--permission`, and still is.

## `node:sqlite` and better-sqlite3

[better-sqlite3](https://www.npmjs.com/package/better-sqlite3) showed how well a synchronous SQLite API works in Node.js, and `node:sqlite` is synchronous too. The two are close enough that most code ports with small changes.

|                                       | node:sqlite (Node.js 27)                      | better-sqlite3 13.2                          |
| ------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| Install                               | Built in                                      | npm package with prebuilt native binaries    |
| Bundled SQLite                        | 3.54.1                                        | 3.54.1                                       |
| SQLite upgrades                       | With Node.js releases                         | With package releases                        |
| Transactions                          | `BEGIN` / `COMMIT` via `exec()`               | `db.transaction(fn)` helper with nesting     |
| Functions, aggregates, virtual tables | `function()`, `aggregate()`, `createModule()` | `function()`, `aggregate()`, `table()`       |
| Row shapes                            | Objects, or arrays with `returnArrays`        | Objects, plus `pluck()`, `raw()`, `expand()` |
| Tagged-template statement cache       | `createTagStore()`                            | Not available                                |
| Sessions and changesets               | `createSession()`, `applyChangeset()`         | Not available                                |
| Authorizer and run-time limits        | `setAuthorizer()`, `limits`                   | Not available                                |
| Busy timeout default                  | 0 ms                                          | 5,000 ms                                     |
| Custom SQLite build                   | Build Node.js with `--shared-sqlite`          | Compile against your own amalgamation        |

When porting code, watch for two differences:

- There is no `transaction()` or `pragma()` helper. Use `database.exec('BEGIN')` and `database.exec('PRAGMA journal_mode = WAL')`.
- The busy timeout defaults to 0. Set `timeout` if more than one connection writes to the file.

## Benchmarks

`node:sqlite` is on par with better-sqlite3 for single-row reads and for writes. It is slower when a query returns many rows, at 0.57x the throughput for `all()` and 0.74x for `iterate()` over 100 rows.

On Node.js 26, we ran better-sqlite3's own [benchmark suite](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/benchmark.md), which includes `node:sqlite` automatically when the running Node.js provides it.

| Operation                          | node:sqlite (ops/s) | better-sqlite3 (ops/s) | node:sqlite vs better-sqlite3 |
| ---------------------------------- | ------------------- | ---------------------- | ----------------------------- |
| Read rows individually             | 585,606             | 613,077                | 0.96x                         |
| Read 100 rows into an array        | 33,596              | 59,109                 | 0.57x                         |
| Iterate over 100 rows              | 20,899              | 28,079                 | 0.74x                         |
| Insert rows individually           | 111,251             | 110,503                | 1.01x                         |
| Insert 100 rows in one transaction | 7,446               | 7,583                  | 0.98x                         |

Setup: MacBook Air (M2, 2022), macOS 27.2.1, Node.js v26.13.1, SQLite 3.54.1 on both sides, WAL mode.

To reproduce:

```bash
git clone https://github.com/WiseLibs/better-sqlite3.git
cd better-sqlite3
npm install
npm run build-release
node benchmark
```

### Why multi-row reads are slower

The gap comes from two design choices, not from SQLite's query execution.

- **Row objects.** `node:sqlite` returns rows as objects without a prototype, which cost more to create in V8 than the plain objects better-sqlite3 returns. The cost is paid per row, so it grows with the size of the result.
- **Thread safety.** Node.js builds SQLite so a connection can be used safely across threads, which `backup()` relies on. That adds locking on every column read. better-sqlite3 builds SQLite without that lock.

Both choices trade some speed for safety, and we think that is the right default for a module in core.

- **Rows are data, not objects with behavior.** Column names come from your schema and your SQL, and sometimes from input you do not control. On a prototype-less object, a column named `constructor`, `toString` or `__proto__` is an ordinary key: it cannot shadow an inherited method or touch the prototype chain, and `'toString' in row` is true only when the column exists. Node.js makes the same choice elsewhere, for example in `querystring.parse()`.
- **A connection must stay safe while a backup runs.** `backup()` copies pages in the background while your code keeps using the same connection. SQLite allows one connection to be used from several threads at once only in its [serialized mode](https://www.sqlite.org/threadsafe.html), which is the mode that takes the lock. Without it, a query racing a backup step would be undefined behavior instead of a small, predictable cost.

## Try it

Update to the latest Node.js 26 or 24 release and import `node:sqlite`. There is no flag and no warning. Node.js 27.0.0 ships in April 2027, per the [release schedule](/blog/announcements/evolving-the-nodejs-release-schedule).

## Thank you

Thank you to the SQLite team for the database. Thank you to the Node.js collaborators, especially the [`@nodejs/sqlite` team](https://github.com/orgs/nodejs/teams/sqlite), and to every contributor who took `node:sqlite` from experiment to stable.

Thank you also to the better-sqlite3 maintainers, whose work has carried SQLite in Node.js for years.
