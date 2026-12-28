# Saga: resources

Every source here was opened on 2026-12-27. "Checked" means the passages for that lesson were read. Each lesson's `content.md` maps every claim to its source.

## Knowledge

### Lesson 1: saga and compensation (checked)
- [Azure: Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)
  **Primary read for this lesson.** Use for: what a compensation must do, retry or compensate, what happens when it fails.
- [Garcia-Molina and Salem 1987: Sagas](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf)
  Use for: the original definition, undo in reverse order, forward and backward recovery.
- Chris Richardson: [Saga](https://microservices.io/patterns/data/saga.html), [Database per service](https://microservices.io/patterns/data/database-per-service.html), [Developing sagas, part 1](https://microservices.io/post/microservices/2019/07/09/developing-sagas-part-1.html)
  Use for: local transactions, the pending status, no isolation.
- [Azure: Saga pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
  Use for: compensable, pivot and retryable steps.
- [Gray and Lamport: Consensus on Transaction Commit](https://lamport.azurewebsites.net/video/consensus-on-transaction-commit.pdf) and [PostgreSQL: PREPARE TRANSACTION](https://www.postgresql.org/docs/current/sql-prepare-transaction.html)
  Use for: two-phase commit, and why it blocks when the coordinator fails.
- [Microsoft: Distributed data management](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/architect-microservice-container-applications/distributed-data-management)
  Use for: many NoSQL databases do not support two-phase commit.
- Stripe: [Place a hold](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method), [Refund and cancel payments](https://docs.stripe.com/refunds), [Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
  Use for: authorize, capture, cancel, refund. Vendor source.

### Lesson 2: choreography vs orchestration (checked)
- [Chris Richardson: Saga](https://microservices.io/patterns/data/saga.html)
  **Primary read for this lesson.** Use for: one order in both styles. More detail in Developing sagas, [part 3](https://microservices.io/post/sagas/2019/08/15/developing-sagas-part-3.html) and [part 4](https://microservices.io/post/sagas/2019/12/12/developing-sagas-part-4.html).
- Azure: [Saga](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga), [Choreography](https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography), [Publisher-Subscriber](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber), [Interservice communication](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/interservice-communication)
  Use for: benefits and drawbacks of each style, topics, correlation ID, synchronous calls vs messages, retries.
- AWS Prescriptive Guidance: [Saga choreography](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-choreography.html), [Saga orchestration](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html)
  Use for: cyclic dependencies, timeouts, the orchestrator as a critical part.
- [RabbitMQ: AMQP concepts](https://www.rabbitmq.com/tutorials/amqp-concepts) and [Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)
  Use for: queue, topic, broker.
- [Temporal](https://docs.temporal.io/temporal) and [AWS Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html)
  Use for: workflow engines as product examples. Vendor sources.

### Lesson 3: idempotency and outbox (checked)
- [Chris Richardson: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
  **Primary read for this lesson.** With [Idempotent consumer](https://microservices.io/patterns/communication-style/idempotent-consumer.html), [Polling publisher](https://microservices.io/patterns/data/polling-publisher.html) and [Transaction log tailing](https://microservices.io/patterns/data/transaction-log-tailing.html).
- [AWS: Transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
  Use for: the dual-write problem in both orders.
- Stripe: [Idempotent requests](https://docs.stripe.com/api/idempotent_requests), [Low-level errors](https://docs.stripe.com/error-low-level)
  Use for: the same key on every try, the saved answer, how long a key lives. Vendor source.
- Amazon SQS: [Visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html), [Dead-letter queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)
  Use for: why a message comes again, messages that always fail.
- [RabbitMQ: Consumer acknowledgements](https://www.rabbitmq.com/docs/confirms) and [Kafka: Design, message delivery semantics](https://kafka.apache.org/41/design/design/)
  Use for: at-most-once, at-least-once, and what exactly-once covers.
- Debezium: [Outbox pattern](https://debezium.io/blog/2019/02/19/reliable-microservices-data-exchange-with-the-outbox-pattern/), [Outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)
  Use for: change data capture instead of polling.
- PostgreSQL: [Unique index checks](https://www.postgresql.org/docs/current/index-unique-checks.html), [Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html)
  Use for: two copies at the same moment, the log that change data capture reads.
