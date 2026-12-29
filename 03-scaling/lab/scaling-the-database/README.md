# Lab: scaling the database

Do it after the lessons "Scaling the database" and "Caching". Each part stands alone, so you can do them on different days. All together: about 2 to 3 hours.
You type everything. Before each step, write down what you expect. Then run it and compare. Ask Claude when a result surprises you: that is the useful part.

| Part | What you see |
|---|---|
| 1-4 Indexes | One slow query, a plan, and the same query after an index |
| 5-6 Many writes | Batches, and one hot row |
| 7 Replicas | Lag, synchronous copies, failover, split brain |
| 8 Shards | A hot shard, queries without the key, adding a shard |
| 9 Cache | Fewer queries in the database, and the stampede |

## Start
```bash
cd ~/personal-workspace/personal-study/03-scaling/lab/scaling-the-database
docker compose up -d --wait                                                  # one primary and one replica
docker compose exec primary psql -U postgres shop -f /sql/setup.sql          # 3 million orders, less than a minute
docker compose exec primary psql -U postgres shop                            # your SQL window
```
**Load test:** `pgbench` runs an SQL file again and again, with many clients. Save your files in `sql/`; the containers see them as `/sql/...`.
```bash
docker compose exec primary pgbench -U postgres -n -f /sql/NAME.sql -c 10 -T 10 shop
```
`-c 10` = 10 clients, `-T 10` = 10 seconds. Read `tps` (runs per second) and `latency average`.
For a random number, put `\set b random(1, 200000)` in the first line of the file, and write `:b` in the query.

## 1. Find the slow query
1. Put `EXPLAIN ANALYZE` in front of the query for all the orders of buyer 42. Which kind of scan is it? How long does it take?
2. Write `sql/buyer.sql` with the same query for a random buyer, and run the load test. Write down the tps.

## 2. Fix it with an index
1. Create the index, and run `EXPLAIN ANALYZE` again. What changed in the plan?
2. Run the same load test. How many times faster is it?

## 3. An index on two columns
The shop shows the 10 newest orders of event 7.
1. Which index fits, and in which order do its columns go? Create it, and check the plan. Is there still a sort?
2. Now ask for all the orders of the last hour, for every event. Look at the plan and the time. Why does the same index help less here?

## 4. An index that is not used
Create an index on `status`. Compare the plans for `'refunded'` and `'confirmed'`. Same index, same column: why are they different?

## 5. Many writes
The shop saves every page view in the table `views`.
1. `sql/one.sql`: one `INSERT` with one row. Note the rows per second.
2. `sql/batch.sql`: one `INSERT` with 1,000 rows (hint: `generate_series`). Rows per second = tps × 1,000. What makes the difference?
3. Which of these can wait for a batch or a queue: a page view, a confirmation email, a hold on a ticket? Why?
4. `SELECT pg_size_pretty(pg_table_size('orders')), pg_size_pretty(pg_indexes_size('orders'));` What do your indexes cost each new order?

## 6. One hot row
1. `sql/hot.sql`: lower `tickets_left` of event 7 by one. `sql/spread.sql`: the same for a random event (1 to 1,000).
2. Run both with `-c 1` and with `-c 20`. Which one gets faster with more clients? Why don't more API servers help the other one?

## 7. Replicas
Open a second SQL window, on the replica: `docker compose exec replica psql -U postgres shop`
1. Count the orders on both. Then try an `INSERT` on the replica. What happens?
2. **Lag.** On the replica, run `SELECT pg_wal_replay_pause();`: now it is behind. Insert an order for buyer 999999 on the primary, and look for it on both. What does the buyer see? How would you fix it? Then run `SELECT pg_wal_replay_resume();`.
3. **Synchronous.** On the primary: `ALTER SYSTEM SET synchronous_standby_names = '*';` and `SELECT pg_reload_conf();`. Run the test with `sql/one.sql` again. What does each commit cost now?
4. Stop the replica with `docker compose stop replica`, and insert one row on the primary. What happens, and why? Press Ctrl+C, go back with `ALTER SYSTEM RESET synchronous_standby_names;` and `SELECT pg_reload_conf();`, and start the replica again.
5. **Failover and split brain.** On the replica: `SELECT pg_promote();`. Now sell a ticket for event 7 on both servers. Which one is right? What was missing in this failover?

To get a fresh replica after this: `docker compose rm -sfv replica && docker compose up -d --wait replica`

## 8. Shards
Four databases, on four servers. The shard key is the event: `event_id % 4`. Half of today's orders are for event 7.
```bash
docker compose --profile shards up -d --wait
for i in 0 1 2 3; do docker compose exec shard$i psql -q -U postgres shop -v shard=$i -f /sql/shard.sql; done
```
1. Before you look: which shard has event 7? Count the orders on each shard. What is this problem called? Would a hash of the event ID fix it?
2. Buy a ticket for event 7 in one transaction: lower `tickets_left`, and insert the order. How many shards do you need?
3. Show all the orders of buyer 42. How many shards must you ask? What decides how long it takes?
4. Buy one ticket for event 7 and one for event 8 as one purchase. Commit the first, and make the second fail. What is left, and which pattern do you know for this?
5. A fifth shard: how many of the events 1 to 1,000 have a different result for `% 4` and `% 5`? Write one query with `generate_series`. Which technique moves far fewer?
6. Now take the buyer as the shard key. Which of the steps 1 to 4 gets better, and which gets worse?

## 9. A cache
Start Redis with `docker compose --profile cache up -d`. Write a small Node server (`npm init -y`, `npm install pg redis`) with two routes. The primary is on `localhost:5440` (user `postgres`, password `lab`, database `shop`), and Redis is on `localhost:6390`.
1. `/db/7`: count the confirmed orders of event 7 in PostgreSQL, on every request.
2. `/cached/7`: the same answer with cache-aside and a TTL of 10 seconds.
3. Compare: `ab -n 2000 -c 50 http://localhost:PORT/db/7`, and then `/cached/7`. `ab` is already on macOS.
4. Count the queries that reach the database in the second test. More than one at the start? You have found the cache stampede. How do you stop it?
5. Stop Redis with `docker compose stop redis`, and call `/cached/7`. What should your server do?

## Say it out loud
"The database can't take the traffic any more. What do you do, in which order, and what does each step cost?" Use your own numbers from this lab.

## Clean up
```bash
docker compose --profile shards --profile cache down -v
```
