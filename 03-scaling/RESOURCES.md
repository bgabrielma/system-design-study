# Scaling: resources

Every source here was opened on 2026-12-27. "Checked" means the passages for that lesson were read. Each lesson's `content.md` maps every claim to its source.

## Knowledge

### Lesson 1: vertical vs horizontal scaling (checked)
- [Azure: Design to scale out](https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/scale-out)
  **Primary read for this lesson.** Use for: scaling out, stateless servers, finding the bottleneck.
- Google SRE book: [Monitoring](https://sre.google/sre-book/monitoring-distributed-systems/), [Service best practices](https://sre.google/sre-book/service-best-practices/), [Load balancing in the datacenter](https://sre.google/sre-book/load-balancing-datacenter/), [Cascading failures](https://sre.google/sre-book/addressing-cascading-failures/)
  Use for: throughput and latency, spare capacity (N plus one), load tests.
- [NGINX: HTTP load balancing](https://nginx.org/en/docs/http/load_balancing.html)
  Use for: round robin and least connections.
- AWS: [Change the instance type](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/change-instance-type-of-ebs-backed-instance.html), [Memory optimized instances](https://docs.aws.amazon.com/ec2/latest/instancetypes/mo.html), [On-demand pricing](https://aws.amazon.com/ec2/pricing/on-demand/), [How Elastic Load Balancing works](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html), [Health checks](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html)
  Use for: the limits of a bigger machine, a load balancer with a spare. Vendor source.
- [Brendan Gregg: The USE method](https://www.brendangregg.com/usemethod.html)
  Use for: which resource is full.
- [PostgreSQL: High availability](https://www.postgresql.org/docs/current/high-availability.html) and [Node.js: Cluster](https://nodejs.org/api/cluster.html)
  Use for: why databases are harder to copy, using all the CPU cores.

### Lesson 2: stateless servers and sessions (checked)
- [The Twelve-Factor App: Processes](https://12factor.net/processes)
  **Primary read for this lesson.** Use for: keep nothing in a server between requests.
- OWASP: [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html)
  Use for: session IDs, cookie flags, why a token is hard to stop early.
- [RFC 6265: Cookies](https://www.rfc-editor.org/rfc/rfc6265.html), [RFC 7519: JWT](https://www.rfc-editor.org/rfc/rfc7519.html), [RFC 7009: Token revocation](https://www.rfc-editor.org/rfc/rfc7009.html)
  Use for: how the cookie comes back, expiry and signature of a token, short lives and refresh tokens.
- AWS: [Sticky sessions](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html), [Make systems stateless](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html)
  Use for: how a load balancer remembers, and what happens when a server goes away. Vendor source.
- Redis: [Session store](https://redis.io/docs/latest/develop/use-cases/session-store/), [Replication](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/)
  Use for: sessions with a TTL, the replica, lost writes at a failover. Vendor source.

### Lesson 3: caching (checked)
- [Amazon Builders' Library: Caching challenges and strategies](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/)
  **Primary read for this lesson.** Use for: when a cache is worth it, and what happens when it fails.
- Azure: [Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside), [Caching guidance](https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching)
  Use for: cache-aside, the order of write and delete, what to cache.
- [ElastiCache: Caching strategies](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html) and [Oracle Coherence: Caching data sources](https://docs.oracle.com/en/middleware/fusion-middleware/coherence/14.1.2/develop-applications/caching-data-sources.html)
  Use for: write-through, write-behind, read-through. Vendor sources.
- Redis: [Key eviction](https://redis.io/docs/latest/develop/reference/eviction/), [EXPIRE](https://redis.io/docs/latest/commands/expire/), [SET](https://redis.io/docs/latest/commands/set/)
  Use for: expiry vs eviction, LRU, the lock for one rebuild.
- [Nishtala et al. 2013: Scaling Memcache at Facebook](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf)
  Use for: the race that remains after a delete, many misses at once.
- [RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.txt) and [RFC 5861: Stale content](https://www.rfc-editor.org/rfc/rfc5861.txt)
  Use for: private data in a shared cache, stale while revalidate.

### Lesson 4: autoscaling and elasticity (checked)
- [Azure: Autoscaling](https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling)
  **Primary read for this lesson.** Use for: metrics, schedules, flapping, what an application needs before it can scale.
- [NIST SP 800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf)
  Use for: the definition of elasticity.
- AWS: [Target tracking](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html), [Capacity and autoscaling](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/capacity-autoscaling-best-practice.html), [Connection draining](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html)
  Use for: the scaling loop, choosing a metric, warm-up, removing a server. Vendor source.
- [Kubernetes: Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
  Use for: the same loop in another product.
- Google SRE book: [Cascading failures](https://sre.google/sre-book/addressing-cascading-failures/), [Handling overload](https://sre.google/sre-book/handling-overload/)
  Use for: overload that spreads, load shedding.
- PostgreSQL: [Connection settings](https://www.postgresql.org/docs/current/runtime-config-connection.html), [wiki: Number of database connections](https://wiki.postgresql.org/wiki/Number_Of_Database_Connections); [PgBouncer features](https://www.pgbouncer.org/features.html)
  Use for: the connection limit, why more connections get slower, the pooler.
- [Cloudflare Waiting Room](https://developers.cloudflare.com/waiting-room/about/), [Azure: Throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling), [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585)
  Use for: waiting room, rate limiting, error 429.

### Lesson 5: scaling the database (checked)
- [Azure: Sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)
  **Primary read for this lesson.** Use for: shard keys, range and hash, what sharding costs.
- [PostgreSQL docs](https://www.postgresql.org/docs/current/): indexes, replication, failover, partitioning. The exact pages are in the lesson's `content.md`.
- PostgreSQL, indexes and writes: [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html), [Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html), [Combining Multiple Indexes](https://www.postgresql.org/docs/current/indexes-bitmap-scans.html), [Populating a Database](https://www.postgresql.org/docs/current/populate.html), [Release 18](https://www.postgresql.org/docs/release/18.0/)
  Use for: reading a plan, the order of the columns, when an index is not used, many rows in one commit.
- [Azure: Queue-Based Load Leveling pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)
  Use for: a queue in front of the database, and when it does not fit.
- [Gilbert and Lynch 2012: Perspectives on the CAP Theorem](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf), [Brewer 2012: CAP Twelve Years Later](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/), [Kleppmann: Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)
  Use for: exact meanings of C, A and P, and why "pick two of three" misleads.
- [Vogels: Eventually Consistent](https://www.allthingsdistributed.com/2008/12/eventually_consistent.html)
  Use for: read your own writes.
- [DeCandia et al. 2007: Dynamo](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
  Use for: consistent hashing.
- DynamoDB: [NoSQL design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html), [Partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html)
  Use for: SQL and NoSQL by access patterns, hot keys. Vendor source.
