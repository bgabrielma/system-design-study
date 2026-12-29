-- Fills one shard with its own orders. The shard key is the event: shard = event_id % 4. Run it with -v shard=0, 1, 2 or 3.
-- Every shard creates the same 400,000 orders (same seed) and keeps only its own. On sale day, half of them are for event 7.
SELECT setseed(0.42);
DROP TABLE IF EXISTS orders, events;
CREATE TABLE orders (id bigint, event_id int NOT NULL, buyer_id int NOT NULL, created_at timestamptz NOT NULL);
INSERT INTO orders
SELECT id, event_id, buyer_id, created_at FROM (
  SELECT g AS id, CASE WHEN random() < 0.5 THEN 7 ELSE 1 + floor(random() * 1000)::int END AS event_id,
         1 + floor(random() * 50000)::int AS buyer_id, now() - random() * interval '1 day' AS created_at
  FROM generate_series(1, 400000) g OFFSET 0) all_orders
WHERE event_id % 4 = :shard;
CREATE TABLE events (id int PRIMARY KEY, tickets_left int NOT NULL);
INSERT INTO events SELECT g, 100 FROM generate_series(1, 1000) g WHERE g % 4 = :shard;
CREATE INDEX ON orders (buyer_id);
ANALYZE;
