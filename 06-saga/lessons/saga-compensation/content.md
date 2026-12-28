# Saga and compensation: content for the video

Input for `/video-lesson saga-compensation --voice am_michael`. About 7,300 characters, about 9 and a half minutes.

**One concept:** one purchase changes three databases, so no single local transaction can undo it. A saga commits each step on its own, compensates before the point of no return, and retries after it.

**The viewer already knows:** transaction, commit, rollback, idempotency key (02, lesson 1), isolation and eventual consistency (02, lesson 2), locks, the hold with an expiry, authorize and capture (02, lesson 4). Each one is restated in one sentence where it is used.

**One example all the way through:** the ticket shop with three services, orders, payments and inventory, each with its own database. Ana buys ticket 42. Ben already has it.

## Story

### 1. One purchase, three databases (a)
| Service | Knows |
|---|---|
| orders | the purchases and their status |
| payments | the payment, and it talks to the card provider |
| inventory | which tickets are free |

### 2. What breaks (b)
Orders commits, payments authorizes and commits, inventory refuses. Ana's money is reserved for a ticket she can't get. Rollback has nothing to undo: two databases have already committed.

### 3. Two-phase commit, and why it is often avoided (c)
Round one, prepare: each database promises that it can commit. Round two: commit, or roll back. Costs: locks stay from the promise until the final answer, a coordinator crash in between blocks everyone, and every participant must support it.

### 4. The saga (d)
| Step | Service | Action | Compensation | Kind |
|---|---|---|---|---|
| 1 | orders | create the order, `pending` | mark it `cancelled` | compensable |
| 2 | payments | authorize the card | cancel the authorization | compensable |
| 3 | inventory | reserve ticket 42 | release the ticket | compensable |
| 4 | payments | capture the money | none: point of no return | pivot |
| 5 | orders | mark it `confirmed` | none: repeat until it works | retryable |

### 5. The failure again, with compensation (e)
Step 3 is refused. Cancel the authorization, then mark the order as cancelled. Not a refund, and not a rollback. Adding one instead of restoring the old value: 10, Ana 9, Ben 8. Writing 10 loses Ben's purchase, adding one gives 9.

### 6. Go forward or go back (f)
| Answer | What to do |
|---|---|
| Temporary failure (inventory is restarting) | try again: forward recovery |
| Final no (Ben has the ticket) | compensate: backward recovery |
| No answer | unknown: same request, same idempotency key, then decide |

### 7. Why the capture comes late (g)
Compensable, pivot, retryable. Steps that can be refused go before the pivot. Refund against cancel. The email. The authorization expires.

### 8. The compensation fails (h)
Save the finished steps, retry, make it idempotent, alert a person.

### 9. No isolation (i)
Ben leaves because of ticket 43, and later it is free again. Semantic lock (`pending`), read again before the pivot, eventual consistency, an honest page.

### 10. When not to use it (j)
Orders and inventory in one database: one transaction. The card provider stays outside.

### 11. Interview answer (k), then one sentence (l)

## Terms defined
| Term | Line |
|---|---|
| service | a2 |
| card provider | a2 |
| a service with its own database | a3 |
| commit, rollback, local transaction | b1 |
| authorize, capture | b2 |
| two-phase commit, coordinator | c1 |
| prepare | c2 |
| saga, compensation | d1 |
| pending | d2 |
| hold (restated: the ten-minute hold) | d3 |
| refund | e3 |
| forward recovery | f1 |
| backward recovery | f2 |
| idempotency key | f3 |
| compensable | g2 |
| pivot | g3 |
| retryable | g4 |
| idempotent | h2 |
| isolation (what is missing without it) | i1 |
| semantic lock | i4 |
| eventual consistency | i6 |

## Say it right
- The compensations usually run in reverse order, but it is not a rule. Azure says that some can run in another order, or in parallel.
- "Rollback" is what a database does before a commit. After a commit, say "compensate".
- The pivot can be refused. Then the saga still goes back. Only a pivot that succeeds is a point of no return.
- A capture can be refunded. We choose it as the pivot because a refund costs more and can fail. This is a design choice, not a property of every saga.
- The payments service has two parts in each step: the call to the card provider, and the write in its own database. The local transaction covers only the write. Lesson 3 is about that gap.
- "Reserve" in step 3 is the "confirm" of `../02-transactions-locking`, lesson 4. After it, only the saga releases the ticket, not a clock.
- Reading again before the capture makes the risk smaller. A small gap stays between the check and the capture. If the event is called off inside that gap, the shop refunds.
- Cancelling twice: Stripe returns an error if the payment is already cancelled. So payments must treat "already cancelled" as done.
- The seven days are Stripe's usual value for an online card payment. The exact time depends on the card network and on the type of payment.
- Two-phase commit is not wrong. It gives atomicity over several databases that support it and are always reachable.
- Eventual consistency here is between services. In 02, lesson 2, it was between copies of the same data.

## Not in the video
- **Belongs to lesson 2:** choreography and orchestration, events, commands, message brokers, timeouts, who stores the progress of the saga.
- **Belongs to lesson 3:** storing the idempotency key, a message that arrives twice, commit and publish together (outbox).
- **Left out as secondary:** the other countermeasures (commutative updates, pessimistic view, version file, by value), nested sagas and save-points of the 1987 paper, three-phase commit, XA, Paxos Commit, undoing steps in parallel, message brokers without two-phase commit (a broker is defined in lesson 2).
- **For the practice lesson:** new cases, for example a hotel booking or a food delivery, with a step to classify.
- **Lab:** in January, with a queue.

## Where each claim comes from
All pages opened on 27 Dec 2026. "Reasoning" = it follows from the sourced facts named, and no source states it.

| Lines | Claim | Source |
|---|---|---|
| a3 | A service's data is private, and others use its API | Richardson, Database per service, https://microservices.io/patterns/data/database-per-service.html |
| b1, b5 | A local transaction can't cover databases of different services | Richardson, Saga, "Context", https://microservices.io/patterns/data/saga.html |
| b2 | Authorize reserves the funds, capture takes them later | Stripe, Place a hold on a payment method, https://docs.stripe.com/payments/place-a-hold-on-a-payment-method |
| b3, b4 | The failure | Reasoning: committed changes can't be rolled back (Azure, Saga, "Problems and considerations") |
| c1, c2 | A coordinator, prepare, then commit or abort | Gray and Lamport, Consensus on Transaction Commit, §3, https://lamport.azurewebsites.net/video/consensus-on-transaction-commit.pdf ; PostgreSQL, PREPARE TRANSACTION, https://www.postgresql.org/docs/current/sql-prepare-transaction.html |
| c3 | A prepared transaction keeps its locks | PostgreSQL, PREPARE TRANSACTION, "Caution" |
| c4 | If the coordinator fails after everyone has prepared, nobody knows the result until it is repaired | Gray and Lamport, §3.3 |
| c5 | Most NoSQL databases do not support it | Microsoft, .NET microservices, Distributed data management, https://learn.microsoft.com/en-us/dotnet/architecture/microservices/architect-microservice-container-applications/distributed-data-management |
| c5 | Usually a bad idea between services | Richardson, Developing sagas, part 1, https://microservices.io/post/microservices/2019/07/09/developing-sagas-part-1.html |
| c5 | The calls of a card provider | Stripe, as in b2. That there is no prepare command is reasoning from those calls |
| d1 | Saga, compensation | Garcia-Molina and Salem 1987, "Sagas", §1, https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf ; Richardson, Saga |
| d2, d4 | The order starts as pending and is then approved or rejected | Richardson, Developing sagas, part 1 |
| d3-d5 | The order of our five steps | Our design, the same as in 02, lesson 4. No locks between steps: Garcia-Molina and Salem, §1 |
| e2 | Undo in reverse order | Garcia-Molina and Salem, §1. "Usually": Azure, Compensating Transaction, "Solution", https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction |
| e2, e3 | Cancel an authorization, refund a captured payment | Stripe, as in b2, and Refund and cancel payments, https://docs.stripe.com/refunds |
| e4 | A compensation is written by the developer, and does not return to the first state | Richardson, Saga, "Resulting context"; Azure, Compensating Transaction |
| e5 | A compensation can't store the old number of seats, it changes the current one | Garcia-Molina and Salem, §1 (the airline example). Our numbers |
| f1, f2 | Forward and backward recovery | Garcia-Molina and Salem, §4 and §6. Retry a temporary failure first, compensate for a final one: Azure, Compensating Transaction |
| f3 | Repeat a request safely after a connection error, with the same key | Stripe, Idempotent requests, https://docs.stripe.com/api/idempotent_requests |
| g1-g4 | Compensable, pivot, retryable | Azure, Saga, "Key concepts", https://learn.microsoft.com/en-us/azure/architecture/patterns/saga |
| g5 | Irreversible steps come after the important checks | Azure, Compensating Transaction, "Problems and considerations" |
| g6 | A refund can cost a fee and can fail, a cancel before completion is free | Stripe, Refund and cancel payments |
| g7 | Compensate for a letter with a second letter that explains | Garcia-Molina and Salem, §9. The email is our example |
| g8 | Usually seven days, and after that the money is released and the payment is cancelled | Stripe, Place a hold on a payment method |
| h1-h3 | A compensation can fail: record progress, idempotent steps, alert a person | Azure, Compensating Transaction, "Solution" |
| i1 | No isolation | Richardson, Saga, "Resulting context"; Garcia-Molina and Salem, §1 |
| i2 | Reading a change that is undone later | Azure, Saga, "dirty reads". The story is ours |
| i3, i4 | A cancel during the saga, and the pending status as a semantic lock | Richardson, Developing sagas, part 1 |
| i5 | Read the values again | Azure, Saga, "Reread values". The event that is called off is ours |
| i6 | The state can be inconsistent between steps, and becomes consistent at the end | Azure, Compensating Transaction, "Context and problem" |
| i7 | Answer first, and let the client ask for the result | Richardson, Saga, "Resulting context" |
| j1, j2 | When not to use a saga | Azure, Compensating Transaction, "When to use this pattern" (use atomic transactions if temporary inconsistency is not acceptable). The rest is reasoning from b1 and i1 |
| k1-k3, l2 | Summary | The rows above |
