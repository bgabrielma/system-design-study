# Autoscaling and elasticity: content for the video

Input for `/video-lesson autoscaling-elasticity --voice am_michael`. About 7,400 characters, about 9 and a half minutes.

**One concept:** the number of servers follows the traffic, inside a minimum and a maximum. New servers come late, so add them before a known peak. The database does not grow with them, so it sets the maximum.

**The viewer already knows:** load balancer, one more machine or a bigger one (lesson 1), stateless servers and sessions in Redis (lesson 2), caching (lesson 3), health checks (04), connection pool, transaction and hot row (02). Each one that is used here is restated in one sentence.

**One example all the way through:** the ticket shop. Normal day: 100 requests per second, servers A and B. Sale of event 7 at 10:00: 5,000 per second. One server handles about 2,000 (example number, not a benchmark). Metric: requests per server. Target: 1,700. Minimum 2. Connection pool: 30 per server. PostgreSQL limit: 100 connections.

## Story

### 1. Scenario, and the two words (a)
| Servers | Capacity per second | Enough for 5,000? |
|---|---|---|
| A, B | 4,000 | no |
| A, B, C | 6,000 | yes |

After the sale, C has almost nothing to do and still costs money. Scaling = adding capacity to handle more load. Elasticity = the capacity follows the load, up and down. The autoscaler does it.

### 2. Two conditions (b)
Stateless servers, so that any server can go away. Health checks, so that only a working server gets traffic.

### 3. The loop (c)
Read the metric, compare it with the target, add or remove servers or do nothing. A and B get 2,500 each, the target is 1,700, and 5,000 / 1,700 = 2.94, rounded up to 3: add C. Each then gets about 1,667. After the sale: 100 per second needs one server, but the minimum is 2, so that one can fail. The maximum limits the bill and protects the database.

### 4. Which metric (d)
| Metric | Good for | Problem |
|---|---|---|
| CPU | your own code does the heavy work | low while the requests wait for the database |
| Requests per server | requests that cost about the same | misleads when their cost differs a lot |
| Queue length per worker | background workers | the total length alone ignores how many workers there are |
| Latency | an alert: it is what Ana feels | weak target: more servers may not bring it down |

Slow database: Ana waits 5 seconds, CPU shows 20 percent, the autoscaler does nothing. More servers would not help: find the bottleneck first.

### 5. New servers come late (e)
Metric, machine, application, health check: 3 minutes in this example. The sale starts in seconds. A and B each get 2,500 and finish 2,000: the rest wait. Then A fails its health check, B gets everything and fails too: cascading failure.
Fixes: room (target below the limit) for slow growth, scheduled scaling for a known hour. At 9:30 the minimum goes from 2 to 4.

| Servers | One fails | Enough for 5,000? |
|---|---|---|
| 3 | 4,000 | no |
| 4 | 6,000 | yes |

### 6. Keep it stable (f)
Warm-up: for a set time, the numbers of a new server stay out of the average. Flapping: traffic moves around 3,400 = 2 x 1,700, so C is added and removed again and again. Fix: add fast, remove slowly (five minutes of low traffic). Cooldown: wait after each change before the next one.

### 7. Remove with care (g)
C stops in the middle of Ana's purchase: her connection breaks and she does not know if she has the ticket. Connection draining: no new requests to C, the running ones finish, up to a time limit, then C stops.

### 8. The database is the next limit (h)
| Servers | Connections, 30 each | PostgreSQL, 100 |
|---|---|---|
| A, B | 60 | fits |
| A, B, C | 90 | fits |
| A, B, C, D | 120 | refused above the limit |

Servers x pool size must stay below the limit: this sets the maximum. To run four: smaller pools, or a pooler. 120 connections reach PgBouncer, 40 reach PostgreSQL. In transaction mode one connection is lent for one transaction. A higher limit does not add processor or disk, and too many connections make the database slower. Cache and read replicas take reads away (lesson 5). A hot row stays at 100 changes per second when each change takes 10 ms, with any number of servers.

### 9. More people than you can serve (i)
| Tool | Looks at | Example |
|---|---|---|
| Waiting room | the buyers, before the shop | they wait in a line and enter as fast as the shop can serve them |
| Rate limiting | one client | limit 10 per second, Ben's script sends 100: 10 pass, the others get 429 Too Many Requests |
| Load shedding | the server | near its limit it refuses some requests at once with 503 Service Unavailable |

### 10. Cost (j)
C and D are paid for a few hours, not the whole month. The room that is kept free is paid for too.

### 11. In an interview (k), and one sentence (l)
What to choose, why, and the cost. Then: follow the traffic up and down, add servers before you need them, and never add more than the database can take.

## Terms defined
scaling a5, elasticity a5, autoscaler a6, stateless server b1, load balancer b2, health check b2, metric c1, target c1 and c2, minimum c4, maximum c5, CPU d2, bottleneck d5, background worker d7, latency d8, cascading failure e4, room e5, scheduled scaling e6, warm-up f1, flapping f2, cooldown f3, connection draining g2, connection pool h2, pooler h5 and h6, transaction mode h6, read replica h8, hot row h9, waiting room i2, rate limiting i3, load shedding i4.

## Say it right
- 2,000 per server, 3 minutes, 30 connections per pool, 40 at the pooler: example numbers, not benchmarks.
- 100 is the typical default of `max_connections`, not a fixed limit. Three of those are reserved for superusers by default, so an application gets 97.
- Warm-up is about one new server. Cooldown is about the next change. On AWS, the cooldown applies to simple scaling policies only, and AWS recommends target tracking with a warm-up instead. The video says "some autoscalers".
- "Remove C only if the traffic stays low for five minutes" is an example. Kubernetes does something close by default: it takes the highest recommendation of the last five minutes before it scales down.
- Real autoscalers soften the edges: Kubernetes ignores a difference of up to 10 percent, and AWS removes servers more gradually than it adds them. The flapping example shows the simple case.
- Transaction mode is not PgBouncer's default (the default is session mode), and some session features of PostgreSQL do not work in it.
- A pooler lowers the number of connections. It does not give the database more power.
- Load shedding and rate limiting can be combined, and a server can also choose which requests to refuse first.

## Not in the video
- **Replication lag, failover, sharding:** lesson 5.
- **Predictive scaling** (forecast from past traffic): the sale has a known hour, so a schedule is enough.
- **Step and simple scaling policies, lifecycle hooks, health check grace period:** AWS settings, not concepts.
- **The autoscaler also replaces a failed server:** true on AWS, but not part of following the traffic.
- **Scaling to zero, spot instances, node autoscaling in Kubernetes:** an interviewer in system design rarely needs them.
- **Vertical autoscaling:** lesson 1 covers the bigger machine.
- **Metrics that arrive late by default** (AWS basic monitoring: every five minutes): product detail.
- **One pool per process, when a server runs several processes:** multiplies the connections again. Good follow-up, not needed to understand the limit.

## Where each claim comes from
| Claim | Source |
|---|---|
| Elasticity: capacity is provisioned and released, in some cases automatically, to scale outward and inward with demand | NIST SP 800-145, section 2, "Rapid elasticity" |
| Autoscaling matches resources to demand, in both directions | Azure Architecture Center, "Autoscaling", introduction |
| Metric and target; a target below the limit leaves room for spikes; the result is rounded up | AWS EC2 Auto Scaling, "Target tracking scaling policies", introduction, "Define target value", "Considerations" |
| Servers needed = current servers x current value / target value, rounded up | Kubernetes, "Horizontal Pod Autoscaling", "Algorithm details" |
| Minimum and maximum | AWS, "Set scaling limits"; the maximum also protects what is behind: Azure, "Autoscaling", "Other scaling criteria" |
| Stateless services; find the bottleneck first, for example a database; more instances can overload dependencies | Azure, "Autoscaling", "Application design considerations" |
| The load balancer sends requests only to healthy targets, and a new target must pass a health check first | AWS ELB, "Health checks for Application Load Balancer target groups" |
| A good metric changes in proportion to the number of servers; latency and total queue length do not work as targets | AWS, "Target tracking scaling policies", "Choose metrics" |
| Services that wait for a database tend to use little CPU | AWS ECS, "Optimizing Amazon ECS service auto scaling", "The waiting server"; CPU fits CPU-bound servers: same page |
| Requests can differ a lot in cost | Google SRE book, "Handling Overload", "The Pitfalls of Queries per Second" |
| Queue length per worker | AWS, "Scaling policy based on Amazon SQS" |
| New capacity takes time; a spike can pass before it is ready; use a schedule for predictable demand and keep room for the rest | Azure, "Autoscaling", "Use the Azure Monitor autoscale feature" and "Other scaling criteria" |
| Scheduled actions set a new minimum, and scaling policies continue after them | AWS, "Scheduled scaling" |
| Above its capacity, a server queues requests and gets slower; overload makes health checks fail, and the load moves to the others | Google SRE book, "Addressing Cascading Failures", "Server Overload", "Resource Exhaustion", "Service Unavailability" |
| Warm-up: the numbers of a new server do not count yet | AWS, "Set the default instance warmup" |
| New processes are slower: empty caches, connections not open | Google SRE book, "Addressing Cascading Failures", "Slow Startup and Cold Caching" |
| Flapping; five-minute window before scaling down, none before scaling up | Kubernetes, "Horizontal Pod Autoscaling", "Stability of workload scale", "Stabilization window", "Default behavior"; Azure, "Autoscaling" |
| Cooldown | AWS, "Scaling cooldowns"; Azure, "Autoscaling" |
| Draining: no new requests, running ones can finish, 300 seconds by default; cut connections give the client an error | AWS ELB, "Edit target group attributes", "Deregistration delay" |
| `max_connections`, typically 100 by default; above it, new connections are not accepted | PostgreSQL docs, "Connections and Authentication", 19.3.1 |
| Past a point, more connections lower the throughput; queue the rest | PostgreSQL wiki, "Number Of Database Connections" |
| Session mode and transaction mode; the pooler's own limit of connections to the database | PgBouncer, "Features" and "Config" (`pool_mode`, `default_pool_size`, `max_client_conn`) |
| Hot row: one change at a time, 10 ms each, 100 per second | Lesson 02/4 (locking), lines e1 and e2 |
| Waiting room | Cloudflare docs, "Waiting Room: About" |
| Rate limiting; 429 | Azure, "Throttling pattern"; RFC 6585, section 4 |
| Load shedding; 503 | Google SRE book, "Addressing Cascading Failures", "Load Shedding and Graceful Degradation" |
| You pay for servers while you use them; unused capacity costs money | AWS, "Auto Scaling benefits for application architecture" |

URLs:
- https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf
- https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling
- https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html (same folder: asg-capacity-limits, ec2-auto-scaling-scheduled-scaling, ec2-auto-scaling-default-instance-warmup, ec2-auto-scaling-scaling-cooldowns, as-using-sqs-queue, auto-scaling-benefits)
- https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html
- https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/capacity-autoscaling-best-practice.html
- https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/
- https://sre.google/sre-book/handling-overload/
- https://sre.google/sre-book/addressing-cascading-failures/
- https://www.postgresql.org/docs/current/runtime-config-connection.html
- https://wiki.postgresql.org/wiki/Number_Of_Database_Connections
- https://www.pgbouncer.org/features.html and https://www.pgbouncer.org/config.html
- https://developers.cloudflare.com/waiting-room/about/
- https://www.rfc-editor.org/rfc/rfc6585
