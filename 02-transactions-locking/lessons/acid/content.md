# ACID: content for the video

Input for `/video-lesson acid --voice am_michael`. No length target (coverage update of 27 Dec): about 7,300 characters, about 9 minutes.

**One concept:** ACID names four guarantees of a transaction. Each one is explained by the failure it prevents and the mechanism that prevents it in PostgreSQL. Then the limits: one machine, one database, and the words that people mix up with it.

**The viewer already knows:** transaction, commit, rollback, session (lesson 1). Each is said again in one sentence before it is used.

**One example all the way through:** the ticket shop on PostgreSQL. Table `events`, row `id = 7`, `tickets_left = 1`. Table `orders`. Ana's purchase is two writes in one transaction: lower `tickets_left`, and insert her order. Every letter starts again from one ticket and no order.

## Story

### 0. Scenario (a)
An interviewer asks what ACID means. The four words are not enough: say what breaks without each one, and how the database prevents it. Then the shop, the two writes, commit and rollback.

### 1. Atomicity (b)
| | `tickets_left` | Orders |
|---|---|---|
| First write done, then the database server crashes | 0, not committed | none |
| Without atomicity, after the restart | 0 | none |
| With atomicity, after the restart | 1 | none |

Mechanism: PostgreSQL keeps the old version of a changed row, and the new version counts only if the transaction commits. An error or a rollback sent by the client ends the same way.

### 2. Consistency (c)
The rules declared in the database hold. A declared rule is a constraint.
1. Ana asks for 2 tickets, 1 is left, a bug lets it pass. With no rule, the database stores -1.
2. `CHECK (tickets_left >= 0)`: the same write fails with an error, and the transaction can only roll back.
3. The shop now sells numbered seats. `UNIQUE (event_id, seat)`: the same seat cannot be in two orders for the event.
4. `FOREIGN KEY`: an order for event 99 fails, because event 99 does not exist.
5. The database only knows the declared rules. Lesson 1 declared that every order needs a buyer (`NOT NULL`). Without that rule, an order with no buyer is saved. So declare every rule that the database can check.
6. "The card was accepted" is a rule the database cannot check. That is the application's job.

### 3. Isolation (d)
1. Ana writes 0 and has not committed. Without isolation, Ben reads 0, sees "Sold out", and leaves. Then Ana rolls back.
2. With isolation, PostgreSQL gives Ben the last committed value, 1. Mechanism: a snapshot of the committed data at the moment his read begins (the default).
3. Atomicity is about what is kept at the end. Isolation is about what others can see before the end.
4. Pointer only: two buyers can still fight for the last ticket (lesson 3).

### 4. Durability (e)
1. Ana's transaction commits, and the shop confirms. One second later the server loses power. Without durability, her order is lost.
2. Mechanism: the write-ahead log, then fsync, and only then the confirmation. After the crash the log is applied again.
3. Why a log: adding to the end of one file is cheaper than updating every place that changed.
4. The price: each commit waits for the disk. The wait can be turned off, and then a crash can lose the last commits.

### 5. The two letters about a crash (f)
Before the commit: atomicity, nothing is kept. After the commit: durability, everything is kept.

### 6. When the machine is lost (g)
A destroyed disk destroys the log. A backup or a replica keeps the data elsewhere. Asynchronous replication (the default) can lose Ana's confirmed order. Synchronous replication waits for the replica, so each commit takes longer.

### 7. What ACID does not cover (h)
One transaction, one database. A rollback does not undo a card charge or an email. Two services with two databases need something else: sagas (topic 06).

### 8. The words that people mix up (i)
1. The C of ACID and the C of CAP, on the same replica: the first server says 0, the replica still says 1. No declared rule is broken, but the read is not the latest.
2. Eventual consistency, then BASE, letter by letter.
3. "NoSQL has no ACID" is wrong as a rule: MongoDB and DynamoDB have ACID transactions, with limits.

### 9. In an interview (j)
The purchase: one transaction in one ACID database, why, and the cost. The number on the event page: eventual consistency is fine, because the purchase checks the real value. Then the one-sentence summary.

## Terms defined
| Term | Line |
|---|---|
| Commit, rollback, transaction (two writes that go together) | a4, a5 |
| Atomicity | b4 |
| Constraint, consistency | c1 |
| CHECK, UNIQUE, FOREIGN KEY | c4, c6, c7 |
| Session | d1 |
| Isolation | d5, d7 |
| Snapshot | d6 |
| Write-ahead log | e4 |
| fsync | e5 |
| Durability | e7, f2 |
| Backup, replica | g2 |
| Asynchronous and synchronous replication | g3, g5 |
| CAP, and its C | i1, i4 |
| Eventual consistency | i5 |
| BASE, basically available, soft state | i6 |
| Relational database, NoSQL | i7 |
| Document, item | i9 |

## Cut first if the script runs long
Nothing on the must-cover list. After that: e8 (why a log), then b7.

## Say it right
- Atomic does not mean that nobody else works in the middle of the transaction. That is isolation (d7).
- Consistency in ACID is partly the developer's work. The 1983 paper says that a successful transaction commits only legal results. The database can check only the rules it knows.
- After an error inside a transaction, PostgreSQL rejects everything except `COMMIT` and `ROLLBACK`, and both roll back. So "can only roll back" is exact when there is no savepoint (lesson 1).
- A constraint should be declared whenever the database can check it. The application keeps the rest.
- A snapshot for each read is the default (Read Committed). Other levels keep one snapshot for the whole transaction (lesson 3).
- PostgreSQL never shows uncommitted data to another session, at any level. The SQL standard allows it at its lowest level (lesson 3).
- "Without atomicity", "without isolation" and "without durability" are what-if scenes. PostgreSQL does not behave like that. "With no rule" is real: PostgreSQL stores -1.
- "The wait can be turned off" is `synchronous_commit = off` (asynchronous commit). It loses recent commits, but does not corrupt data. Turning `fsync` off is different: it can corrupt data. Say this only if asked.
- Asynchronous commit (the local disk) and asynchronous replication (the replica) are two different settings.
- "Each read gives the latest write" is a simple form of CAP's consistency. The exact definitions, the choice during a network partition, and why "two of three" misleads belong to `scaling-the-database` (topic 03, lesson 5).
- Brewer writes that ACID and BASE are two ends of a spectrum, and that large systems mix both. So never present them as two camps.
- DynamoDB's transactions are ACID only inside the AWS Region where they are called. MongoDB's depend on its read and write concern settings. This is what "limits" means in i9.

## Not in the video
- **For the practice lesson:** a hotel with rooms (`rooms_free`) and bookings: a crash before and after the commit, which letter fits a failure, a declared rule and one that is not, a reader during an open transaction, a lost replica, an old value on a replica.
- **Lab:** the `CHECK` constraint, and an open transaction seen from a second terminal.
- **Left out, other lessons:** isolation levels and read phenomena (lesson 3), locks (lesson 4), sagas and two-phase commit (06), CAP in full, failover and replication lag (03, lesson 5).
- **Left out:** checkpoints, constraints checked at commit time (deferred), how PostgreSQL stores row versions beyond "the old version is still there".

## Where each claim comes from
PostgreSQL pages are the current documentation, version 19, opened on 2026-12-27.

| Lines | Claim | Source |
|---|---|---|
| a2 | ACID = atomicity, consistency, isolation, durability | [PostgreSQL glossary](https://www.postgresql.org/docs/current/glossary.html), "ACID"; [Haerder and Reuter 1983](https://cs-people.bu.edu/mathan/reading-groups/papers-classics/recovery.pdf), pp. 289-290, where the four properties are listed as ACID |
| a5 | A commit finalizes a transaction and makes it durable. A rollback undoes all operations since its start | Glossary, "Commit", "Rollback" |
| b2-b4, b6 | All the operations complete, or none. After a system failure, no partial results are visible | Glossary, "Atomicity"; [tutorial §3.4](https://www.postgresql.org/docs/current/tutorial-transactions.html) |
| b5 | An update does not immediately remove the old version of the row | [Routine vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html), "Recovering Disk Space" |
| b5 | A transaction that commits is marked as committed; the effects are not visible to others before that | [§67.1](https://www.postgresql.org/docs/current/transaction-id.html); glossary, "Isolation" |
| b7, c5 | After an error the transaction is aborted, and even COMMIT rolls it back | Tutorial §3.4 |
| c1 | Consistency: the data is always in compliance with integrity constraints | Glossary, "Consistency", "Constraint" |
| c3-c5 | A CHECK takes a condition, and a value that violates it raises an error | [Constraints §5.5, §5.5.1](https://www.postgresql.org/docs/current/ddl-constraints.html) |
| c6, c7 | UNIQUE over a group of columns; a foreign key must match a row of another table | Constraints §5.5.3, §5.5.5 |
| c8, c9 | By default a column might be null; NOT NULL forbids it | Constraints §5.5.2 |
| c10 | Consistency is often the developer's responsibility, helped by integrity constraints | [Vogels, "Eventually Consistent"](https://www.allthingsdistributed.com/2008/12/eventually_consistent.html). The card example follows: the database has only the data it was given |
| d1 | A session is a client and a backend that communicate over a connection | Glossary, "Session", "Connection" |
| d2-d5, d7 | The effects of a transaction are not visible to concurrent ones before it commits | Glossary, "Isolation"; tutorial §3.4; Haerder and Reuter, p. 290 |
| d6 | At the default level, a query sees a snapshot of the data committed before it began | [Transaction isolation §13.2.1](https://www.postgresql.org/docs/current/transaction-iso.html) |
| d8 | There are several levels, and the lower ones still allow some conflicts | Transaction isolation §13.2, Table 13.1 |
| e1-e3, e7 | Once committed, the changes remain after a crash | Glossary, "Durability"; Haerder and Reuter, p. 290 |
| e4, e7, e8 | The log reaches permanent storage before the data files change, it is applied again after a crash, and one sequential write costs less than flushing every changed page | [WAL §28.3](https://www.postgresql.org/docs/current/wal-intro.html) |
| e5 | The operating system caches writes in memory, and applications can force them to disk; PostgreSQL uses fsync() or an equivalent | [Reliability §28.1](https://www.postgresql.org/docs/current/wal-reliability.html); [`fsync` setting](https://www.postgresql.org/docs/current/runtime-config-wal.html) |
| e6, e9 | By default the server waits for the log before it reports success; without the wait, a crash can lose the most recent transactions | [Asynchronous commit §28.4](https://www.postgresql.org/docs/current/wal-async-commit.html) |
| f1, f2 | Before and after the commit | Follows from "Atomicity" and "Durability" above |
| g1 | Reliable storage does not cover the failure of the storage itself | Reliability §28.1 |
| g2 | Backup; replica | [Continuous archiving §25.3](https://www.postgresql.org/docs/current/continuous-archiving.html); glossary, "Replica" |
| g3, g4 | Streaming replication is asynchronous by default, and a crash of the primary can lose committed transactions | [Log-shipping standby §26.2.8](https://www.postgresql.org/docs/current/warm-standby.html) |
| g5 | With a synchronous standby, the commit waits until the standby has flushed the record to disk | [`synchronous_commit` setting](https://www.postgresql.org/docs/current/runtime-config-wal.html) |
| h1-h3 | Services with separate databases cannot simply use a local ACID transaction | [microservices.io, Saga](https://microservices.io/patterns/data/saga.html). The card and the email follow: a rollback undoes the operations of the transaction, nothing else |
| i1, i4 | The C of CAP is a single up-to-date copy of the data, and differs from the C of ACID, which is about the database rules | [Brewer 2012](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/), "ACID, BASE, and CAP"; Vogels |
| i2, i3 | A replica answers with an older value | Follows from g3 and i4 |
| i5 | Eventual consistency: with no new updates, all accesses eventually return the last value | Vogels |
| i6 | BASE and its parts; soft state can be regenerated; stale answers quickly may be worth more than exact ones slowly | [Fox et al. 1997](https://people.eecs.berkeley.edu/~brewer/cs262b/TACC.pdf), §1.4; Brewer 2012 |
| i7 | NoSQL databases store data differently than relational tables | [MongoDB, "What is NoSQL?"](https://www.mongodb.com/resources/basics/databases/nosql-explained) (vendor page) |
| i9 | MongoDB has multi-document ACID transactions, depending on read and write concern | [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/) |
| i9 | DynamoDB groups actions on several items, all or nothing; ACID only within one Region for global tables | [DynamoDB transactions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html) |
| j2-j4 | The choice and its cost | Design advice, built from the rows above |
