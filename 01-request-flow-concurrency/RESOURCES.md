# Request flow and Node concurrency: resources

Every source here was opened on 2026-12-21 or 2026-12-22, and those for pages 8 and 9 on 2026-12-24. "Checked" means the passages for that lesson were read.

## Knowledge

### Lesson 2: TCP handshake (checked)
- [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html)
  The TCP standard. Use for: the three messages (§3.5, Figure 6), why there are three (§3.4.1, §3.5), old duplicate SYNs (Figure 8), resets (§3.5.2), failed opens (§3.8.3).
- [High Performance Browser Networking: Building Blocks of TCP, by Ilya Grigorik](https://hpbn.co/building-blocks-of-tcp/)
  **Primary read for this lesson.** Use for: what the handshake costs, with New York to London numbers.
- [RFC 6298: Computing TCP's Retransmission Timer](https://www.rfc-editor.org/rfc/rfc6298.html)
  Use for: how long a client waits before it resends a SYN (rules 2.1 and 5.5).
- [Node.js: common system errors](https://nodejs.org/api/errors.html#common-system-errors)
  Use for: what `ECONNREFUSED` and `ETIMEDOUT` mean.
- [Node.js: http.globalAgent](https://nodejs.org/api/http.html#httpglobalagent)
  Use for: connection reuse by default since Node 19.
- [Cloudflare: SYN packet handling in the wild](https://blog.cloudflare.com/syn-packet-handling-in-the-wild/)
  Use for: the kernel's SYN and accept queues. Deeper than the video; links TCP to the event loop.
- [listen(2), Linux manual](https://man7.org/linux/man-pages/man2/listen.2.html)
  Use for: what `backlog` limits.

### Lesson 1: DNS (checked)
- [RFC 1034: Domain Names, Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034.html)
  **Primary read for this lesson** (§5.3.3). Use for: why one shared file stopped scaling (§2.1), recursive and iterative (§2.3, §4.3.1), TTL and planned changes (§3.6), the resolver's steps (§5.3.3).
- [RFC 9499: DNS Terminology](https://www.rfc-editor.org/rfc/rfc9499.html)
  Use for: exact meaning of TLD (§2), referral (§4), resolver and authoritative server (§6).
- [Chromium: net/dns README](https://chromium.googlesource.com/chromium/src/+/HEAD/net/dns/README.md)
  Use for: the browser's own cache, and the system resolver behind it.
- [RFC 2606: Reserved Top Level DNS Names](https://www.rfc-editor.org/rfc/rfc2606.html)
  Use for: `.example` is reserved for examples (§2).

### Lesson 3: TLS (checked)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)
  **Primary read for this lesson** (§2). Use for: the full handshake (Figure 1), what is encrypted (§1.2), key shares (§4.2.8), CertificateVerify (§4.4.3), leaked keys (Appendix E.1).
- [RFC 5280: X.509 Certificates](https://www.rfc-editor.org/rfc/rfc5280.html)
  Use for: a certificate ties a name to a key (§3.1), the chain to a trusted root (§3.2, §6.1), dates (§6.1.3).
- [RFC 9525: Service Identity in TLS](https://www.rfc-editor.org/rfc/rfc9525.html)
  Use for: how the name is matched, wildcards included (§6.3).
- [RFC 2631](https://www.rfc-editor.org/rfc/rfc2631.html) (§1) and [RFC 7748](https://www.rfc-editor.org/rfc/rfc7748.html) (§6.1): Diffie-Hellman
  Use for: how both sides reach the same secret, and why a listener cannot.
- [High Performance Browser Networking: Transport Layer Security](https://hpbn.co/transport-layer-security-tls/)
  Use for: the cost in round trips, forward secrecy. It describes TLS 1.2, which needs one round trip more than 1.3.
- [Node.js: X509 certificate error codes](https://nodejs.org/api/tls.html#x509-certificate-error-codes)
  Use for: reading certificate errors in a log.

### Lesson 4: HTTP (checked)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
  **Primary read for this lesson** (§9.2). Use for: stateless (§3.3), safe and idempotent methods (§9.2), status classes (§15), 401 and 403 (§15.5).
- [RFC 9112: HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
  Use for: the message format (§2.1).
- [RFC 6265: HTTP State Management Mechanism](https://www.rfc-editor.org/rfc/rfc6265.html)
  Use for: a cookie that carries a session identifier (§3).
- [The Idempotency-Key HTTP Header Field, IETF draft 07](https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-07.html)
  Use for: making a POST repeatable. It is a draft, not a published standard.
- [Stripe: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
  Use for: a real API that supports idempotency keys.

### Lesson 5: L4 vs L7 (checked)
- [RFC 7098: Using the IPv6 Flow Label for Load Balancing in Server Farms](https://www.rfc-editor.org/rfc/rfc7098.html#section-3)
  **Primary read for this lesson, and the neutral definition of L4 and L7** (§3).
- [RFC 3234: Middleboxes, Taxonomy and Issues](https://www.rfc-editor.org/rfc/rfc3234.html)
  Use for: why a session stays on one server (§2.8), proxies that pick from a pool (§2.18). Neutral.
- [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html)
  Use for: many requests on one long connection (§9.1). RFC 9110 §3.7 defines the reverse proxy.
- [AWS: How Elastic Load Balancing works](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)
  Use for: one real product, a target per connection (NLB) or per request (ALB). Vendor source.
- AWS details: [NLB listeners](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html), [ALB HTTPS listener](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-https-listener.html), [X-Forwarded headers](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/x-forwarded-headers.html)
  Use for: who ends TLS, and how the server gets the client's address.
- Algorithms (opened on 2026-12-28): [NGINX: upstream module](https://nginx.org/en/docs/http/ngx_http_upstream_module.html), [NGINX: HTTP load balancing](https://nginx.org/en/docs/http/load_balancing.html), [HAProxy 3.0 configuration](https://docs.haproxy.org/3.0/configuration.html), [Envoy: load balancers](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers), [AWS: ALB target group attributes](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html), [Google SRE book: Load balancing in the datacenter](https://sre.google/sre-book/load-balancing-datacenter/)
  Use for: round robin, weights, least connections, slow start, servers that fail fast, hashing.
- [Mitzenmacher: The Power of Two Choices](https://www.eecs.harvard.edu/~michaelm/postscripts/tpds2001.pdf) and [Karger and others: Consistent hashing](https://www.cs.princeton.edu/courses/archive/fall09/cos518/papers/chash.pdf)
  Use for: why two random choices are enough, and why few clients move on a ring.

### Lesson 6: event loop (checked)
- [Node.js: Don't Block the Event Loop (or the Worker Pool)](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
  **Primary read for lessons 6 and 7.** Use for: the two kinds of thread, what blocking costs, offloading.
- [Node.js: The Node.js Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
  Use for: phases and callback queues.
- [libuv: Design overview](https://docs.libuv.org/en/v1.x/design.html)
  Use for: network I/O on the loop, file work on the thread pool.
- [MDN: await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await), [async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function), [Promise() constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise)
  Use for: why `async` does not time-slice.
- [MDN: JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) and [microtask guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)
  Use for: run to completion, and microtasks before the next callback.

### Lesson 7: worker threads (checked)
- [Node.js: worker_threads](https://nodejs.org/api/worker_threads.html)
  Use for: when workers help (CPU work) and when they do not (I/O), copy, transfer and share, pools.
- [libuv: Thread pool work scheduling](https://docs.libuv.org/en/v1.x/threadpool.html)
  Use for: libuv's own threads, which are not worker threads.
- [MDN: SharedArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)
  Use for: why shared writes need atomic operations.
- [Node.js: os.availableParallelism()](https://nodejs.org/api/os.html#osavailableparallelism)
  Use for: sizing a pool.

### Page 8: processes, threads and cores (checked)
- [Operating Systems: Three Easy Pieces, "Concurrency: An Introduction"](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf)
  **Primary read for this page.** Use for: threads share an address space, and switches between threads.
- The same book: ["The Abstraction: The Process"](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf) and ["Limited Direct Execution"](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf)
  Use for: what a process is, and what a context switch saves.
- [Node.js: cluster](https://nodejs.org/api/cluster.html) and [worker_threads](https://nodejs.org/api/worker_threads.html)
  Use for: processes that share a port, and threads that can share memory.

### Page 9: UDP (checked)
- [RFC 768: User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768.html)
  **Primary read for this page.** Use for: no guarantee of delivery.
- [RFC 8085: UDP Usage Guidelines](https://www.rfc-editor.org/rfc/rfc8085.html)
  Use for: UDP is connectionless and does not send lost packets again.
- [RFC 8835: Transports for WebRTC](https://www.rfc-editor.org/rfc/rfc8835.html), [RFC 9000: QUIC](https://www.rfc-editor.org/rfc/rfc9000.html), [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html)
  Use for: calls over UDP, and lost data sent again above UDP.

Lessons 6 and 7 also use timings measured on this Mac. The conditions are in each `content.md`.

## Wisdom (Communities)
- [Pramp / Exponent Practice](https://www.pramp.com/faq)
  Peer mock interviews, for practising these answers out loud with another engineer. Found by search, not tried: check the current free limits before signing up.

## Gaps
- None open. The neutral definition of L4 and L7 that was missing is RFC 7098 §3.
