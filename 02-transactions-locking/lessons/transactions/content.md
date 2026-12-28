# Transactions: content for the video

Input for `/video-lesson transactions --voice am_michael`. No length target. The script has about 8,350 characters, and the video lasts about 10 min 20 s.

**One concept:** a transaction turns several writes into one unit. The database keeps all of its changes, or none of them.

**The viewer already knows:** request, TCP connection, HTTP and idempotency keys (`../../../01-request-flow-concurrency`). Every database term is defined here.

**One example all the way through:** a ticket shop on PostgreSQL. Table `events`, row `id = 7`, `tickets_left = 1`. Table `orders`, one row for each purchase (`event_id`, `buyer`). Ana buys the last ticket: write 1 lowers `tickets_left`, write 2 inserts her order.

## Story

| Part | Lines | What happens |
|---|---|---|
| 1. A purchase is two writes | a1-a6 | Tables, write, connection, session |
| 2. The crash | b1-b4 | Write 1 is kept, write 2 never comes: zero tickets, no order |
| 3. Why: autocommit | c1-c5 | Each command commits on its own. Enough for one command, not for two |
| 4. The fix: a transaction | d1-d7 | `BEGIN`, write 1, write 2, `COMMIT`. Pending changes are seen only inside the session |
| 5. The same crash again | e1-e6 | The connection closes, PostgreSQL rolls back. A lost network and a database crash end in the same way |
| 6. An error inside | f1-f9 | A missing buyer breaks the transaction until `ROLLBACK`. `COMMIT` after an error. Savepoint. Nothing to undo after a commit |
| 7. Autocommit elsewhere | g1-g3 | MySQL, the SQL standard, drivers |
| 8. The pool | h1-h9 | The `pool.query` bug, one connection for the whole transaction, always give it back, never with the transaction open |
| 9. Keep it short | i1-i11 | Lock and connection are held. No payment inside. Where `BEGIN` and `COMMIT` go. Idle transactions |
| 10. Two databases | j1-j10 | An ordinary transaction works with one database server. Then the two answers: a distributed transaction with two-phase commit, or a saga, with the cost of each |
| 11. Unknown result | k1-k8 | The connection drops during `COMMIT`. Same purchase ID, look first, unique rule. A refused order rolls back the whole second try |
| 12. Interview and summary | l1-l4, m1-m2 | What to choose, why, and the cost |

### What each session sees
| Command | This session sees | The other sessions see |
|---|---|---|
| `BEGIN` | 1, no order | 1, no order |
| Write 1 | 0, no order | 1, no order |
| Write 2 | 0, Ana's order | 1, no order |
| `COMMIT` | 0, Ana's order | 0, Ana's order |

### The pool bug
| Call | Goes to | Result |
|---|---|---|
| `pool.query('BEGIN')` | connection 1 | an open transaction with nothing in it |
| `pool.query(write 1)` | connection 2 | committed at once by autocommit |
| `pool.query(write 2)` | any free one | fails |
| `pool.query('ROLLBACK')` | any free one | write 1 stays |

The fix: `const client = await pool.connect()`, then `client.query(...)` for everything, `ROLLBACK` in `catch`, `client.release()` in `finally`.

## Terms defined
| Term | Line |
|---|---|
| API server | a2 |
| Table, row | a3 |
| Write (a command that changes data) | a4 |
| Connection, session | a5, a6 |
| SQL, command | a6 |
| Commit, autocommit | c2 |
| Transaction | d1 |
| Pending | d3 |
| Rollback | e3 (automatic), f4 (as a command) |
| Savepoint | f7 |
| SQL standard | g2 |
| Driver | g3 |
| Connection pool | h2 |
| Lock (one sentence, details in lesson 4) | i2 |
| Card provider | i5 |
| Unknown result | k2, k3 |
| Unique rule | k7 |
| Idempotency key | k8 |

## Say it right
- Autocommit commits each command **if it succeeds**. A command that fails is rolled back on its own.
- The first crash is the API server, not the database. The rollback follows from the closed connection.
- The database must notice the closed connection first. A command that is already running may finish before that. Outside a transaction, its result can even be committed.
- After an error, PostgreSQL rejects every command except `COMMIT`, `ROLLBACK` and `ROLLBACK TO` a savepoint. Other products can behave in another way.
- `COMMIT` in a failed transaction gives no exception in PostgreSQL. The command tag says `ROLLBACK`.
- "Pending" is the word of the video for not committed.
- In PostgreSQL no other session sees a pending change. Other products and levels: lesson 3.
- Reads are not blocked by the lock in i2. Only other writes to that row, and reads that ask for a lock, wait.
- Connections 1 and 2 in the pool bug are one possible outcome. The pool may also pick the same connection by luck, so the bug can stay hidden in tests.
- 10 connections and 5 seconds are example numbers, not defaults or measurements.
- "Around one business operation" is design advice, not a rule of the database. Some frameworks can wrap the whole request.
- "One database server" is about an ordinary transaction. Several databases on the same server: SQL Server allows it, PostgreSQL does not (tested on PostgreSQL 16 on 28 Dec 2026).
- Two-phase commit gives atomic commit. It does not make the change visible on both servers at the same instant.
- The outbox is not an alternative to a saga. It makes a saga step save its data and its message together (06, lesson 3).
- In the unknown result there is a third case: the first commit is still running. The unique rule covers it.

## Not in the video
- **For the practice lesson:** another case (moving a booking from seat 12 to seat 14), what another session reads, an error in the middle, `pool.query`, an email inside a transaction, a lost answer to `COMMIT`.
- **For the reference sheet only:** `START TRANSACTION` is the standard form of `BEGIN`. Names of the limits: `idle_in_transaction_session_timeout`, `transaction_timeout`, `statement_timeout`. `pg_xact_status` tells whether a known transaction committed.
- **Later lessons:** the name ACID and the log on disk (2), isolation levels (3), locks and holding a ticket (4).
- **Left out:** sequences that are not rolled back, schema changes inside a transaction, how two-phase commit works (06-saga), how PgBouncer pools transactions.

## Where each claim comes from
All opened on 27 Dec 2026.

| Lines | Claim | Source |
|---|---|---|
| a5, a6 | A session lets a client and the database interact over a connection | PostgreSQL docs, [Glossary](https://www.postgresql.org/docs/current/glossary.html), "Session", "Connection" |
| a6 | One client's commands are processed one at a time, in order | node-postgres docs, [Pooling](https://node-postgres.com/features/pooling) |
| b1-c5 | Without `BEGIN`, each command is its own transaction: committed if it succeeds, otherwise rolled back | PostgreSQL docs, [BEGIN](https://www.postgresql.org/docs/current/sql-begin.html), "Description" |
| c2, d5 | Commit makes the changes visible to others and durable | PostgreSQL docs, [COMMIT](https://www.postgresql.org/docs/current/sql-commit.html), "Description" |
| d1-d5 | All or nothing. Changes of an open transaction are invisible to other sessions, and become visible together | PostgreSQL docs §3.4, [Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) |
| d6 | `BEGIN` inside an open transaction only gives a warning. The server handles many connections at once | BEGIN, "Notes"; PostgreSQL docs §1.2, [Architectural Fundamentals](https://www.postgresql.org/docs/current/tutorial-arch.html) |
| d7 | At the default level, two reads in one transaction can see different data | PostgreSQL docs §13.2.1, [Read Committed](https://www.postgresql.org/docs/current/transaction-iso.html) |
| e2-e5 | When a connection ends, normally or not, an open transaction is rolled back | PostgreSQL docs, [Message Flow](https://www.postgresql.org/docs/current/protocol-flow.html), "Termination" |
| e6 | A completed transaction is not lost in a crash, and an unfinished one has no effect | PostgreSQL docs §3.4 |
| f1, f2 | Data that breaks a rule of the table gives an error; not-null | PostgreSQL docs §5.5, [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) |
| f3-f5 | After an error only `COMMIT` and `ROLLBACK` are accepted, and both roll back | PostgreSQL docs §3.4; COMMIT, "Description" and "Outputs" |
| f6, f7 | A savepoint is a mark. Work after it can be undone, and work before it is kept, also after an error | PostgreSQL docs §3.4; [SAVEPOINT](https://www.postgresql.org/docs/current/sql-savepoint.html) |
| f8 | Nested transactions use savepoints | [Rails API](https://api.rubyonrails.org/classes/ActiveRecord/Transactions/ClassMethods.html), "Nested transactions"; [Django docs](https://docs.djangoproject.com/en/stable/topics/db/transactions/), `atomic` |
| f9 | `ROLLBACK` acts on the current transaction. Outside one it has no effect, only a warning | PostgreSQL docs, [ROLLBACK](https://www.postgresql.org/docs/current/sql-rollback.html). A new transaction as the way back follows from that |
| g1 | MySQL runs with autocommit on by default | MySQL 8.4 manual, [START TRANSACTION, COMMIT, and ROLLBACK](https://dev.mysql.com/doc/refman/8.4/en/commit.html) |
| g2 | In the standard, any command opens a transaction, and it must be ended explicitly | PostgreSQL docs, [START TRANSACTION](https://www.postgresql.org/docs/current/sql-start-transaction.html), "Compatibility"; Django docs, "Why Django uses autocommit". Both describe the standard. The standard itself was not opened |
| g3 | Some client libraries send `BEGIN` and `COMMIT` automatically | PostgreSQL docs §3.4, note |
| h1, h2 | A new connection needs a handshake, and the server holds a limited number of clients. So: a pool | node-postgres docs, Pooling |
| h4-h7 | `pool.query` uses the first free client. A transaction must use one client | node-postgres docs, [pg.Pool](https://node-postgres.com/apis/pool) and [Transactions](https://node-postgres.com/features/transactions) |
| h8 | A client must always be released, also after an error, or the pool runs out | node-postgres docs, Pooling |
| h9 | Releasing a client does not send `ROLLBACK` in node-postgres | Source code of [pg-pool](https://github.com/brianc/node-postgres/blob/master/packages/pg-pool/index.js), `_release`. Other drivers can do it, so the script says "may" |
| i2 | A changed row stays locked until the transaction ends, and other writes to it wait | PostgreSQL docs §13.3, [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html), "Row-Level Locks" |
| i3 | When every client is in use, requests wait in a queue | node-postgres docs, pg.Pool |
| i4, i5, i9 | A transaction should hold only database statements: no HTTP calls, no email | GitLab docs, [Transaction guidelines](https://docs.gitlab.com/development/database/transaction_guidelines/), "Transaction speed" |
| i6 | A change in another system cannot be rolled back by your database | Brandur Leach, [Implementing Stripe-like Idempotency Keys in Postgres](https://brandur.org/idempotency-keys), "Foreign state mutations" |
| i8, i9 | One transaction for the whole request becomes inefficient when traffic grows | Django docs, "Tying transactions to HTTP requests". The advice "one business operation" follows from b1-b4 and this |
| i10, i11 | An idle open transaction holds locks and stops the clean-up of old row versions. The limit is off by default | PostgreSQL docs, [Client Connection Defaults](https://www.postgresql.org/docs/current/runtime-config-client.html), `idle_in_transaction_session_timeout` |
| j1-j3 | A session works with one server. Several databases on one server depend on the product | PostgreSQL docs, [Managing Databases, Overview](https://www.postgresql.org/docs/current/manage-ag-overview.html): one connection, one database; Microsoft, [Transaction locking guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide): several databases in one instance act as a local transaction |
| j5-j7 | A distributed transaction commits everywhere or nowhere: first prepare, then commit or roll back | Microsoft, same guide, "Distributed transactions"; MySQL, [XA transactions](https://dev.mysql.com/doc/refman/8.4/en/xa.html) |
| j8 | A prepared transaction keeps its locks until the decision, also when the coordinator is gone | PostgreSQL docs, [PREPARE TRANSACTION](https://www.postgresql.org/docs/current/sql-prepare-transaction.html); tested on PostgreSQL 16 on 28 Dec 2026: the lock was still held after the session closed, and the transaction was still there after a restart |
| j9, j10 | A saga: local transactions, a compensation for each step, no isolation in between. The usual choice between services | [microservices.io: Saga](https://microservices.io/patterns/data/saga.html); Microsoft, [Saga pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) |
| k1-k3 | The connection can drop during `COMMIT`, and the application then has to find out what happened | PostgreSQL docs, [System Information Functions](https://www.postgresql.org/docs/current/functions-info.html), `pg_xact_status` |
| k4-k8 | The same key on every try lets a client repeat a request without doing it twice | Stripe API docs, [Idempotent requests](https://docs.stripe.com/api/idempotent_requests); Brandur Leach, same article |
| k7 | A unique constraint refuses a second row with the same value. The error then breaks that whole transaction (f3), so its first write is undone too | PostgreSQL docs §5.5, "Unique Constraints" |

## Spelling for the voice
In script.json only: "Postgress", "S-Q-L", "My S-Q-L", "idem-potency". On screen and on the pages: PostgreSQL, SQL, MySQL, idempotency.
