---
date: 2026-12-09T00:00:00.000Z
category: vulnerability
title: Wednesday, December 9, 2026 Security Releases
slug: december-2026-security-releases
layout: blog-post
author: The Node.js Project
---

## Security releases available

Updates are now available for the Node.js 26.x, 24.x, and 22.x release lines to
address the following issues.

### HTTP/2: use-after-free of an in-flight file read when a `respondWithFD()` stream is reset (remote crash) (CVE-2026-143941) - (high)

A use-after-free in Node.js HTTP/2 file responses lets a remote, unauthenticated
client crash a server that uses `stream.respondWithFD()`.
`FileHandle::ReadStart()` hands the in-flight read to the libuv thread pool, but
the read only refers to its `FileHandle` through a raw pointer, and the
`FileHandle` is a weak object kept alive by its JavaScript wrapper. When the
client resets the stream with `RST_STREAM` while that read is still pending, the
JavaScript object becomes unreachable and the `FileHandle` is garbage collected,
freeing the `uv_fs_t` request that libuv still holds. When the read completes,
libuv dereferences the freed request and the process terminates with a
segmentation fault. The attack works over TLS and cleartext HTTP/2 with default
settings. This vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to bitmanip for reporting this vulnerability and to ShogunPanda for
fixing it.

### TLS clients who renegotiate to switch their client certificate leave `authorized: true` even if unauthorized (CVE-2026-143942) - (high)

A client certificate validation flaw in Node.js TLS lets a client keep
`socket.authorized` set to true after switching to an untrusted certificate.
`onServerSocketSecure()` in `lib/internal/tls/wrap.js` runs for every server
handshake, including TLS 1.2 renegotiation, and sets `authorized` to true when
the client certificate is valid, but never resets it to false when a later
certificate fails verification. On a server configured with `requestCert`, a
`ca` and `rejectUnauthorized` set to false, which checks `authorized` together
with the certificate identity to authenticate users, a client that first
connects with any certificate issued by the trusted CA can renegotiate with a
certificate for any other identity, issued by an untrusted CA, and still be
reported as `authorized`, impersonating that user. This vulnerability affects
Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to zonduu for reporting this vulnerability and to pimterry for fixing it.

### Incomplete fix for CVE-2026-106072: a bracketed IPv6 literal skips IP SAN matching, so a DNS-name certificate authenticates an IPv6 endpoint (CVE-2026-143943) - (high)

An incomplete fix for CVE-2026-106072 in Node.js TLS hostname verification lets
a certificate that only carries a DNS name authenticate an IPv6 endpoint.
`tls.checkServerIdentity()` classifies a host as an IP address with
`net.isIP()`, but a bracketed IPv6 literal such as `[::1]`, which is what
`new URL().hostname` returns, is never recognized as an IP, so it is matched
against the certificate DNS names instead of its IP address SANs. A certificate
containing a DNS name of `[::1]` and no IP address SAN is therefore accepted for
that host, while the correct certificate carrying the IP address SAN is refused.
An attacker able to present such a certificate, typically issued by a private or
internal CA, can impersonate the IPv6 server to clients that pass the bracketed
hostname to `https.request()` or `tls.connect()` and read or modify their
traffic. This vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to hasanfleyah for reporting this vulnerability and to ShogunPanda for
fixing it.

### crypto: PEM public key with Proc-Type/DEK-Info headers makes OpenSSL read a pass phrase from stdin/TTY, blocking the event loop (CVE-2026-143948) - (high)

A denial of service in Node.js crypto lets a remote attacker block the event
loop by supplying a PEM public key that carries `Proc-Type: 4,ENCRYPTED` and
`DEK-Info` headers. When parsing `PUBLIC KEY`, `RSA PUBLIC KEY` and
`CERTIFICATE` PEM data, `TryParsePublicKeyInner()` in `deps/ncrypto` passed no
password callback to OpenSSL, so OpenSSL fell back to `PEM_def_callback()`,
which prints a pass phrase prompt and synchronously reads from the terminal or
stdin. Applications that pass untrusted key material to
`crypto.createPublicKey()`, `crypto.verify()`, `Verify#verify()`,
`crypto.publicEncrypt()`, `crypto.publicDecrypt()` or `crypto.encapsulate()`
hang as soon as such a key is parsed whenever stdin is an idle pipe, which is
the `child_process.spawn()` default, or a terminal or console is attached, and
`try/catch` does not help because the read never returns. A single small request
is enough to make the whole process unresponsive. This vulnerability affects
Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to nitrohex for reporting this vulnerability and to panva for fixing it.

### `Http2Session::HasStreamsAbandonedByNghttp2` Session Hang & Error Bypasses (CVE-2026-143884) - (medium)

An incomplete fix for CVE-2026-123865 in Node.js HTTP/2 session handling lets a
remote peer keep sessions and their sockets open indefinitely, leading to
resource exhaustion. After a `GOAWAY` has been sent through `session.goaway()`,
`session.close()` or a graceful close started by a peer `GOAWAY`, or while a
stream that the peer reset is still held by the application, `nghttp2` can
terminate the session on its own when the peer then commits a protocol error.
`Http2Session::HasStreamsAbandonedByNghttp2()` does not detect this case, so the
error is never reported and Node.js stops reading from the socket, which means
the peer closing the TCP connection is never noticed either. A remote,
unauthenticated attacker can repeat this against `http2.createServer()` servers,
and a malicious server can do the same to `http2.connect()` clients, leaking one
session, its streams and its socket per connection until memory or file
descriptors are exhausted. This vulnerability affects Node.js 26.x, 24.x, and
22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to maaly for reporting this vulnerability and to ShogunPanda for fixing
it.

### Http2Session OnStreamAfterWrite, Pull-Mode & ReadStart maxSessionMemory Bypasses (CVE-2026-143936) - (medium)

An incomplete fix for CVE-2026-123868 in Node.js HTTP/2 session memory
accounting lets a remote peer make a single session retain far more inbound data
than `maxSessionMemory` allows. `Http2Session::OnStreamAfterWrite` restarts
reading from the socket after any completed write, such as the acknowledgement
of a `PING` frame, without checking the inbound data already queued against the
`maxSessionMemory` budget, which undoes the backpressure added by the original
fix. In addition, `DATA` chunks handed to a stream, or to the compatibility
request, that is in reading mode but whose application does not consume them
were not charged to the budget at all. A remote, unauthenticated client can send
many small `DATA` frames on streams the application does not drain and force
`http2.createServer()` and `http2.createSecureServer()` servers to buffer one
Buffer view per frame until the process exhausts its memory. This vulnerability
affects Node.js 26.x and 24.x.

Impact:

- This vulnerability affects all users of the 26.x and 24.x release lines.

Thanks to maaly for reporting this vulnerability and to ShogunPanda for fixing
it.

### Potential Incomplete Remediation of CVE-2026-123871: Proxy Credential Disclosure in ERR_PROXY_INVALID_CONFIG (CVE-2026-144275) - (medium)

An incomplete fix for CVE-2026-123871 in Node.js proxy support lets proxy
credentials reach error messages when the proxy URL cannot be parsed. The
fallback in `redactProxyUrl()` only removed credentials found between a literal
`//` and an `@` with no `/` in between, so an unencoded `/`, `\`, `?` or `#` or
a line break in the credentials, an `http:/` or `http:\\` separator, or a
missing scheme left the username and password, in full or in part, in
`ERR_PROXY_INVALID_CONFIG` messages, and `ProxyConfig.href` was not always
redacted in `ERR_PROXY_TUNNEL` messages. With `NODE_USE_ENV_PROXY`, a proxy URL
that only the fetch dispatcher rejects also printed the raw value on stderr
before user code runs. The proxy URL comes from the environment or the
application, but these messages reach a much wider audience, such as stderr,
container logs and log aggregation services. This vulnerability affects Node.js
26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to aaip for reporting this vulnerability and to ShogunPanda for fixing
it.

### Node.js v26.13.1 PSK ticket crosses distinct per-TLSSocket authentication realms after CVE-2026-123872 (CVE-2026-143937) - (medium)

A TLS session resumption flaw in Node.js lets a client authenticated with one
TLS-PSK identity resume its session on a different server socket that would
reject that identity. The hardening for CVE-2026-123872 disables session
resumption on direct server `TLSSocket` instances that share a `SecureContext`
without a `sessionIdContext` only when peer certificates are verified, so
servers that authenticate clients through a `pskCallback` were not covered. When
several server sockets share one `SecureContext`, and therefore its ticket keys,
but apply different `pskCallback` policies, a remote client holding a
low-privilege PSK for one service can obtain a session ticket there and resume
it on another service, skipping that service's PSK check and reaching data and
operations it was not authorized for. Exploitation requires this specific
deployment, with a shared `SecureContext`, per-socket PSK policies and no
`sessionIdContext`. This vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to ashdfrkl for reporting this vulnerability and to ShogunPanda for
fixing it.

### `ca: []` SNI context inherits the default mTLS CA (CVE-2026-143938) - (medium)

An incomplete fix for CVE-2026-123867 in Node.js TLS lets a client authorized
for the default hostname complete mutual TLS to a protected hostname that is
configured to trust no client CA. The documentation states that a supplied `ca`
option replaces the default CA list, so `server.addContext(host, { ca: [] })` on
an SNI context without a server certificate is meant to trust no client
certificate at all. Because the list is empty, no CA certificate is added and
the context is never marked as having its own trust store, so the handshake
keeps the default context's client CA. A remote client holding a certificate
signed by the default CA can select the protected hostname through SNI, is
reported as authorized even with `requestCert` and `rejectUnauthorized` enabled,
and can reach data meant for that host. Exploitation requires a server
configured with an empty `ca` list on a certificate-less SNI context. This
vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to ashdfrkl for reporting this vulnerability and to ShogunPanda for
fixing it.

### BindSessionsToServerName and CertCbDone mTLS Resumption & SNI CRL Revocation Bypasses (CVE-2026-143940) - (medium)

A client certificate revocation bypass in Node.js TLS lets a client present a
revoked certificate to a hostname whose SNI context is meant to reject it. When
a server registers an SNI context without a server certificate that sets only a
certificate revocation list, for example `server.addContext(host, { crl })`,
`TLSWrap::CertCbDone` skips that context entirely because it has neither a
certificate nor its own CA list, so the CRL is never applied. The fix for
CVE-2026-123867 started applying the CA of certificate-less SNI contexts but did
not cover contexts that set only `crl`. A remote client holding a certificate
signed by a trusted CA but listed on that CRL is accepted for the host and
reported as authorized even with `requestCert` and `rejectUnauthorized` enabled,
under both TLS 1.2 and TLS 1.3. This vulnerability affects Node.js 26.x, 24.x,
and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to maaly for reporting this vulnerability and to ShogunPanda for fixing
it.

### Node.js Permission Model: fs.readFile/writeFile check a second copy of a Buffer path, so a race reads/writes outside grants (CVE-2026-143946) - (medium)

A time-of-check to time-of-use race in the Node.js Permission Model lets code
read and write files outside the paths granted by `--allow-fs-read` and
`--allow-fs-write`. The one-round-trip fast paths of `fs.readFile()`,
`fs.writeFile()` and their `fs.promises` variants, implemented by the native
`ReadFileJob` and `WriteFileJob`, copy the path twice from the same JavaScript
value: the copy stored at construction is the one later opened on the thread
pool, while only a second copy taken in `run()` is checked against the
permission grants. When the path is a `Buffer` or `Uint8Array`, its bytes can
change between the two copies, for example through a pending `fs.read()` into
the same buffer, so the check covers an allowed path while the file actually
opened is outside the grant. Code running under the Permission Model can
therefore read the contents of, or create, truncate and write, files it was not
granted access to, without any additional permission. This vulnerability affects
Node.js 26.x.

Impact:

- This vulnerability affects all users of the 26.x release line.

Thanks to antaloaalonso for reporting this vulnerability and to 3zrv for fixing
it.

### Incomplete fix for CVE-2026-58040: the per-request checkServerIdentity reuse exemption is skipped for http.request() with an https.Agent (CVE-2026-144276) - (medium)

An incomplete fix for CVE-2026-58040 in Node.js HTTPS lets a server certificate
that fails a per-request `checkServerIdentity` callback be accepted when the
request is made through `http.request()` with an explicit `https.Agent`. The fix
for CVE-2026-58040 marks requests that carry their own `checkServerIdentity` so
that the agent does not hand them a reused socket or resume a cached TLS
session, but the mark was only set inside `https.request()`, so a request
created with `http.request({ protocol: 'https:', agent, checkServerIdentity })`
reached the same agent unmarked. Such a request could be served on a kept-alive
socket or a resumed session established by an earlier request without the check,
and the callback was never run. An attacker able to intercept the connection
with a certificate that chains to a trusted CA but fails the application's pin
can therefore read responses intended for the pinned server. This vulnerability
affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to cotu223 for reporting this vulnerability and to ShogunPanda for fixing
it.

### TLS session wrap binds claimed servername after CSI failure; secure resume skips hostname verification (CVE-2026-144277) - (medium)

An incomplete fix for CVE-2026-48934 in Node.js TLS lets a client skip hostname
verification by resuming a session that was obtained from a connection whose
server identity check failed. When a client connects with `rejectUnauthorized`
set to false and the server certificate does not match the requested
`servername`, the connection still completes and the resulting session is bound
to the claimed `servername`. If the application later passes that session to
`tls.connect()` with `rejectUnauthorized` set to true and the same `servername`,
the handshake is resumed, `checkServerIdentity` is not run again because the
session is reused, and the socket is reported as authorized for a peer that
never proved that identity. An attacker that can present a certificate from a
trusted CA for a different name to the first connection can then be accepted as
the intended server on the later verified connection, and read the data the
client sends. This vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to malikhamzaiqbal for reporting this vulnerability and to ShogunPanda
for fixing it.

### Node.js TLS external session cache resumes mTLS identities across SNI trust policies (CVE-2026-143947) - (medium)

A client certificate authorization bypass in Node.js TLS lets a client
authenticated for one SNI hostname resume its session on another hostname served
by the same server that does not trust its certificate. When a server implements
the documented external session cache through the `'newSession'` and
`'resumeSession'` events, `loadSession()` passes the cached session returned by
the application to OpenSSL before the SNI context of the new connection is
selected, and the cached session carries no binding to the hostname it was
created for. On a server that hosts several hostnames with
`server.addContext()`, each with its own client CA, and requires client
certificates, a client holding a valid certificate for one tenant can obtain a
TLS 1.2 session there, reconnect with the SNI name of another tenant and resume
it, and is reported as authorized for that tenant, reaching resources a fresh
handshake would refuse. This vulnerability affects Node.js 26.x, 24.x, and 22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to mickeyjoe for reporting this vulnerability and to mcollina for fixing
it.

### net.Server blockList silently dropped on Worker transfer leads to inbound authorization bypass (CVE-2026-143949) - (medium)

An authorization bypass in Node.js net lets clients from blocked addresses reach
a TCP server whose `blockList` stops being enforced after the server is
transferred to a Worker. A `net.Server` created with the `blockList` option
rejects listed peers in `onconnection()` before a socket is created or the
`connection` event is emitted, but when a listening server is transferred with
`worker.postMessage(..., [server])`, `Server.prototype[kTransfer]` copies the
other construction-time options without the block list, and the server rebuilt
in the receiving Worker has none. Every connection is then accepted, including
from addresses the application explicitly blocked, and reaches the application's
`connection` handler without any error or warning. An application that relies on
`blockList` to restrict which network peers can connect therefore silently fails
open once it moves its listening server to a Worker. This vulnerability affects
Node.js 26.x and 24.x.

Impact:

- This vulnerability affects all users of the 26.x and 24.x release lines.

Thanks to mftheux for reporting this vulnerability and to ShogunPanda for fixing
it.

### An `https` or `http2` server that refuses a client with `socket.destroy()` in a `'secureConnection'` listener still runs that client's request handler (CVE-2026-144283) - (medium)

An authorization bypass in Node.js HTTPS and HTTP/2 servers lets a client that
the application refuses during the TLS handshake still have its requests
processed. The server's own `'secureConnection'` listener attaches the HTTP
parser or the HTTP/2 session to the TLS socket before listeners added by the
application run, and `socket.destroy()` only closes the native handle later, so
requests that arrive in the same read as the end of the handshake are still
parsed and delivered to the `'request'` or `'stream'` handler, request bodies
included. An application that rejects unauthorized clients by calling
`socket.destroy()` in a `'secureConnection'` listener, for example when
`rejectUnauthorized` is false or to refuse a client certificate by name,
therefore runs request handlers for clients it intended to block. The same
missing check lets a request pipelined in the same read run after a request
handler destroys the socket. This vulnerability affects Node.js 26.x, 24.x, and
22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to Chris Rohlf in collaboration with Claude and Anthropic Research for
reporting this vulnerability and to ShogunPanda for fixing it.

### Permission Model Bypass: `v8.setHeapSnapshotNearHeapLimit()` Writes Heap Snapshots Outside `--allow-fs-write` (CVE-2026-123873) - (low)

A Permission Model bypass in Node.js lets code write a heap snapshot outside the
directories granted by `--allow-fs-write`. `v8.setHeapSnapshotNearHeapLimit()`
registers a callback that writes a `.heapsnapshot` file into `--diagnostic-dir`,
or the current working directory by default, when the V8 heap approaches its
limit. The destination is resolved only when the callback fires, and
`Environment::HeapSnapshotNearHeapLimitCallback()` wrote the file without
checking it against the filesystem write grants, so a permission check done when
the callback was registered no longer applied if the destination changed
afterwards, for example after `process.chdir()`. Code running under the
Permission Model can therefore make Node.js write a snapshot of the complete
JavaScript heap, including any secrets held in memory, to a location it was not
granted write access to. This vulnerability affects Node.js 26.x, 24.x, and
22.x.

Impact:

- This vulnerability affects all users of the 26.x, 24.x, and 22.x release
  lines.

Thanks to 0xoroot for reporting this vulnerability and to RafaelGSS for fixing
it.

## Dependency updates

This security release includes the following dependency updates to address
public vulnerabilities:

- llhttp on 26.x, 24.x, and 22.x
- openssl on 26.x, 24.x, and 22.x
- undici on 26.x, 24.x, and 22.x
- zstd on 26.x, 24.x, and 22.x

## Downloads and release details

- [Node.js v22.24.0](/blog/release/v22.24.0/)
- [Node.js v24.24.0](/blog/release/v24.24.0/)
- [Node.js v26.15.0](/blog/release/v26.15.0/)

---

The Node.js project will release new versions of the
26.x, 24.x, and 22.x release lines on or shortly after Wednesday, December 9th, 2026
to address security vulnerabilities.

The highest severity issue fixed in these releases is HIGH.

## Impact

The highest severity issue fixed in the 26.x release line is HIGH.
The highest severity issue fixed in the 24.x release line is HIGH.
The highest severity issue fixed in the 22.x release line is HIGH.

It's important to note that End-of-Life versions are always affected when a
security release occurs. To ensure your system's security, please use an
up-to-date version as outlined in our
[Release Schedule](https://github.com/nodejs/release#release-schedule).

## Release timing

Releases will be available on, or shortly after, Wednesday, December 9th, 2026.

## Contact and future updates

The current Node.js security policy can be found at
<https://nodejs.org/en/security/>. Please follow the process outlined in
<https://github.com/nodejs/node/blob/master/SECURITY.md> if you wish to report
a vulnerability in Node.js.

Subscribe to the low-volume announcement-only nodejs-sec mailing list at
<https://groups.google.com/forum/#!forum/nodejs-sec> to stay up to date on
security vulnerabilities and security-related releases of Node.js and the
projects maintained in the nodejs GitHub organization.
