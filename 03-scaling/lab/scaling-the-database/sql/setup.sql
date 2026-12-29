-- The ticket shop: 3 million orders, 200,000 buyers, 1,000 events. About 1% of the orders are refunded.
DROP TABLE IF EXISTS orders, views, events;
CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id int NOT NULL, buyer_id int NOT NULL, status text NOT NULL, created_at timestamptz NOT NULL
);
INSERT INTO orders (event_id, buyer_id, status, created_at)
SELECT 1 + floor(random() * 1000), 1 + floor(random() * 200000),
       CASE WHEN random() < 0.01 THEN 'refunded' ELSE 'confirmed' END,
       now() - random() * interval '365 days'
FROM generate_series(1, 3000000);
CREATE TABLE views (event_id int NOT NULL, seen_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE events (id int PRIMARY KEY, tickets_left int NOT NULL);
INSERT INTO events SELECT g, 1000000 FROM generate_series(1, 1000) g;
VACUUM ANALYZE;
