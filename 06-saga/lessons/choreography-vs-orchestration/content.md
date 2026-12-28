# Choreography vs orchestration: content for the video

Input for `/video-lesson choreography-vs-orchestration --voice am_michael`. About 7,700 characters of narration, about 10 minutes.

**One concept:** who decides the next step of a saga. In choreography, each service reacts to events. In orchestration, one coordinator sends commands.

**The viewer already knows (lesson 1):** service with its own database, local transaction, saga, pending, authorize and capture, compensation, eventual consistency, idempotency key. The ones used here are restated in one sentence (a1-a4).

**One example all the way through:** Ana buys ticket 42. Services: orders, payments, inventory. Failure: Ben already has ticket 42, after Ana's payment was authorized.

## Story

### 1. The question (a)
The saga in one breath, then: who tells payments to start, and who tells it to cancel?

### 2. Messages (b)
| Term | Meaning | Example |
|---|---|---|
| Event | Something happened. Past tense. The sender does not say who should react | `PaymentAuthorized` |
| Command | Asks one service to do something. The sender expects a result | Reserve ticket |
| Queue | Keeps each message until the receiver has handled it | inventory is down for a minute, its messages wait |
| Topic, publish-subscribe | Each subscribed service gets its own copy | `OrderConfirmed` goes to email and to the sales report |
| Message broker | The program that runs queues and topics | RabbitMQ |

### 3. The same purchase, two ways (c, e)
| Step | Choreography | Orchestration |
|---|---|---|
| 1 | orders creates the order, publishes `OrderCreated` | orders creates the order, the orchestrator starts |
| 2 | payments hears it, authorizes, publishes `PaymentAuthorized` | command Authorize payment, reply `PaymentAuthorized` |
| 3 | inventory hears it, reserves 42, publishes `TicketReserved` | command Reserve ticket, reply `TicketReserved` |
| 4 | payments hears it, captures, publishes `PaymentCaptured` | command Capture payment, reply `PaymentCaptured` |
| 5 | orders hears it, confirms | the order is confirmed |
| Failure at 3 | inventory publishes `TicketReservationFailed` | reply `TicketReservationFailed` |
| Undo | payments hears it, cancels, publishes `AuthorizationCancelled` | command Cancel authorization, reply `AuthorizationCancelled` |
| End | orders hears it, cancels the order | the order is cancelled |

### 4. What choreography is good and bad at (d)
- A new listener (email, sales report) changes nobody.
- A new step in the middle (fraud check) changes payments and orders.
- Payments and inventory listen to each other: a cyclic dependency.
- The flow is not written in one place. Correlation ID.

### 5. What orchestration is good and bad at (f, g)
- The fraud check is one new step in the orchestrator. No cycle. One place to read.
- It can collect rules that belong in the services (example: how long a ticket can be held is inventory's rule).
- It can crash: save the state before each command, resume from the row, run several copies. The broker is a point of failure in both styles.

### 6. No reply (h)
Timeout, unknown result, repeat the command, then compensate, including Release ticket in case the reservation happened. In choreography, one service must own the timer.

### 7. Products, calls, choice, interview (i, j, k)
Workflow engines. HTTP calls or messages. When to choose each. Mixing them.

## Terms defined
saga, local transaction a2 · pending, authorize, capture a3 (short; taught in lesson 1) · compensation a4 · message b1 · event b2 · command b3 · queue b4 · topic, subscribe, publish-subscribe b5 · message broker b6 · choreography c6 · coupling d1 · cyclic dependency d4 · correlation ID d6 · orchestrator e1 · orchestration e5 · state (of the orchestrator) g2, by example · timeout h1 · workflow engine i1 · synchronous call i2

## Say it right
- "Who decides" and "how they talk" are two separate choices. An orchestrator can use a queue or HTTP calls.
- An orchestrator's participant sends a reply to the orchestrator. It does not publish an event for everyone. The same name is used on purpose.
- The orchestrator is code. It can live inside orders (as here) or be its own service.
- Because it lives inside orders here, adding the fraud check does change the orders program. The script says only that payments and inventory do not change.
- The orchestrator saves its state first, and then sends. After a crash between the two, the command is sent again after the restart, and it can arrive twice. Lesson 3 covers this.
- Thirty seconds is an example, not a recommendation.
- Release ticket must be handled after a late Reserve ticket. The video does not go into message order (lesson 3).
- Temporal and Step Functions are products. Retries in Step Functions happen only where the workflow asks for them.
- Mixing: sources disagree on where to draw the line. Azure and an AWS example use orchestration inside a business area and events between areas. An AWS guide (Integrating microservices) seems to say the opposite, but it was seen only in a search summary, not opened. The video gives only the concrete split of the shop.

## Not in the video
- **Lesson 3:** duplicates and idempotent handling, the outbox (save and publish together), message order, dead letter queue.
- **Taught in lesson 1:** what Ana sees while the order is pending, why the capture comes late, a compensation that fails.
- **Left out, secondary:** event schema versions, event streams such as Kafka, distributed tracing tools, integration tests, performance limits of the orchestrator, Step Functions standard and express workflows, how Temporal replays its history.

## Where each claim comes from
| Lines | Claim | Source |
|---|---|---|
| a2, a4 | A saga is a sequence of local transactions; compensations undo the finished ones | microservices.io, Saga; Azure, Saga, "Solution" |
| b1, b2 | A message is a packet of data; an event notifies about a change; the publisher has no expectation about how it is handled | Azure, Publisher-Subscriber, note under "Solution"; Azure, Compare messaging services, "Events vs. messages" |
| b3 | A command carries what is needed to perform an action; a result is expected | Azure, Saga, "Context and problem"; Azure, Event-driven style, "Mediator topology"; microservices.io, orchestration example (reply message) |
| b4 | A queue is a buffer that stores messages; a message is removed after the consumer has processed it; messages are picked up when the consumer recovers | RabbitMQ tutorial 3 and AMQP concepts; Amazon SQS, "Message lifecycle"; Azure, Interservice communication, "Failure isolation" |
| b5 | A topic delivers to many subscribers, one output channel each | Azure, Publisher-Subscriber, "Solution"; Amazon SQS, "Differences between SQS, MQ and SNS" |
| b6 | The broker takes messages from publishers and passes them on | RabbitMQ, AMQP concepts |
| c1-c9 | Each local transaction publishes events that trigger local transactions in other services, with no central controller; failure events trigger compensations | microservices.io, Saga; Azure, Saga, "Choreography"; AWS, Saga choreography, "High-level architecture" |
| d1, d2 | Producers do not know the consumers; new consumers are added without changing the producers | Azure, Event-driven style, "Benefits" |
| d3 | Adding steps to a choreographed flow gets confusing | Azure, Saga, "Drawbacks of choreography"; the fraud check follows from the listeners in c2-c5 |
| d4 | Risk of cyclic dependencies: participants consume each other's messages | Azure, Saga; AWS, Saga choreography, "Cyclic dependencies"; Richardson, MicroCPH slides, slide 41 |
| d5 | The flow is spread over the participating services and is hard to follow | microservices.io, Developing sagas part 3; AWS, Saga choreography, "Observability" |
| d6 | A correlation ID in every message connects related operations | Azure, Publisher-Subscriber, "Correlation"; Azure, Choreography, "Observability at scale" |
| e1-e8 | The orchestrator tells the participants what to do, with commands and replies, and runs the compensations; it can live in the order service | microservices.io, Saga; Azure, Saga, "Orchestration"; AWS, Saga orchestration |
| f1, f2 | Better when new services are added; avoids cycles; the logic is centralized and easier to understand | Azure, Saga, "Benefits of orchestration"; Richardson, MicroCPH slides, slide 49; that the fraud check changes neither payments nor inventory (f1) is reasoning from e3-e5, not a quote |
| f3 | Risk of a smart orchestrator that directs dumb services | Richardson, MicroCPH slides, slide 49 |
| g1-g3 | The orchestrator stores its state in a database; a new instance resumes from the saved checkpoint | Richardson, MicroCPH slides, slides 43-49; Developing sagas part 4; Azure, Interservice communication, last section |
| g4 | The orchestrator can be a single point of failure; another copy can continue | AWS, Saga orchestration, "Single point of failure"; Azure, Interservice communication, last section; Temporal, Workers (the same or a different worker) |
| g5 | The broker needs copies; without it no message arrives | Follows from b6; Amazon SQS keeps messages on several servers ("Durability") |
| h1, h3 | A step has a timeout, then retry, then an alternative step; the failed step itself is also compensated | AWS Step Functions, Handling errors; AWS, Saga orchestration, "The Step Functions workflow" (Update Inventory fails, Revert Inventory runs) |
| h2 | The call may have worked and only the response was lost; a retry can run it twice | Azure, Interservice communication, "Retry" |
| h4 | Timeouts and retries are harder in choreography, because each component must do them | AWS, Saga choreography, "Resilient implementation" |
| i1 | Step Functions runs steps, with timeouts, Retry and Catch; Temporal records each step and resumes after a failure | AWS Step Functions, What is and Handling errors; Temporal, What is Temporal and Workflow Execution |
| i2, i3 | Synchronous: the caller waits, and the receiver must be available | Azure, Interservice communication, "Synchronous versus asynchronous messaging" |
| j1, j2 | Few participants and a simple flow: choreography. Complex flows: orchestration, with one more point of failure | Azure, Saga, both tables; AWS, Saga choreography, "Complexity" |
| j3 | The two work together | AWS Industries blog, insurance claims part 2 (a workflow emits events to the broker) |
| k1-k3 | The choice for the shop | Follows from f, g, h and j |

### URLs
- microservices.io, Saga: https://microservices.io/patterns/data/saga.html (**primary read**)
- Developing sagas part 3: https://microservices.io/post/sagas/2019/08/15/developing-sagas-part-3.html · part 4: https://microservices.io/post/sagas/2019/12/12/developing-sagas-part-4.html
- Chris Richardson, MicroCPH slides: https://www.slideshare.net/slideshow/microcph-managing-data-consistency-in-a-microservice-architecture-using-sagas/146951030
- Azure, Saga: https://learn.microsoft.com/en-us/azure/architecture/patterns/saga
- Azure, Choreography: https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography
- Azure, Publisher-Subscriber: https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber
- Azure, Event-driven style: https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven
- Azure, Interservice communication: https://learn.microsoft.com/en-us/azure/architecture/microservices/design/interservice-communication
- Azure, Compare messaging services: https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services
- AWS, Saga choreography: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-choreography.html
- AWS, Saga orchestration: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html
- AWS Step Functions: https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html and https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html
- Amazon SQS: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html
- AWS Industries blog, insurance claims part 2: https://aws.amazon.com/blogs/industries/building-a-modern-event-driven-application-for-insurance-claims-processing-part-2/
- RabbitMQ: https://www.rabbitmq.com/tutorials/tutorial-three-python and https://www.rabbitmq.com/tutorials/amqp-concepts
- Temporal: https://docs.temporal.io/temporal, https://docs.temporal.io/workflow-execution, https://docs.temporal.io/workers
