# Locking: content for the video

Input for `/video-lesson locking --voice am_michael`. About 9,700 characters, about 12 minutes. Trimmed on 27 Dec: secondary topics moved to "Not in the video".

**One concept:** the race happens in the gap between a read and the write that depends on it. Every technique here closes that gap, detects it, or keeps it short.

**The viewer already knows:** session, transaction, commit, rollback and the connection pool (lesson 1), isolation (lesson 2), the last-ticket race, lost update, Read Committed, Repeatable Read, the serialization error and the retry (lesson 3). Each one is restated in one sentence where it is used.

**One example all the way through:** PostgreSQL. Table `events`, row `id = 7`, `tickets_left = 1`, and a second row, `id = 8`, for the deadlock. Table `orders`. From "skip locked" on, a table `tickets` with one row for each ticket: 42 and 43. Ana and Ben buy at the same time.

## Story

### 1. The race, restated (a)
Both read 1, both write 0, both insert an order: two orders, one ticket. The cause is the gap between Ben's read and Ben's write.

### 2. The row lock (b)
One transaction, one row, until COMMIT or ROLLBACK. Plain reads do not wait. Every `UPDATE` takes the lock, but in the race it comes too late: Ben already had the old number.

### 3. Answer 1: atomic UPDATE (c)
```sql
UPDATE events SET tickets_left = tickets_left - 1
WHERE id = 7 AND tickets_left > 0;
```
| Step | Ana | Ben |
|---|---|---|
| 1 | locks the row, 1 becomes 0 | waits |
| 2a | commits | the WHERE is checked again: 0 > 0 is false, 0 rows changed, no error, sold out |
| 2b | rolls back | the row still says 1: he changes it to 0 and gets the ticket |

### 4. Answer 2: SELECT ... FOR UPDATE, pessimistic (d)
The last ten tickets cost more, so the code must read the number, choose the price, and then write. Ben waits at the read and gets the new value, 0.  The admin page with a plain `SELECT` brings the race back: its own `UPDATE` waits for Ana's lock, and then still writes its old 0.

### 5. The cost of waiting (e)
Contention and hot row. A lock held for 10 ms allows at most 100 purchases per second on that row. Waiting buyers keep connections and can empty the pool. `NOWAIT` fails at once. `SKIP LOCKED` needs separate rows, and the counter is a single row, so the shop keeps a table `tickets`. It gives Ana ticket 42 and Ben ticket 43.

### 6. Answer 3: a version column, optimistic (f)
```sql
UPDATE events SET tickets_left = 0, version = 6
WHERE id = 7 AND version = 5;
```
Ana changes one row, Ben zero rows. He starts again and reads 0. It is cheap when conflicts are rare, and the wrong tool for a hot row.

### 7. Answer 4: a stricter isolation level (g)
At Repeatable Read, Ben's write fails with a serialization failure, and the application retries the whole transaction.

### 8. The safety net: UNIQUE (h)
One order for each ticket number. If a bug tries to sell ticket 42 twice, the second insert fails.

### 9. Deadlock (i)
Two plain `UPDATE`s in opposite order: Ana holds 7 and wants 8, Ben holds 8 and wants 7. PostgreSQL checks after 1 second by default and aborts one. Retry the whole transaction, a few times, with longer and random waits. Prevention: the same order everywhere.

### 10. Hold with an expiry (j)
```sql
-- hold, in a short transaction
UPDATE tickets SET held_by = 'Ana', held_until = now() + interval '10 minutes'
WHERE id = 42 AND NOT sold AND (held_until IS NULL OR held_until <= now());
-- confirm, after the payment
UPDATE tickets SET sold = true
WHERE id = 42 AND NOT sold AND held_by = 'Ana' AND held_until > now();
```
Hold at 10:00 until 10:10. An expired hold is free even if the cleanup is late. Ana pays at 10:11: her confirm changes 0 rows. Authorize, confirm the ticket, then capture. If the confirm fails: cancel the authorization, or refund if the money was captured.

### 11. Distributed lock (k)
Redis: what it is for (one server runs the cleanup), and why it cannot replace the database check (a paused server loses the lock without knowing). 

### 12. Decision table (l)
| Use | When | Cost |
|---|---|---|
| Atomic `UPDATE` | the rule fits in one statement | the application must check the row count |
| `SELECT ... FOR UPDATE` | the code decides in between, high contention | waiting |
| Version column | rare conflicts | starting again |
| Serializable | the rule covers many rows | retries |
| Hold with an expiry | a person has to pay | a ticket can be blocked and never paid |

### 13. Interview answer (m), then one sentence (n)

## Terms defined
| Term | Line |
|---|---|
| session | a1 |
| lost update (restated by example) | a3, a4 |
| row lock | b1, b2 |
| commit, rollback | b2 |
| statement, atomic update | c1 |
| condition (WHERE) | c3 |
| Read Committed | c6 |
| number of rows changed | c7 |
| conflict, pessimistic locking | d6 |
| contention, hot row | e1 |
| connection pool | e3 |
| NOWAIT | e5 |
| SKIP LOCKED | e6 |
| optimistic locking | f1 |
| version number | f2 |
| serialization failure, snapshot (restated) | g2 |
| retry the whole transaction | g3 |
| unique constraint | h4 |
| deadlock | i3 |
| abort | i4 |
| hold | j2 |
| authorize, capture, refund | j9 |
| distributed lock, Redis | k1 |
| serializable | l4 |

## Say it right
- "Optimistic locking" holds no lock while the application works. The `UPDATE` itself still takes a row lock, like every `UPDATE`.
- The second check of the `WHERE` belongs to Read Committed. At Repeatable Read and Serializable, the waiting statement fails if the other transaction changed the row and committed.
- `FOR UPDATE` does not block a plain `SELECT` in PostgreSQL.
- The 100 purchases per second is an upper limit for this example (1,000 ms / 10 ms), not a benchmark.
- PostgreSQL has no feature that checks an application version column. Rails calls its column `lock_version`.
- `SELECT ... FOR UPDATE` in a plain query, `NOWAIT` and `SKIP LOCKED` are not in the SQL standard. Other products have their own rules.
- In the video PostgreSQL aborts Ben. It could be Ana.
- A UNIQUE column can still hold several NULLs in PostgreSQL, by default. While the first insert is not committed, the second one waits, and it fails only if the first one commits.
- `UNIQUE` on `orders.ticket_id` needs one order row for each ticket. It does not work with only a counter in `events`.
- In PostgreSQL, `now()` is the start time of the transaction. That is one more reason to keep the hold and the confirm short.
- A hold is data, not a database lock. Fowler describes the same idea as a pessimistic offline lock.
- The payment provider decides how long an authorization lasts, so the hold must be shorter than that. It can also fail at the capture: see `../06-saga`.

## Not in the video
- **Cut as secondary (27 Dec):** shared and exclusive locks, lock timeout settings (`lock_timeout`, `idle_in_transaction_session_timeout`), job queues and counting with `SKIP LOCKED`, a version check for a person who edits for minutes, what Repeatable Read does to a waiting `UPDATE` or `FOR UPDATE`, which transaction a deadlock aborts (hard to predict), `FOR UPDATE` on a row that does not exist yet (the gift code), advisory locks.
- **Left out:** row locks next to table locks, buying more than one ticket at once, `FOR NO KEY UPDATE` and `FOR KEY SHARE`, SQLSTATE codes, fencing tokens and Redlock, exclusion constraints.
- **Belongs to other lessons:** write skew (lesson 3), keeping a transaction on one connection (lesson 1), what happens when the capture fails (06-saga), waiting rooms (03-scaling).
- **For the practice lesson:** new cases, with other names and numbers.
- **Lab:** the race in two terminals, then `SELECT ... FOR UPDATE` and the atomic `UPDATE`.

## Where each claim comes from
PostgreSQL pages: the current docs, version 19 when opened (27 Dec 2026). "Reasoning" = it follows from the sourced facts named, and no source states it.

| Lines | Claim | Source |
|---|---|---|
| a1-a5 | The race and the lost update | Lesson 3 |
| b1, b3 | Two transactions never hold conflicting locks on one row. Row locks block only writers and lockers of that row | PostgreSQL §13.3.2, https://www.postgresql.org/docs/current/explicit-locking.html |
| b2 | Row locks are released when the transaction ends | PostgreSQL §13.3.2 |
| b3 | A plain `SELECT` at Read Committed sees only committed data | PostgreSQL §13.2.1, https://www.postgresql.org/docs/current/transaction-iso.html |
| b4 | Every `UPDATE` takes a row lock | PostgreSQL §13.3.2 |
| b5 | The lock came too late | Reasoning from b1, b4 and lesson 3 |
| c1-c6, c9 | The waiting `UPDATE` checks its `WHERE` again on the new row after a commit, and goes ahead on the old row after a rollback. Read Committed is the default | PostgreSQL §13.2.1 |
| c7, c8 | A count of 0 is not an error | PostgreSQL UPDATE, "Outputs", https://www.postgresql.org/docs/current/sql-update.html |
| d2-d5 | `FOR UPDATE` waits, then locks and returns the updated row | PostgreSQL §13.3.2, §13.2.1 |
| d6 | The name "pessimistic" for `SELECT ... FOR UPDATE` | Rails API, https://api.rubyonrails.org/classes/ActiveRecord/Locking/Pessimistic.html |
| d8, d9 | A plain `SELECT` is not blocked, so the admin page brings the race back | §13.3.2 for the read, the rest is reasoning |
| e1, e2 | Purchases of one row run one at a time: at most 100 per second at 10 ms | Reasoning from b1 and b2 (1,000 / 10) |
| e3 | When every client of the pool is in use, requests wait in a queue. The default maximum is 10 | node-postgres, https://node-postgres.com/apis/pool |
| e3 | Waiting buyers can fill the pool | Reasoning from the row above: a waiting transaction keeps its connection |
| e5, e6 | `NOWAIT` reports an error. `SKIP LOCKED` skips locked rows | PostgreSQL SELECT, "The Locking Clause", https://www.postgresql.org/docs/current/sql-select.html |
| e7 | Any free ticket, with `SKIP LOCKED` | Reasoning from the row above |
| f1, f6, f9 | Optimistic methods hope that conflicts do not occur, validate, and start again if validation fails. They fit when conflicts are rare | Kung and Robinson 1981, pages 213-215 (the pages read), https://www.eecs.harvard.edu/~htk/publication/1981-tods-kung-robinson.pdf |
| f2-f7 | A version column goes up with each update, a stale write is refused, the application handles it | Rails API, https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html |
| f9 | When several people use the same data, one commits and the others fail | Fowler, Pessimistic Offline Lock, https://www.martinfowler.com/eaaCatalog/pessimisticOfflineLock.html |
| g1, g2 | The error at Repeatable Read | PostgreSQL §13.2.2, §13.3.2 |
| g3 | Retry the complete transaction, including the logic that chose the values | PostgreSQL §13.5, https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html |
| h4, h6 | A unique constraint, and what the second insert does | PostgreSQL §5.5.3, https://www.postgresql.org/docs/current/ddl-constraints.html, and unique index checks, https://www.postgresql.org/docs/current/index-unique-checks.html |
| i1-i3, i7 | Deadlock with plain `UPDATE`s, one transaction is aborted, hard to predict which, same order prevents it | PostgreSQL §13.3.4 |
| i4 | The check runs after `deadlock_timeout`, 1 second by default | https://www.postgresql.org/docs/current/runtime-config-locks.html |
| i6 | Retrying after a deadlock | PostgreSQL §13.3.4, §13.5 |
| i6 | Limited retries, growing wait, random part | Amazon Builders' Library, https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ |
| j1 | Do not keep a transaction open while waiting for a person | PostgreSQL §13.3.4. "Or for a payment" is reasoning |
| j2, j3, j6 | A ticket seller gives buyers a few minutes, then frees the tickets | Stripe, https://docs.stripe.com/payments/checkout/managing-limited-inventory |
| j2-j5 | One business transaction across several database transactions | Fowler, Pessimistic Offline Lock. The `held_until` columns are our design |
| j7, j8 | A late cleanup is harmless, a late payment is not | Reasoning from the two conditions |
| j9 | Authorize, capture later, cancel an authorization | Stripe, https://docs.stripe.com/payments/place-a-hold-on-a-payment-method |
| j9 | Refund a captured payment | Stripe, https://docs.stripe.com/refunds |
| j9 | Confirm the ticket between authorize and capture | Reasoning, and the order of steps in `../06-saga` |
| k1 | A Redis lock is a key with an expiry time | Redis, https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/ |
| k3 | A paused client can lose the lock without knowing. Fine for avoiding double work, not for correctness | Kleppmann, https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html |
| l1-l3, l5, m1-m3 | The choice | Reasoning from the rows above |
| l4 | Serializable is the strictest level and needs retries | PostgreSQL §13.2.3 |
