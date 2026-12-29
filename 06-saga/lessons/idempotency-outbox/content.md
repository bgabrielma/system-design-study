# Idempotency and outbox: content for the video

Input for `/video-lesson idempotency-outbox --voice am_michael`. About 8,300 characters, about 10.5 minutes.

**One concept:** a message between services can arrive twice, or never be sent. An idempotent consumer makes the repeat harmless. The transactional outbox makes sure that the message is sent. Each one alone leaves a hole, so the purchase needs both.

**The viewer already knows:** saga, local transaction, compensation, authorize and capture (lesson 1 of this course); event, command, queue, broker, timeout (lesson 2); idempotency key from HTTP (01) and the purchase ID with a unique rule (02/1); no external call inside a transaction (02/1); write-ahead log (02/2); random part in the retry wait (02/4). Each one used here is restated in a few words.

**One example all the way through:** Ana buys ticket 42. The order is number 501, for 80 euros. (42 is the ticket, 501 is the order.) Services: orders, payments, inventory. The orchestrator runs inside orders, as in lesson 2. Main message: the command `Authorize payment`. An event such as `OrderCreated` in choreography has the same two problems and the same fixes.

## Story

### 1. The scenario (a)
Orders creates order 501 as pending, and its orchestrator sends `Authorize payment`. The broker keeps it in a queue. Payments authorizes 80 euros. Two failures: the message arrives twice, or it is never sent.

### 2. Why it arrives twice (b)
| Step | Payments | Broker |
|---|---|---|
| 1 | authorizes 80 euros | the message is delivered |
| 2 | crashes before the acknowledgement | hears nothing, cannot know |
| 3 | restarts, authorizes 80 euros again | delivers the message again |

160 euros reserved for one ticket. At-least-once, at-most-once, and what "exactly once" really means.

### 3. The idempotency key (c)
Setting order 501 to confirmed is idempotent. Authorizing 80 euros is not. Key: `authorize:501`, the same on every try. The capture has another key: `capture:501`.

### 4. Where the key is stored: inventory (d)
The promise of lesson 2: the reply is late, so the orchestrator sends `Reserve ticket` again. Without a key, the copy finds ticket 42 taken, inventory replies `TicketReservationFailed`, and a good purchase is cancelled. The fix, all in the inventory database:
```sql
BEGIN;
INSERT INTO processed_messages (key) VALUES ('reserve:501');  -- UNIQUE: a copy fails here
UPDATE tickets SET order_id = 501 WHERE id = 42;               -- the change (the check that it is free is left out)
INSERT INTO outbox (key, type) VALUES ('reserve:501', 'TicketReserved');  -- the saved reply (the outbox comes in beat 7)
COMMIT;
-- then acknowledge
```
The copy reserves nothing, and gets the saved reply, as in the HTTP lesson.

Key alone, then crash: the work is lost. Work alone, then crash: the work runs twice. Two copies at once: the second insert waits for the first transaction.

### 5. The card provider is outside (e)
| Step | Where | What |
|---|---|---|
| 1 | short transaction in payments | save the key, status `started` |
| 2 | no transaction open | call the provider, with the same key |
| 3 | short transaction in payments | status `authorized`, plus the reply in the outbox |

Crash between 2 and 3: the copy finds `started`. "Seen" is not "done". So payments calls again with the same key, and the provider returns the saved answer. Keys at the provider expire.

### 6. The dual-write problem (f)
| Order | Crash or failure in between | Result |
|---|---|---|
| commit, then publish | orders crashes | order 501 pending, and nobody knows |
| publish, then commit | the commit fails | money reserved for an order that does not exist |

### 7. The transactional outbox (g)
```sql
BEGIN;
INSERT INTO orders (id, buyer, status) VALUES (501, 'Ana', 'pending');
INSERT INTO outbox (message_id, type, order_id) VALUES ('m-9001', 'AuthorizePayment', 501);
COMMIT;
```
The relay publishes the row, and marks it as sent when the broker confirms.

### 8. How the relay reads the table (h)
| | Polling | Change data capture |
|---|---|---|
| How | asks the table for unsent rows | reads the write-ahead log |
| For | simple, any SQL database | faster, little extra load |
| Cost | extra queries, a small delay | depends on the database, one more system to run |

### 9. Why both halves (i)
The relay publishes, then crashes before it marks the row. It publishes again. The outbox repeats, so the consumer must be idempotent.

### 10. Order of messages (j)
`Authorize payment` waits for a retry, `Cancel authorization` overtakes it. Same group for one order, and payments remembers that 501 is cancelled.

### 11. Retry, dead letter queue, cleanup (k)
1, 2, 4 seconds plus a random part. A message that always fails moves to the dead letter queue after, for example, five tries. Delete sent outbox rows; keep a key for as long as its message can come back.

### 12. Both halves together (l), interview answer (m), one sentence (n)

## Terms defined
| Term | Line |
|---|---|
| saga (restated) | a3 |
| orchestrator, command (restated) | a4 |
| broker, queue (restated) | a5 |
| authorize (restated) | a6 |
| acknowledgement | b1 |
| at-least-once delivery | b6 |
| at-most-once delivery | b7 |
| exactly once | b9 |
| idempotent | c1 |
| idempotency key | c3 |
| capture (restated) | c6 |
| processed messages / inbox, unique constraint | d4 |
| publish | f2 |
| dual-write problem | f5 |
| transactional outbox, outbox table | g1, g2 |
| relay | g4 |
| polling | h1 |
| write-ahead log (restated), change data capture | h3 |
| consumer | i3 |
| backoff | k1 |
| dead letter queue | k3 |

## Say it right
- The name is at-least-once **delivery**. "Exactly once" is about the effect. Some products offer it inside their own system; do not say that it is impossible everywhere.
- The key is for one operation (`authorize:501`), not for one delivery. When the orchestrator sends the command again, it is a new message with the same key.
- A rollback in payments does not undo anything at the card provider.
- "Stripe returns the saved answer" is Stripe's behaviour, not a rule for all providers. This is Stripe API v1; in v2 the replay rules and the time window differ.
- An authorization reserves money. Nothing is charged until the capture. So the duplicate is "160 euros reserved", not "charged twice".
- 30 seconds is the default visibility timeout of Amazon SQS. RabbitMQ, for example, delivers again when the connection is lost.
- After a unique violation, PostgreSQL aborts the transaction (02/1), so payments rolls back before it reads the status. `INSERT ... ON CONFLICT DO NOTHING` avoids the error: check the number of inserted rows.
- Polling every second and five tries are examples, not standards.

## Not in the video
- **Two copies of the same call at the provider at once:** Stripe answers 409, wait and retry with the same key. Too detailed for this level; d8 already shows two copies at once.
- **The same key with other parameters:** Stripe returns an error.
- **The browser that sends the purchase twice:** taught in the HTTP lesson and in 02/1.
- **Several relays at once (`SKIP LOCKED`):** the statement is in 02/4.
- **Brokers that remove duplicates** (Amazon SQS FIFO, within 5 minutes): it does not cover the card provider.
- **What the saga does while a message is in the dead letter queue:** timeout and compensation, lesson 2.
- **Event sourcing, Kafka transactions, table layout of Debezium:** other topics.

## Where each claim comes from
| Claim | Lines | Source |
|---|---|---|
| Authorize holds the amount, capture takes it later | a6, c6 | Stripe, "Place a hold on a payment method", https://docs.stripe.com/payments/place-a-hold-on-a-payment-method |
| Without an acknowledgement, the message is delivered again (crash, lost connection) | b1-b4 | RabbitMQ, "Consumer Acknowledgements and Publisher Confirms", https://www.rabbitmq.com/docs/confirms; Amazon SQS, "Visibility timeout", section "Handling failures", https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| 30 seconds by default, then the message is visible again | b5 | Amazon SQS, "Visibility timeout", section "Setting and adjusting" |
| At-least-once: never lost, may be redelivered. At-most-once: may be lost, never redelivered | b6, b7 | Apache Kafka, "Design", section "Message Delivery Semantics", https://kafka.apache.org/41/design/design/ |
| Acknowledge first = at-most-once; work first = at-least-once | b7 | Same section (saving the position before or after the processing) |
| Exactly once for another system needs that system to cooperate | b9 | Same section |
| Idempotent: processing many times has the same outcome as once | c1 | microservices.io, "Idempotent Consumer", https://microservices.io/patterns/communication-style/idempotent-consumer.html |
| The client creates the key; the same key on every retry; it can come from an existing object | c3, c4 | Stripe, "Idempotent requests", https://docs.stripe.com/api/idempotent_requests; "Advanced error handling", https://docs.stripe.com/error-low-level |
| Processed-messages table; the insert fails for a copy; roll back and ignore it; same transaction | d4-d7 | microservices.io, "Idempotent Consumer"; Debezium blog, "Reliable Microservices Data Exchange With the Outbox Pattern", https://debezium.io/blog/2019/02/19/reliable-microservices-data-exchange-with-the-outbox-pattern/ |
| The second insert waits; a commit refuses it, a rollback lets it in | d8 | PostgreSQL, "Index Uniqueness Checks", https://www.postgresql.org/docs/current/index-unique-checks.html |
| A failed or timed-out call may still have had its effect | e1, e4, e5 | Stripe, "Advanced error handling", network errors; Amazon Builders' Library, "Timeouts, retries, and backoff with jitter", https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter |
| The same key returns the saved answer | e6 | Stripe, "Idempotent requests" |
| Keys can be removed after 24 hours, then the request is new; look up the object first | e9 | Stripe, both pages |
| Two writes to two systems; both failure orders | f1-f5 | AWS Prescriptive Guidance, "Transactional outbox pattern", https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html |
| Outbox table in the same transaction; a relay publishes; no message after a rollback | g1-g5 | microservices.io, "Transactional outbox", https://microservices.io/patterns/data/transactional-outbox.html; AWS Prescriptive Guidance |
| Polling works with any SQL database | h1 | microservices.io, "Polling publisher", https://microservices.io/patterns/data/polling-publisher.html |
| Log tailing with the Postgres WAL; it needs a solution for each database | h3, h4 | microservices.io, "Transaction log tailing", https://microservices.io/patterns/data/transaction-log-tailing.html |
| Low overhead, near real time | h4 | Debezium blog |
| The write-ahead log records changes before the data files | h3 | PostgreSQL, "Write-Ahead Logging", https://www.postgresql.org/docs/current/wal-intro.html |
| The relay may publish more than once, so the consumer must be idempotent | i1-i3 | microservices.io, "Transactional outbox" |
| Order is kept inside a group | j3 | Amazon SQS, "Using the message group ID", https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/using-messagegroupid-property.html; Debezium, "Outbox Event Router" (`aggregateid`), https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html |
| Growing waits, plus a random part | k1 | Amazon Builders' Library |
| A message that keeps failing moves to a dead letter queue, for analysis, and can be sent back | k3 | Amazon SQS, "Dead-letter queues", https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html |

**Reasoned from the sources, not quoted from one:** the false `TicketReservationFailed` (d3); sending the saved reply again (d6), as in the HTTP lesson and in Stripe's keys; the three steps with `started` and `authorized` (e2-e5), which follow from the no-external-call rule of 02/1 and the unknown result; the late authorize after a cancel (j1, j2) and remembering the cancellation (j3); keeping a key as long as its message can return (k5), from Stripe's rule for removed keys; "start with polling" (h4), a judgement.
