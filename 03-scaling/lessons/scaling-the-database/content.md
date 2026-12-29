# Scaling the database: content for the video

Input for `/video-lesson scaling-the-database --voice am_michael`. No length target.

**One concept:** a database grows in steps, and each step has a cost. Replicas add reads. Shards add writes and space. As soon as data is on several machines, a broken network forces a choice between an old answer and no answer.

**The viewer already knows:** the database as the next limit, connection pool and pooler, hot row, waiting room (lesson 4); cache (lesson 3); a bigger machine (lesson 1); replica, asynchronous and synchronous replication, write-ahead log, eventual consistency, CAP's C (02, lesson 2); hot row and row locks (02, lesson 4); failover (04). What the lesson depends on is said again in one sentence.

**One example all the way through:** the ticket shop on sale day, 5,000 requests per second, one PostgreSQL database. Event 7, its row in `events` with `tickets_left`, and the table `orders`. Ana buys, Ben reads. One primary with replicas, then four shards. Example numbers, not benchmarks: 10 million orders, 3 of them Ana's; 1,000 writes per second for one server.

## Story

### 0. Scenario (a)
Lesson 4 added API servers. All of them use one database, and now it is full. More API servers only send it more work. The database is harder to grow because it holds the data.

### 1. Before splitting anything (b)
| Step | What it does | Cost |
|---|---|---|
| Index on `buyer` | Finds Ana's 3 orders without reading 10 million rows | Every new order must also update the index |
| Smaller pools or a pooler | Fewer open connections (lesson 4) | |
| Cache | The event page does not ask the database each time (lesson 3) | |
| Bigger machine | More of everything (lesson 1) | |

All of these still work with one database.

#### Reading the plan, and the order of the columns (q)
`EXPLAIN` before the query shows the plan. A sequential scan reads all the rows, an index scan goes through the index.

| Index (buyer, date) | Does it help? |
|---|---|
| Ana's orders in December | Yes: they are next to each other |
| All of Ana's orders | Yes: the buyer is the first column |
| All the orders of December | Usually not: a few for each buyer, all over the index. PostgreSQL can skip from buyer to buyer (skip scan, new in version 18), but it pays off only with few different buyers |

The index on the event is not used for event 7 when half of the orders are for it: reading the whole table is cheaper.

### 2. Read replicas (c)
Every write goes to the primary. Reads can go to a replica. Replicas do not add write capacity: each one must apply every write too. One server does 1,000 writes per second; with three replicas, still 1,000.

### 3. What a commit waits for (d)
| | Asynchronous (PostgreSQL's default) | Synchronous |
|---|---|---|
| Ana's commit waits for | the primary's disk | the primary's disk and a replica's disk |
| The primary dies right after | her confirmed order can be lost | the order is on the replica |
| Cost | possible loss | each commit waits for the network; if the replica stops, commits can wait without end |

### 4. Replication lag (e)
Ana buys, the primary commits, she opens her orders, the replica does not have the order yet, and she buys again. What she needs: read your own writes. The fix: for a short time after her purchase, send her reads to the primary. The purchase itself always checks the primary.

### 5. Failover and split brain (f)
A replica is promoted. PostgreSQL does not detect the failure by itself. If the old primary still accepts writes, there are two primaries: split brain. The failover must make sure that the old one has stopped.

### 5b. Many writes, before splitting (w)
The shop also saves every page view. Before shards, make the writes cheaper:
1. Remove the indexes that no query uses.
2. Batching: 1,000 page views in one command are one commit, not 1,000.
3. A queue in front of the database: the API server answers "received", and a worker writes at a steady speed. A peak makes the queue longer. If too many messages arrive all the time, it only grows.

The cost: "received" is not the result, and the data arrives later. Good for page views, emails and statistics. Not for Ana's purchase, which needs its answer now: there, the waiting room. A message can arrive twice, so a repeated one must change nothing (06, idempotency).

### 6. Partitioning, then sharding (g)
Partitioning: `orders` in one table per month, all on one server. Sharding: different rows on different servers. Replica = a copy of everything. Shard = a different part, so each shard needs its own replica.

### 7. The shard key (h)
| Key | What happens | Verdict |
|---|---|---|
| Month of the order | Every new order goes to the same shard | bad |
| Buyer | The order and the row of event 7 can be on two shards, so one purchase needs two databases | bad for the purchase |
| Event ID | The row of event 7 and its orders are together: one transaction in one database | the choice for this shop |

From ID to shard: ranges (easy to query, but the newest events are together on the last shard) or a hash (even, but a query for a range of events asks every shard).

### 8. The hot shard (i)
Everybody wants event 7, and one ID is always on one shard. Give it a shard of its own (the hot row stays a limit), or use event + section as the key (then counting asks several shards), and keep load away with the cache and the waiting room.

### 9. What sharding costs (j)
1. Queries without the key: Ana's orders are on several shards. Ask all, wait for the slowest.
2. Transactions over two shards: two-phase commit or a saga (06).
3. Unique rules: a shard checks only its own rows. Seats of event 7: works. An order number for the whole shop: two shards can both give out 500.
4. Adding a shard: hash modulo 4 to modulo 5 moves about 80% of the rows. Consistent hashing moves only the parts that the new shard takes over.

### 10. CAP (k, l)
| Word | Meaning in the theorem |
|---|---|
| Consistency | every read gives the latest write, as if there were one copy (linearizable) |
| Availability | every request that reaches a working server gets an answer, not an error |
| Partition tolerance | the promise holds even when the network between the servers loses messages |

The link between the primary and the replica breaks. Ana buys on the primary: 0. The replica still says 1. It answers (availability) or refuses (consistency). "Pick two of three" misleads: the choice exists only during a partition, and it is made for each operation. Event page: availability. Purchase: consistency.

### 11. SQL or NoSQL (m)
Not "NoSQL scales, SQL doesn't". Ask how the data is used. Purchases stay in PostgreSQL. Data found by one key, like a session, fits a key-value store.

### 12. In an interview (n)
The steps in order, each with its cost, then the side that each operation takes in a partition, and the one-sentence summary.

## Terms defined
| Term | Line |
|---|---|
| Query | b2 |
| Index | b4 |
| Plan (EXPLAIN) | q1 |
| Sequential scan, index scan | q2 |
| Read replica | c2 |
| Primary | c3 |
| Transaction, commit | d1 |
| Asynchronous replication | d2 |
| Synchronous replication | d4 |
| Replication lag | e1 |
| Read your own writes | e4 |
| Promote, failover | f1 |
| Split brain | f3 |
| Batching | w3 |
| Queue, worker | w4 |
| Idempotency (named, taught in 06) | w8 |
| Partitioning (of a table) | g2 |
| Sharding, shard | g4 |
| Shard key | h1 |
| Range sharding | h6 |
| Hash | h7 |
| Hot shard | i1 |
| Waiting room | w7, again in i4 |
| Two-phase commit (saga: named, taught in 06) | j2 |
| Consistent hashing | j5 |
| Consistency in CAP, linearizable | k2 |
| Availability in CAP | k3 |
| Partition tolerance, network partition | k4 |
| NoSQL | m1 |
| Relational database | m2 |
| Key-value store | m4 |

## Say it right
- Partition has two meanings. A partition of a table is a part of its rows. A network partition is a break between servers. CAP is about the second one.
- CAP's availability is stricter than "highly available": every working server must answer. A database that sends every purchase to the primary does not have it, and can still be up 99.9% of the time.
- Do not call a whole database CP or AP. PostgreSQL with an asynchronous replica is neither by the strict words: reads on the replica can be old, and a client that is cut off from the primary cannot write.
- Synchronous here means that the replica has the commit on its disk (PostgreSQL's default when a synchronous standby is set). `remote_apply` also waits until reads can see it.
- "Every new order goes to the same shard" is true for one shard per month, the example of the video. A hash of the month gives the same result: one month is one value.
- 80% is for a modulo from 4 to 5. The number depends on the two counts.
- In a synchronous set-up, a commit that never got a confirmation can still show as committed on the primary after a restart.
- Synchronous replication does not fix the replication lag by default: the change is on the replica's disk, but reads may not see it yet.

## Not in the video
- **Changed:** "connection pool" is one line, because lesson 4 teaches the pooler and the connection limit.
- **Cut in the review, interviewers rarely ask:** waiting on the replica for the position of the write in the write-ahead log (`WAIT FOR LSN`, PostgreSQL 19, §26.2.9); synchronous replication alone may not fix the lag (`remote_apply` does, §26.2.8); PACELC (Abadi, IEEE Computer, Feb 2012, https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf: during a partition, availability or consistency; else, latency or consistency).
- **Tool names, not needed:** Citus as the extension that shards PostgreSQL.
- **Left out:** monotonic reads, quorums (R + W > N) and databases with several primaries or no primary; geographic sharding and lookup tables; virtual shards; vertical and functional partitioning; joins across shards; consensus protocols. They need their own explanation, and the shop's answer does not depend on them.

## Where each claim comes from
Lines with no row here are the scenario, a reminder of an earlier lesson (transaction and commit: 02, lesson 1; pool, cache, bigger machine: lessons 1, 3 and 4 of this course), the shop's own choice (e8, m4), or the summary (n).

PG = PostgreSQL 19 documentation, https://www.postgresql.org/docs/current/

| Lines | Claim | Source |
|---|---|---|
| a2 | One full database is a limit for all the servers | Lessons 1 and 4 of this course |
| b3, b4 | Without an index, the whole table is read row by row; an index finds the rows through a search tree | PG §11.1 `indexes-intro.html` |
| b5 | An index must be kept in step with the table, which adds work to writes; remove indexes that are not used | PG §11.1 |
| q1, q2 | EXPLAIN shows the plan that the planner chose; sequential scan and index scan are two of its nodes, and a sequential scan visits every row (there is also a bitmap scan, a mix of the two, not named in the video) | PG §14.1 `using-explain.html` |
| q3, q4, q6 | An index on several columns is most efficient with conditions on the first columns; equality on them limits the part that is read | PG §11.3 `indexes-multicolumn.html` |
| q5 | Skip scan helps when the first column has few different values; with many, the planner will in most cases prefer a sequential scan | PG §11.3 (§11.5: "no more than several hundred distinct values"); new in version 18: https://www.postgresql.org/docs/release/18.0/ |
| q7 | With 7,000 of 10,000 rows, the plan is a sequential scan; fetching rows one by one is much more expensive than reading them in sequence | PG §14.1.1. One half is an example, not a limit |
| w2 | An index adds work to every write; remove the ones that are seldom or never used | PG §11.1 `indexes-intro.html` |
| w3 | One commit for each insert means a lot of work for each row; one commit at the end, or one command for all the rows, is cheaper | PG §14.4.1 and §14.4.2 `populate.html` |
| w4-w6 | The queue is a buffer, the service takes messages at its own speed; the queue keeps growing if messages arrive faster than they are handled; not suitable when the caller needs a quick answer | Azure, "Queue-Based Load Leveling pattern", https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling |
| w7 | The waiting room | Lesson 4 of this course |
| w8 | Most queue services can deliver a message more than once, so repeating it must give the same result | Azure, same page, "Problems and considerations" |
| c2-c4 | One server takes the writes; standbys follow it and can serve read-only queries; a write must reach every server | PG ch. 26 `high-availability.html`; §26.4 `hot-standby.html` |
| c5 | The write limit stays the same | Follows from the row above; 1,000 is an example number |
| d2, d3 | Asynchronous by default; committed transactions can be missing on the standby after a crash | PG §26.2.8 `warm-standby.html` |
| d4 | Synchronous: the commit waits until it is in the log on the disk of both servers; data is lost only if both fail at the same time | PG §26.2.8 |
| d5 | The wait is at least one round trip; commits may never complete if a synchronous standby crashes; name several candidates | PG §26.2.8, "Planning for High Availability" |
| e1 | The delay is typically under one second if the standby can keep up | PG §26.2.5 |
| e2 | A read on the standby right after a write on the primary can miss it | PG §26.2.9 "Read-Your-Writes Consistency" |
| e4 | Read-your-writes, defined | Vogels, "Eventually Consistent", https://www.allthingsdistributed.com/2008/12/eventually_consistent.html |
| e5 | Reading from the server that took the write gives it easily | Vogels, same page (always the same server); PG §26.4 (only the standby is behind) |
| f1 | A standby is promoted and becomes the primary | PG §26.3 `warm-standby-failover.html` |
| f2 | PostgreSQL has no software that detects the failure; other tools do | PG §26.3 |
| f3, f4 | The old primary must learn that it is no longer the primary, or both think they are | PG §26.3 |
| g1 | Shard when the size, or the writes, exceed one instance and replicas do not help | Azure Architecture Center, "Sharding pattern", "When to use this pattern", https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding |
| g2 | One large table in smaller physical pieces, for example by date range; a query can read only the partition it needs | PG §5.13 `ddl-partitioning.html` |
| g4 | Each shard has the same schema and its own part of the data, on its own server | Azure, "Solution" |
| g5 | A shard holds data that is in no other shard, so it needs its own copy | Follows from the row above |
| h1, h2 | The shard key; many values, even load, and most requests on one shard | Azure, "Shard key selection" |
| h3 | A date as the key puts the new rows together | Azure, "Shard key selection" and "Range-based sharding strategy" |
| h4, h5 | Rows with the same key value are on the same machine, across tables, so one transaction is enough | Citus, "Choosing Distribution Column", "Table Co-Location", https://docs.citusdata.com/en/stable/sharding/data_modeling.html |
| h6, h7 | Range against hash | Azure, "Range-based" and "Hash-based sharding strategy" |
| i1 | A hotspot is a shard with too much of the load | Azure, "Hash-based sharding strategy"; one value has one hash |
| i2 | A shard of its own for one important customer | Azure, "Advantages and considerations"; the hot row: 02, lesson 4 |
| i3 | A finer key spreads the writes; reading everything back asks every part | AWS, "Using write sharding", https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-sharding.html |
| i4 | Cache and waiting room | Lessons 3 and 4 of this course |
| j1 | A query over several shards runs on each one; the slowest decides | Azure, "Problems and considerations" |
| j2 | Transactions over shards need two-phase commit or eventual consistency | Azure, "Problems and considerations"; saga: 06 |
| j3 | Uniqueness is not checked between nodes, only with the key in the rule; automatic numbers in two shards can be the same | Citus, "Adding/Removing Constraints", https://docs.citusdata.com/en/stable/develop/reference_ddl.html; Azure, note on autoincremented values |
| j4 | With hash modulo N, a new shard moves most keys | Azure, "Scaling and data movement"; 80% computed: a key stays only if hash mod 4 = hash mod 5, 4 cases of 20 |
| j5 | Consistent hashing: a new node affects only some neighbours, the other nodes keep their keys; one node has several parts | DeCandia et al., "Dynamo", SOSP 2007, §4.2, https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf |
| k2 | As if every operation ran on one server | Gilbert and Lynch, "Perspectives on the CAP Theorem", 2012, §2, https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf; the word linearizable: Kleppmann, https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html |
| k3 | Every request to a node that has not failed gets a response that is not an error | Gilbert and Lynch §2; the exact wording: Kleppmann |
| k4 | The network may lose messages between groups of servers | Gilbert and Lynch §2 |
| k5-k7 | The server cannot know about the write; it answers and may be wrong, or it does not answer | Gilbert and Lynch §2, proof sketch; Kleppmann, "CAP-Availability" |
| l1-l3 | "2 of 3" was always misleading; no reason to give up C or A without a partition; the choice can change for each operation | Brewer, "CAP Twelve Years Later", 2012, https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/ |
| l2 | You do not choose P | Kleppmann; Brewer, same article |
| l3, l4 | Old numbers are fine far from the limit, but selling needs exact data | Gilbert and Lynch §4.3 (airline seats); the split between page and purchase is the shop's choice |
| m2, m3 | Flexible queries against tables designed for known queries | AWS, "NoSQL design for DynamoDB", https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html |
| m3 | Data over many servers by key; one partition has a fixed maximum | AWS, "Choosing between relational (SQL) and NoSQL", and "Best practices for partition keys", https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html |
