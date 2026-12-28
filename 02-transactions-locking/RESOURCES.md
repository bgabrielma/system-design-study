# Transactions and locking: resources

Every source here was opened on 2026-12-27. "Checked" means the passages for that lesson were read. Each lesson's `content.md` maps every claim to its source.

## Knowledge

### Lesson 1: transactions (checked)
- [PostgreSQL docs §3.4: Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
  **Primary read for this lesson.** Use for: all or nothing, what other sessions see, errors inside a transaction, savepoints.
- PostgreSQL commands: [BEGIN](https://www.postgresql.org/docs/current/sql-begin.html), [COMMIT](https://www.postgresql.org/docs/current/sql-commit.html), [ROLLBACK](https://www.postgresql.org/docs/current/sql-rollback.html), [SAVEPOINT](https://www.postgresql.org/docs/current/sql-savepoint.html), [START TRANSACTION](https://www.postgresql.org/docs/current/sql-start-transaction.html)
  Use for: autocommit, COMMIT after an error, how the SQL standard differs ("Compatibility").
- PostgreSQL details: [Glossary](https://www.postgresql.org/docs/current/glossary.html), [Message Flow, "Termination"](https://www.postgresql.org/docs/current/protocol-flow.html), [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html), [Client Connection Defaults](https://www.postgresql.org/docs/current/runtime-config-client.html), [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [System Information Functions](https://www.postgresql.org/docs/current/functions-info.html)
  Use for: session and connection, a lost connection, locks until the end of a transaction, idle transactions, unique rules, the unknown result of a commit.
- node-postgres: [Transactions](https://node-postgres.com/features/transactions), [Pooling](https://node-postgres.com/features/pooling), [pg.Pool](https://node-postgres.com/apis/pool)
  Use for: one connection per transaction, the `pool.query` bug, always releasing a connection.
- [MySQL 8.4: START TRANSACTION, COMMIT, and ROLLBACK](https://dev.mysql.com/doc/refman/8.4/en/commit.html)
  Use for: autocommit is on by default there too.
- [Django: Database transactions](https://docs.djangoproject.com/en/stable/topics/db/transactions/) and [Rails: Transactions](https://api.rubyonrails.org/classes/ActiveRecord/Transactions/ClassMethods.html)
  Use for: savepoints for nested transactions, the cost of one transaction per request.
- [GitLab: Transaction guidelines](https://docs.gitlab.com/development/database/transaction_guidelines/)
  Use for: no external calls inside a transaction.
- [Stripe: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) and [Brandur Leach: Implementing Stripe-like Idempotency Keys in Postgres](https://brandur.org/idempotency-keys)
  Use for: repeating a purchase safely when the result is unknown.
- Two databases (opened on 2026-12-28): [PostgreSQL: Managing Databases](https://www.postgresql.org/docs/current/manage-ag-overview.html), [PostgreSQL: PREPARE TRANSACTION](https://www.postgresql.org/docs/current/sql-prepare-transaction.html), [Microsoft: Transaction locking guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide), [MySQL 8.4: XA transactions](https://dev.mysql.com/doc/refman/8.4/en/xa.html), [microservices.io: Saga](https://microservices.io/patterns/data/saga.html)
  Use for: what one ordinary transaction can cover, distributed transactions, two-phase commit and its locks, when a saga is the usual choice.

### Lesson 2: ACID (checked)
- [PostgreSQL docs §3.4: Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
  **Primary read for this lesson.** Use for: all or nothing, hidden unfinished work, the log on disk.
- PostgreSQL details: [Glossary](https://www.postgresql.org/docs/current/glossary.html), [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html), [Reliability](https://www.postgresql.org/docs/current/wal-reliability.html), [Asynchronous Commit](https://www.postgresql.org/docs/current/wal-async-commit.html), [Log-Shipping Standby Servers](https://www.postgresql.org/docs/current/warm-standby.html), [Routine Vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html)
  Use for: the definition of each letter, CHECK, UNIQUE, NOT NULL and FOREIGN KEY, fsync, what a crash can lose, replicas.
- [Haerder and Reuter 1983: Principles of Transaction-Oriented Database Recovery](https://cs-people.bu.edu/mathan/reading-groups/papers-classics/recovery.pdf)
  Use for: the paper that named ACID (pp. 289-290).
- [Brewer 2012: CAP Twelve Years Later](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/) and [Vogels: Eventually Consistent](https://www.allthingsdistributed.com/2008/12/eventually_consistent.html)
  Use for: the C of CAP next to the C of ACID, eventual consistency.
- [Fox et al. 1997](https://people.eecs.berkeley.edu/~brewer/cs262b/TACC.pdf)
  Use for: BASE (§1.4).
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/) and [DynamoDB transactions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html)
  Use for: NoSQL databases with ACID transactions, and their limits. Vendor sources.

### Lesson 3: race conditions and isolation levels (checked)
- [PostgreSQL docs §13.2: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
  **Primary read for this lesson.** Use for: the table of levels, the default, snapshots, what each level does in PostgreSQL.
- PostgreSQL details: [MVCC introduction](https://www.postgresql.org/docs/current/mvcc-intro.html), [Application-level checks](https://www.postgresql.org/docs/current/applevel-consistency.html), [Serialization Failure Handling](https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html), [wiki: SSI](https://wiki.postgresql.org/wiki/SSI)
  Use for: reads that do not block writes, rules over several rows, error 40001 and the retry, write skew.
- [Berenson et al. 1995: A Critique of ANSI SQL Isolation Levels](https://arxiv.org/pdf/cs/0701157)
  Use for: lost update (§4.1) and write skew (§4.2), which the SQL standard does not name.
- [Ports and Grittner 2012: Serializable Snapshot Isolation in PostgreSQL](https://arxiv.org/pdf/1208.4179)
  Use for: write skew (§2.1.1).
- MySQL 8.4: [InnoDB isolation levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html), [Introduction to InnoDB](https://dev.mysql.com/doc/refman/8.4/en/innodb-introduction.html)
  Use for: another product has another default.
- [MITRE CWE-362](https://cwe.mitre.org/data/definitions/362.html) and [AWS REL05-BP03](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_limit_retries.html)
  Use for: the definition of a race condition, limiting retries.

### Lesson 4: locking (checked)
- [PostgreSQL docs §13.3: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html)
  **Primary read for this lesson** (row-level locks and deadlocks).
- PostgreSQL details: [Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [UPDATE](https://www.postgresql.org/docs/current/sql-update.html), [SELECT, "The Locking Clause"](https://www.postgresql.org/docs/current/sql-select.html), [Lock settings](https://www.postgresql.org/docs/current/runtime-config-locks.html), [Unique index checks](https://www.postgresql.org/docs/current/index-unique-checks.html)
  Use for: what a waiting UPDATE does, rows changed, NOWAIT and SKIP LOCKED, the deadlock check, UNIQUE.
- [Kung and Robinson 1981: On Optimistic Methods for Concurrency Control](https://www.eecs.harvard.edu/~htk/publication/1981-tods-kung-robinson.pdf) (pages 213-215 read), [Rails: Optimistic locking](https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html), [Rails: Pessimistic locking](https://api.rubyonrails.org/classes/ActiveRecord/Locking/Pessimistic.html)
  Use for: optimistic vs pessimistic, the version column.
- [Fowler: Pessimistic Offline Lock](https://www.martinfowler.com/eaaCatalog/pessimisticOfflineLock.html) and [Stripe: Managing limited inventory](https://docs.stripe.com/payments/checkout/managing-limited-inventory)
  Use for: a hold with an expiry time.
- Stripe: [Place a hold on a payment method](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method), [Refunds](https://docs.stripe.com/refunds)
  Use for: authorize, capture, cancel, refund. Vendor source.
- [Redis: Distributed locks](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/) and [Kleppmann: How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)
  Use for: why a Redis lock does not replace the check in the database.
- [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
  Use for: limited retries with a random wait.
