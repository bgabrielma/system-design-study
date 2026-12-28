# Race conditions and isolation levels: content for the video

Input for `/video-lesson isolation-levels --voice am_michael`. No length target.

**One concept:** two transactions that run at the same time can disturb each other. The isolation level decides what a transaction can see, and which conflicts end in an error. After that error, the application runs the whole transaction again.

**The viewer already knows:** begin, commit, rollback, and no payment or email inside a transaction (lesson 1); the four letters of ACID, a CHECK rule, a snapshot in one sentence, and that unfinished work stays hidden (lesson 2). Each one that is needed is restated in one sentence.

**Promise kept:** lesson 1 (line d7) says that lesson 3 shows how several reads in one transaction can agree. That is e4, with a report as the example.

**One example all the way through:** event 7 has `tickets_left = 1`. Ana and Ben buy at the same time, in two sessions. For write skew: Ben already has one ticket, and buys event 8 on his phone and event 9 on his laptop.

## Terms defined
Each term is explained on the line where it first appears: MVCC b4, snapshot c1, isolation level d1, read committed d2, repeatable read d4, dirty read f2, non-repeatable read f4, phantom read f6, race condition g6, lost update g7, serialization failure h5, write skew i7, serializable j1, standard k1, snapshot isolation k4, lock l6.

## Story (second version, 28 Dec 2026)
The learner found the first version confusing: the snapshot question was asked at 2:15 and answered at 5:44, the commands were never shown, and the names came before the ideas. New order: what the reader sees, two versions, snapshot, how to choose, how to set it, when you need it, and only then the names.

### What should the reader see? (a)
- a1: Two transactions can run at the same time. One is changing data, while the other one is reading it.
- a2: So what should the reader see? That's the question of this lesson.
- a3: Take the ticket shop. One row in the database says: one ticket left.
- a4: Ana is buying it. Her transaction has changed the one to zero. But it hasn't committed yet.
- a5: At this moment, Ben opens the page. His transaction reads the same row.
- a6: In Postgress, Ben gets one. He doesn't see Ana's change, because it isn't committed.
- a7: That's good for Ben. Ana's transaction can still roll back. Then the ticket was never sold.

### Two versions of a row: MVCC (b)
- b1: But Ana already wrote zero. How can Ben still get one?
- b2: The database doesn't erase the old value. It keeps two versions of the row: the old one, and Ana's new one.
- b3: Until Ana commits, the others get the old version.
- b4: This technique has a long name: multiversion concurrency control. Or M-V-C-C.
- b5: In Postgress, it's always on. You don't set anything.
- b6: It also means that nobody waits here. Ben can read while Ana writes.

### Snapshot: per query, or per transaction (c)
- c1: Next word: snapshot. A snapshot is the committed data, as it was at one moment.
- c2: When Ben's query runs, it reads from a snapshot. Anything that is committed later is not in it.
- c3: Now, one transaction can have several queries. So when is the snapshot taken? There are two ways.
- c4: The first way: a new snapshot for each query.
- c5: Ben reads, and gets one. Then Ana commits. Ben reads again, in the same transaction. Now he gets zero.
- c6: So each query sees the newest committed data. But two queries can give two different answers.
- c7: The second way: one snapshot for the whole transaction. It's taken at the first query.
- c8: Ben reads, and gets one. Then Ana commits. Ben reads again. He still gets one.
- c9: So all his queries agree with each other. But the data can be a little old.

### How to set the level (d)
- d1: How do you choose between the two? With a setting of the transaction. It's called the isolation level.
- d2: The first way, a snapshot for each query, is the level reed committed.
- d3: It's the default in Postgress. So when you write a normal begin, you already have it.
- d4: The second way, one snapshot for the whole transaction, is the level repeatable read.
- d5: This one, you have to ask for. You write it when you open the transaction: begin, isolation level, repeatable read.
- d6: So you set it once, for the whole transaction. Not on each query.

### When several queries must match (e)
- e1: When do you need the second way? When several queries must match.
- e2: Say a report has two queries. The first one reads the tickets left: one. Then Ana buys that ticket, and commits.
- e3: The second query reads the orders, and finds Ana's order. So the report says: one ticket left, and it's already sold. That's wrong.
- e4: Now run the same report at repeatable read. Both queries use the same snapshot. One ticket left, and no orders. The numbers match.

### Three read problems (f)
- f1: In an interview, you may need the names of these read problems. There are three.
- f2: The first one is the dirty read. You read data that isn't committed yet.
- f3: That would be Ben reading Ana's zero before she commits. In Postgress, it never happens, at any level.
- f4: The second one is the non-repeatable read. You read the same row twice, and its value has changed.
- f5: That's what you saw before. Ben gets one, and then zero. At reed committed, this can happen.
- f6: The third one is the phantom read. You run the same search twice, and you get a different list of rows.
- f7: Ben looks for the orders of event seven. There are none. Ana's order is committed. He searches again, and now there is one. At reed committed, this can happen too.
- f8: Repeatable read prevents both, because there is one snapshot for the whole transaction.
- f9: So, in Postgress: reed committed prevents the dirty read. Repeatable read prevents all three.

### Lost update (g)
- g1: Until now, Ben was only reading. It gets more dangerous when a transaction reads, and then writes.
- g2: Many shops sell a ticket in three steps. Read how many are left. Subtract one in the code. Write the result.
- g3: Now Ana and Ben buy at the same time. Both get one. Both calculate zero.
- g4: Ana writes zero, saves her order, and commits. Then Ben writes zero, saves his order, and commits.
- g5: Two orders, for one ticket.
- g6: The result depended on the timing. That's called a race condition.
- g7: This one also has a more exact name: a lost update. Ben's write came from an old read, and it replaced Ana's write.
- g8: A rule in the table that says never below zero doesn't help. Both of them wrote zero, and zero is allowed.
- g9: At reed committed, the default, this can happen. When Ben writes, nobody checks that his read is now old.

### The error, the retry, the single update (h)
- h1: At repeatable read, Postgress does check. Let's repeat the same race.
- h2: Both get one. Ana writes zero, and commits.
- h3: Then Ben tries to write the same row. The database sees that the row has changed since his snapshot. So it stops him, with an error.
- h4: His transaction is rolled back. One ticket, one order.
- h5: This error is called a serialization failure. Its code is four, zero, zero, zero, one.
- h6: The database doesn't try again for you. Your code has to catch this error, and run the transaction again.
- h7: The whole transaction, from the first read. Not only the last write, because that zero came from an old read.
- h8: On the second try, Ben reads zero. The shop tells him: sold out.
- h9: Two rules for the retry. Set a limit, so it doesn't run forever. And keep payments and emails outside the transaction.
- h10: For one row, there is a simpler way. Do the check and the change in one update. Subtract one, but only if there is still a ticket.
- h11: Ana's update changes one row. Ben's update changes zero rows, so he knows that it's sold out. This works at the default level.

### Write skew (i)
- i1: There is one problem that repeatable read doesn't stop.
- i2: The shop has a rule: each buyer can have two tickets, not more. Ben has one.
- i3: He buys another one on his phone. At the same moment, he buys one on his laptop, for a different event.
- i4: The phone counts his tickets. One. So one more is allowed. The laptop counts too. Also one. Also allowed.
- i5: Both save an order, and both commit. Now Ben has three tickets.
- i6: Why was there no error? Because they didn't change the same row. Each one added a new order.
- i7: This is called write skew. Two transactions read the same data, and decide. Then they write different rows, and together they break the rule.

### Serializable (j)
- j1: To stop that, there is a stricter level: serializable.
- j2: It promises this: the result is the same as if the transactions had run one after the other.
- j3: You set it in the same way: begin, isolation level, serializable.
- j4: Now the phone and the laptop try again. One of them commits. The other one gets the error that you already know.
- j5: Its code runs again, and counts two tickets. So it stops. The rule is safe.
- j6: But every transaction that touches this rule must use serializable. If the laptop stays at reed committed, Ben can have three tickets again.

### The four levels, other databases (k)
- k1: So you know three levels. The S-Q-L standard, a common description that databases follow, has one more. It's the weakest one: reed uncommitted.
- k2: There, a dirty read is allowed. But in Postgress, it works like reed committed.
- k2b: So which level prevents what? In Postgress, reed committed prevents the dirty read. Repeatable read also prevents the other two, and the lost update. Serializable prevents all of that, and write skew too.
- k3: Other databases can be different. In My S-Q-L, for example, the default is repeatable read. So check the manual of your database.
- k4: You may also hear the name snapshot isolation. That's how Postgress builds its repeatable read.

### Which level to choose (l)
- l1: So, which level do you choose?
- l2: Start with reed committed. It's the default, and it's enough for most work.
- l3: Do you only read, and must several queries match? Then choose repeatable read. If a transaction only reads, it never gets the error at this level.
- l4: Do you read several rows, decide, and then write? Then choose serializable. That's the rule of two tickets.
- l5: And why not serializable for everything? Because it has a cost. More transactions fail, and run again. And the database has to track what each one reads.
- l6: For one busy row, like the last ticket, use the single update. Or a lock, which makes the second buyer wait. Locks are the next lesson.

### In an interview (m)
- m1: In an interview, you could say it like this.
- m2: At the default level, two buyers can both read one, and both write zero. That's a lost update.
- m3: At repeatable read, the second one gets an error, and my code runs the whole transaction again.
- m4: For a rule over several rows, I use serializable. The cost is more retries.
- m5: And for one busy row, I prefer a single update, or a lock.

### One sentence (n)
- n1: In one sentence:
- n2: the isolation level decides when the snapshot is taken, and which conflicts end in an error.

### Checked on PostgreSQL 16 on 28 Dec 2026
| Case | Result |
|---|---|
| Read while another transaction has an open change | Old value, no waiting |
| Two reads in one transaction, a commit in between | Read committed: 1, then 0. Repeatable read: 1, then 1. The same for the list of orders |
| Read, subtract in the code, write | Read committed: two orders. Repeatable read: error 40001, one order |
| Single update with `tickets_left > 0` | First: 1 row. Second: 0 rows |
| At most two tickets for each buyer | Repeatable read: three tickets. Serializable: error 40001, two tickets. Serializable and read committed mixed: three tickets |

## Say it right
- The race needs the read, the subtraction and the write to be separate steps in the application. One `UPDATE ... SET tickets_left = tickets_left - 1` behaves differently: lesson 4.
- A snapshot also shows the transaction's own changes, even before its commit. The video leaves this out.
- PostgreSQL takes the repeatable read snapshot at the first statement, not at `BEGIN`.
- "Prevented" in the standard's part is a minimum.
- Lost update is "not in the standard's table". Do not say "the standard's levels never stop it": Berenson shows that forbidding non-repeatable reads, in the broad reading, also forbids it. The video claims the fix only for PostgreSQL.
- In PostgreSQL, the dirty read story cannot happen at any level. It shows what the standard allows at its weakest level.
- The two purchases of the write skew story are for different events on purpose. For the same event, both would update the same `events` row, and repeatable read would stop the second one.
- With InnoDB, say only the default level. The MySQL manual does not walk through this race, so the video gives no result for it.
- "Only serializable stops it" is about the levels. A lock can also protect the rule (lesson 4).
- The transaction that fails is not always the same one. In the video it is the one that writes second.
- Spelling in `script.json`: "Reed", "Postgress", "S-Q-L", "My S-Q-L", "Inno D-B", "M-V-C-C" are for the voice. On screen: Read, PostgreSQL, SQL, MySQL, InnoDB, MVCC.

## Not in the video
- **For the practice lesson:** a new case (places on a course), naming the problem from a short story, choosing a level, what to do with 40001.
- **Lab:** the race in two terminals.
- **Left out:** what happens when Ben's write arrives before Ana's commit (it waits; lesson 4 shows it with the lock).
- **Lesson 4:** atomic `UPDATE`, `SELECT ... FOR UPDATE`, a version column, deadlocks.
- **Left out on purpose:** read skew, dirty write, cursor stability, gap locks, predicate locks and SSI by name. Rarely asked at this level, and each one needs a new concept.

## Where each claim comes from
PG = PostgreSQL current documentation. "Tested" = run on 27 Dec 2026 on a temporary local PostgreSQL 18.3 with the shop's tables; it supports the source, it does not replace it.

| Lines | Claim | Source | Section and URL |
|---|---|---|---|
| a4, a7 | Commit or rollback ends a transaction | PG, `BEGIN` | https://www.postgresql.org/docs/current/sql-begin.html |
| g8 | A CHECK rejects only values that break its condition | PG, Constraints | 5.5.1, https://www.postgresql.org/docs/current/ddl-constraints.html |
| g6 | Race condition: another code sequence changes a shared resource in a timing window | MITRE CWE-362 | https://cwe.mitre.org/data/definitions/362.html |
| g7 | Lost update: T1 reads, T2 updates, T1 updates from its earlier read | Berenson et al. 1995 | 4.1, P4, https://arxiv.org/pdf/cs/0701157 |
| b2 to b6, c1, c2 | Snapshot, several versions, reads and writes do not block each other | PG, Introduction | 13.1, https://www.postgresql.org/docs/current/mvcc-intro.html |
| f1 to f7 | The three phenomena and their definitions; a rolled back value "never really existed" | PG 13.2; Berenson 2.2, P1 to P3 | above |
| i1 to i7 | Write skew: both decide from data that the other one writes, then write different data | PostgreSQL wiki, SSI, "Simple Write Skew"; Ports and Grittner 2012, 2.1.1; Berenson 4.2 (A5B, and the job tasks example with two inserts); tested | https://wiki.postgresql.org/wiki/SSI , https://arxiv.org/pdf/1208.4179 |
| j2 (order) | Write skew gives a result that no one-at-a-time order can give | PG 13.2; PostgreSQL wiki, SSI | above |
| k1, k2, j2 | Four levels, what each one prevents, the promise of serializable | PG 13.2, Table 13.1; Berenson Table 1 | above |
| c3 to c9, d2 to d6, e1 to e4, f8 | What PostgreSQL does at each level; snapshot per statement or per transaction; several reads that agree | PG 13.2, 13.2.1, 13.2.2; tested | above |
| k4 | Repeatable read uses a technique known as snapshot isolation | PG 13.2.2 | above |
| i1, j1 | Write skew passes at repeatable read, and serializable stops it | PostgreSQL wiki, SSI; PG 13.2.3; tested | above |
| d3 | PostgreSQL's default is read committed | PG 13.2.1; `default_transaction_isolation` | https://www.postgresql.org/docs/current/runtime-config-client.html |
| k3 | InnoDB is MySQL's default engine, and its default level is repeatable read; it uses the snapshot in its own way (Consistent Nonlocking Reads, the note) | MySQL 8.4 manual | https://dev.mysql.com/doc/refman/8.4/en/innodb-introduction.html , https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html , https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html |
| g9 | Lost update is not one of the standard's three phenomena, and is possible at read committed | Berenson 2.2 (Table 1), 4.1; tested in PostgreSQL | above |
| h1 to h4 | Repeatable read stops the second write with `could not serialize access` and a rollback | PG 13.2.2; tested | above |
| h5 | The text can vary, the code is always 40001 | PG, Serialization Failure Handling | 13.5, https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html |
| h6 to h8 | No automatic retry; retry the complete transaction; the second time it sees the committed change | PG 13.5, 13.2.2; tested | above |
| h9 | A retry can fail too; limit the retries. Payments and emails outside: lesson 1, lines i4 to i7 | PG 13.5; AWS Well-Architected REL05-BP03 (general advice on retries) | https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_limit_retries.html |
| j4, j5 | Serializable also fails on reads and writes of different rows, with 40001 | PG 13.2.3; tested | above |
| l5 | High contention can need many attempts, at both levels; serializable monitors reads and writes, with some overhead | PG 13.5, 13.2.3 | above |
| j6 | The protection needs serializable for all the reads and writes of the rule | PG, Application-level checks; tested | 13.4.1, https://www.postgresql.org/docs/current/applevel-consistency.html |
| l2 | Read committed is fast, and adequate for many applications | PG 13.2.1 | above |
| l3 | One repeatable read transaction gives a picture of one moment; read-only transactions never conflict there | PG 13.4.2, 13.2.2 | above |
| l4 | Business rules at repeatable read are not likely to work without explicit locks; serializable needs no other effort | PG 13.2.2, 13.4.1 | above |
| l6, m | Compare retries with a lock on one busy row | PG 13.2.3 weighs restarts against the blocking of explicit locks; the choice is a judgement | above |
| h10, h11 | An update waits for the first one, then checks its condition again on the new version of the row | PG 13.2.1; tested on 28 Dec 2026 | above |
| d5, j3 | The level is written in `BEGIN` | PG, `BEGIN` | https://www.postgresql.org/docs/current/sql-begin.html |
