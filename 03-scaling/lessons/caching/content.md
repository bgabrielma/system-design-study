# Caching: content for the video

Input for `/video-lesson caching --voice am_michael`. No length target. The script has about 8,600 characters, about 11 minutes.

**One concept:** a cache answers the repeated reads, so the database doesn't have to. The price is a copy that can be old. So limit its age, plan for the moment when the copy is missing, and never decide a purchase from it.

**The viewer already knows:** the three API servers and the 5,000 requests per second (lesson 1), Redis with sessions, keys and TTL (lesson 2), TTL (DNS lessons), CDN, edge, hit and miss (CDN lesson), commit and the conditional UPDATE (02).

**One example all the way through:** the page of event 7. On sale day, 4,000 of the 5,000 requests per second ask for it. The row in PostgreSQL has `tickets_left`. The copy in Redis has the key `event:7` and a TTL of 10 seconds. The query takes a tenth of a second. All of these are example numbers, not benchmarks.

## Story

### 1. What breaks (a)
4,000 requests per second run the same query and get the same answer. PostgreSQL is full, and the purchases use the same database. More API servers only send the same query from more places.

### 2. Cache-aside (b)
| Step | Who | What |
|---|---|---|
| 1 | Server A, for Ana | asks Redis for `event:7`: nothing. A miss |
| 2 | Server A | reads the row in PostgreSQL |
| 3 | Server A | stores a copy in Redis, and answers Ana |
| 4 | Server B, for Ben | asks Redis for `event:7`: found. A hit, no query |

### 3. What to cache (c)
Hit ratio = hits / all reads: 95 of 100 is 95%. A miss costs more than no cache. Cache what many requests need and what may be a little old. The page with Ana's orders: one reader, few hits. The decision of a purchase: never.

### 4. Stale data and TTL (d)
Ben buys the last ticket: PostgreSQL says 0, Redis says 1. That copy is stale. The TTL of 10 seconds limits it. Ana still sees 1 and clicks buy. The purchase runs in PostgreSQL, where `tickets_left > 0` is false: no row changes, sold out. An old page, but no double sale.

### 5. Invalidation (e)
The start moves from 20:00 to 21:00. Commit, then delete `event:7`. The other order lets a reader store the old row again. A small race remains even in the right order:

| Moment | Server A (reads) | Server B (writes) | Key `event:7` |
|---|---|---|---|
| 1 | miss, reads 20:00 | | empty |
| 2 | | commits 21:00 | empty |
| 3 | | deletes the key | empty |
| 4 | stores 20:00 | | 20:00, old |

The delete can also fail. So keep the TTL. On sale day, do not delete the key on every purchase: almost every read would be a miss.

### 6. The other patterns (f)
Read-through (the cache loads), write-through (done when both have it), write-behind (cache first, database later: a change can be lost).

### 7. Eviction (g)
Memory is full, so Redis removes keys, for example by LRU. Expiry = time, eviction = space. The code must always be ready for a miss. Sessions go in a separate Redis.

### 8. Stampede (h)
The key expires. In a tenth of a second, 4,000 × 0.1 = about 400 requests miss and run the same query.

| Fix | What it removes | Cost |
|---|---|---|
| One request rebuilds, with a lock that has a TTL | the 400 equal queries | the others wait a moment |
| Serve the old copy: fresh for 10 s, kept for 15 s | the wait too | the page can be 15 s old |
| Jitter: 10 s plus 0 to 2 s | many keys that expire together | does not help one popular key |

### 9. Hot key (i)
One key is on one Redis server. More Redis servers split the keys, not one key. More copies help: A, B and C keep the page in their own memory for 1 second.

### 10. Redis down, cold, or nothing to store (j)
All 4,000 per second reach PostgreSQL. Load the popular pages before the sale, and limit the page queries. Event 999 doesn't exist: store "not found", with a short TTL.

### 11. Where the copy sits (k)
| Place | Good | Cost |
|---|---|---|
| Ana's browser | no request at all | helps only Ana, servers can't delete it |
| CDN | near many users, never reaches the servers | only pages that are the same for everyone |
| Memory of A, B, C | no network call | three different copies |
| Redis | one copy for all, one delete | a network call, one more system |

The delays add up: a CDN can store a copy from Redis that is already 10 seconds old.

### 12. Private data (l)
A CDN is a shared cache. `Cache-Control: private`: a shared cache must not store it, Ana's browser may. In Redis, put the user in the key: `orders:ana`.

### 13. Interview (m) and summary (n)

## Terms defined
cache b1 · Redis b2 · key b3 · miss b4 · hit b6 · cache-aside b7 · hit ratio c1 · stale d2 · TTL d3 · invalidation e2 · read-through f1 · write-through f2 · write-behind f3 · eviction g1 · LRU g2 · expiry vs eviction g3 · stampede h3 · lock (in Redis) h4 · stale-while-revalidate h6-h7 · jitter h9 · hot key i1 · cold cache j2 · CDN k3 · shared cache l1 · private (header) l2

Not defined, because an earlier lesson did: query, commit, row (02), header (01), session (lesson 2).

## Say it right
- On screen: `event:7`, `orders:ana`, PostgreSQL, Redis. In `script.json` only: "Reddiss", "Postgress".
- Redis and TTL are restated with the definitions of lesson 2 (its lines d2 and d7).
- 10 seconds is a choice for this page, not a rule.
- TTL limits the age of the copy, counted from the moment it is stored.
- "Fresh for 10, kept for 15" is done by the application in Redis (Amazon calls it a soft and a hard TTL). `stale-while-revalidate` is the name of the HTTP version, from RFC 5861.
- Write-through here is Microsoft's and Amazon's sense: the database and the cache are updated in the same write operation. In some products, the application writes only to the cache, and the cache writes to the database.
- Redis evicts only if a memory limit and an eviction policy are set. Its LRU is approximate, so say "a key that hasn't been used for a long time", not "the oldest key". With the policy `noeviction`, it refuses new data instead.
- g4: this happens with a policy that may remove any key, or any key with a TTL. Sessions have a TTL.
- Several Redis servers split the keys only in a cluster. A replica holds a full copy, and is another way to spread the reads of a hot key.
- Falling back to PostgreSQL when Redis is down is what the application does, not something Redis does.
- The lock is there to save work, not to keep data correct. If two requests rebuild, nothing breaks.

## Not in the video
- **HTTP caching details** (`ETag`, `no-cache`, `s-maxage`, checking with the origin): the CDN lesson has the idea. `no-store` is one word more than the example needs.
- **LFU and the other eviction policies**: LRU is the one asked first; the rest is a setting.
- **`noeviction`**: see "Say it right".
- **Leases** (Facebook): one mechanism for the race and the stampede. The lock and the TTL give the same reasoning with less.
- **Early random refresh** (Vattani et al.): a third fix for the stampede, rarely needed in an interview.
- **Why delete the key and not update it**: deletes can be repeated without harm, and two updates can arrive in the wrong order. For the practice page only if it is taught, so it is not there.
- **Redis replicas and clusters**: lesson 2 has the replica; sharding is in lesson 5.
- **CDN purge, cache poisoning, encryption, value format between versions**: operation, not design basics.

## Where each claim comes from
| Lines | Claim | Source |
|---|---|---|
| a3-a5, c3 | Cache when many requests need the same result, and when old data is acceptable; a unique result per request gives a useless hit ratio | Amazon Builders' Library, "When we use caching" |
| b4-b7 | Hit, miss and the cache-aside steps; the application maintains the cache | Azure, Cache-Aside, "Solution"; ElastiCache, "Lazy loading"; Memcache paper §2 |
| c1 | Hit ratio = hits / (hits + misses) | Redis, Key eviction, "Using the INFO command" |
| c2 | A miss makes three trips | ElastiCache, "Lazy loading" |
| c2-c3 | With few hits, the overhead can be more than the benefit | Azure, Cache-Aside, "When to use this pattern" |
| c4, d6, m4 | The cache is not the authoritative store | Azure, Caching guidance; Memcache paper §2 |
| d2, d5 | Long expiry: stale data. Short expiry: more reads from the database | Azure, Cache-Aside, "Lifetime of cached data" |
| d3-d4 | After the timeout, the key is deleted; an expired key is not returned | Redis, EXPIRE, "How Redis expires keys" |
| d6-d7 | The conditional UPDATE changes no row at 0 | 02, lesson 4 |
| e2-e3 | Write to the data store, then delete the item; the other order can store the old value again | Azure, Cache-Aside, "Solution" and the last note |
| e4 | A reader can store an old value after the change ("stale set") | Memcache paper §3.2.1 |
| e6 | A TTL on every key also catches a forgotten or failed delete | AWS, Caching best practices, "Time-to-live" |
| e7 | Constant deletes send many reads to the database; for data that changes fast, use a TTL of a few seconds | Memcache paper §3.2.1; AWS, Caching best practices, "Time-to-live" |
| f1 | Read-through | Azure, Cache-Aside, "Solution" |
| f2 | Write-through, slower writes, data that nobody reads | Azure, Caching guidance, "Keep the cache consistent on writes"; ElastiCache, "Write-through" |
| f3-f4 | Write-behind writes to the database later; until then the cache is the system of record; fine only if a lost change doesn't matter | Oracle Coherence, "Write-Behind Caching"; Azure, "Cache highly dynamic data" |
| g1-g2 | Eviction at the memory limit, LRU, approximate | Redis, Key eviction |
| g3 | Expiry policy vs eviction policy | Amazon Builders' Library, "Cache expiration" |
| g4 | Use two Redis instances for cache and for keys that must stay | Redis, Key eviction, "Eviction policies" |
| h1-h3 | Cache stampede | Vattani et al., VLDB 2015, §1; Redis, Cache-aside |
| h4 | Only one request is out for a missing item | Amazon Builders' Library, "thundering herd"; Memcache paper §3.2.1 |
| h4-h5 | A lock with SET, NX and EX, released when it expires | Redis, SET, "Patterns" |
| h6-h7 | Serve the old copy while one request refreshes it | RFC 5861 §3; Amazon Builders' Library, soft and hard TTL; Memcache paper, "Stale values" |
| h8-h9 | Keys with the same TTL expire together; add randomness | AWS, Caching best practices, "The thundering herd" |
| i1-i2 | One key is on one node | Redis, Cluster specification, key distribution; Memcache paper §3.3 (one key can be 20% of a server's requests) |
| i2 | 4,000 reads per second is far below what one Redis server does in its own benchmark | Redis, Benchmarks |
| i3 | A cache in server memory in front of the shared cache | Azure, Caching guidance; Memcache paper §3.2.3 (copies when one server can't manage the request rate) |
| j1-j4 | Cache down or cold: the database gets the surge; cap the requests | Amazon Builders' Library, "External caches"; Azure, Caching guidance |
| j3 | Fill the cache in advance | Azure, Cache-Aside, "Priming the cache" |
| j5 | Store the negative answer with its own TTL | Amazon Builders' Library, "Other considerations" |
| k2 | A service can't force a client to remove data from its cache | Azure, Caching guidance, "Invalidate data in a client-side cache" |
| k4-k5 | Memory of each server: fast, but different copies. Shared cache: same view, slower, one more system | Azure, Caching guidance, "Private caching", "Shared caching"; Amazon Builders' Library |
| k6 | The delays add up | Follows from the TTLs: the CDN counts from the moment it receives the page |
| l1-l2 | Shared cache, private cache, `private` | RFC 9111 §1, §5.2.2.7 |
| l3 | Keep data of different users apart in a shared store | Follows from how a key works (b3) |

Computed: 4,000 requests per second × 0.1 seconds = 400 (h2). 3 servers, 1 read per second each (i3).

### Sources
- Azure, Cache-Aside pattern: https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside
- Azure, Caching guidance: https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching
- Amazon Builders' Library, Caching challenges and strategies: https://aws.amazon.com/builders-library/caching-challenges-and-strategies/ (primary read)
- AWS, ElastiCache, Caching strategies: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html
- AWS, Caching best practices: https://aws.amazon.com/caching/best-practices/
- Redis, Key eviction: https://redis.io/docs/latest/develop/reference/eviction/
- Redis, EXPIRE: https://redis.io/docs/latest/commands/expire/
- Redis, SET: https://redis.io/docs/latest/commands/set/
- Redis, Cache-aside: https://redis.io/docs/latest/develop/use-cases/cache-aside/
- Redis, Cluster specification: https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/
- Redis, Benchmarks: https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/benchmarks/
- Nishtala et al., Scaling Memcache at Facebook, NSDI 2013: https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf
- Vattani et al., Optimal Probabilistic Cache Stampede Prevention, VLDB 2015: https://www.vldb.org/pvldb/vol8/p886-vattani.pdf
- Oracle Coherence, Caching Data Sources: https://docs.oracle.com/en/middleware/fusion-middleware/coherence/14.1.2/develop-applications/caching-data-sources.html
- RFC 9111, HTTP Caching: https://www.rfc-editor.org/rfc/rfc9111.txt
- RFC 5861, stale-while-revalidate: https://www.rfc-editor.org/rfc/rfc5861.txt
