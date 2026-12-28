# Vertical vs horizontal scaling: content for the video

Input for `/video-lesson vertical-vs-horizontal --voice am_michael`. About 5,600 characters, about 7 minutes. No length target: the content decides.

**One concept:** find what is full, then make that piece bigger (scale up) or add more of it (scale out). Each way has its limits, and the bottleneck then moves to the next piece.

**The viewer already knows:** load balancer, from the L4 vs L7 lesson of 01 (restated in d3); Node runs JavaScript on one main thread, from 01; single point of failure, redundancy and health checks, from 04 (each restated in one sentence).

**One example all the way through:** the ticket shop on sale day. Traffic grows from 100 to 5,000 requests per second. One API server handles about 2,000 (an example number, not a benchmark). API servers A, B, C, and then D, behind one load balancer, with one PostgreSQL database.

## Story

### 1. What breaks (a)
5,000 requests arrive per second, one server completes 2,000. The rest wait or fail. Throughput = requests completed per second. Latency = the time one request takes. When the server is full, the queue makes the latency grow.

### 2. Find what is full (b)
CPU, memory, disk, network, or a software limit such as the database's number of connections. Here: the CPU of the API server.

### 3. Scale up (c)
Three times the cores gives up to 6,000 per second, if the application can use them. Simple: one server, no new pieces.

| Limit | Fact |
|---|---|
| A largest machine | about 1,000 CPU cores (AWS memory optimized list, Dec 2026) |
| The resize | at AWS the machine must stop first; it can take a few minutes |
| One machine | a single point of failure |

### 4. Scale out (d)
A, B and C give 6,000 per second together. The load balancer chooses a server for each request.

| Method | How it chooses | When |
|---|---|---|
| Round robin | each server in turn | requests cost about the same |
| Least connections | the fewest active connections | some requests take much longer |

Health checks: B dies, some requests fail until the checks notice, then new requests go only to A and C. The gain is throughput: one request still takes its 100 milliseconds.

### 5. How many servers, and the price (e)
| | Calculation | Result |
|---|---|---|
| For the peak | 5,000 / 2,000 = 2.5 | 3 servers, 6,000 |
| One of three is down | 2 x 2,000 | 4,000, not enough |
| N + 1 | 3 + 1 | 4 servers: A, B, C, D |
| One of four is down | 3 x 2,000 | 6,000, enough |

The price per core is the same for small and big machines inside a family (AWS general purpose, on demand). The difference is the spare: 2 x 6,000 = 12,000 paid for, against 4 x 2,000 = 8,000.

### 6. What adding API servers does not fix (f)
The load balancer itself needs a second one. The database is shared: when it is full, a fifth API server adds no throughput, only more connections.

### 7. Why the database is different (g)
Stateless API servers are easy to copy. A database is stateful: two copies both show one ticket left, Ana buys on the first, and the second still says one when Ben asks. Every write must reach every copy. So a bigger machine is usually the simpler first step for a database.

### 8. In an interview (h)
Bottleneck, estimate, then: scale out the API servers (cost: more pieces to run); scale up the database first (cost: a ceiling, and a standby is needed). Combine them with medium-size servers: losing one of two costs half the capacity, one of ten costs a tenth.

### 9. Summary and what breaks next (i)
Several servers break logins: lesson 2.

## Terms defined
| Term | Line |
|---|---|
| throughput | a3 |
| load test | a4 |
| latency | a6 |
| bottleneck | b2 |
| vertical scaling, scaling up | c1 |
| single point of failure | c7 |
| horizontal scaling, scaling out | d1 |
| load balancer | d3 |
| round robin | d4 |
| least connections | d6 |
| health check | d7 |
| N plus one | e3 |
| stateless | g2 |
| stateful | g3 |
| standby | h3 |

## Say it right
- "Up to" 6,000 on the big machine: three times the cores gives three times the throughput only if the application uses all of them and nothing else is full.
- The resize limit is about changing the size in place, at AWS. If a second server or a standby takes the traffic, the shop can stay online.
- The bigger machine is not always more expensive per core. Inside the AWS general purpose families that were checked, the price follows the size. Very large, special machines are a different family, with a different price.
- Least connections counts active connections in NGINX. AWS counts requests in progress and calls it "least outstanding requests".
- Requests already on B when it dies can fail. The health check does not save them.
- Two copies of a database can agree at every moment, but then every write waits for the other copy. The video says it is hard, not that it is impossible.
- "N plus one" with N = 3 for this peak. N is not a fixed number.

## Not in the video
- Weighted balancing, IP hash, least time: names of options, rarely asked. Sticky sessions: lesson 2.
- Keeping servers below 100 percent, autoscaling, connections multiplied by servers, pooler: lesson 4.
- Replicas, replication lag, sharding: lesson 5.
- N plus two (Google plans for a planned and an unplanned outage together): one spare is enough to show the idea.
- How two load balancers share one address (virtual IP, VRRP), and DNS for several of them: network detail.
- L4 vs L7: lesson of 01.

## Where each claim comes from
All opened on 27 Dec 2026.

| Claim | Lines | Source |
|---|---|---|
| Demand on a web service is measured in HTTP requests per second; latency is the time to service a request | a3, a6 | Google SRE book, ch. 6, "The Four Golden Signals", https://sre.google/sre-book/monitoring-distributed-systems/ |
| Without enough capacity, requests queue and latency increases | a5, a6 | Google SRE book, ch. 22, "Excessively long queue lengths", https://sre.google/sre-book/addressing-cascading-failures/ |
| Load test a component until it breaks, to know its capacity | a4 | Same chapter, "Load test components until they break" |
| Check CPU, memory, network and storage to find the bottleneck | b2 | Brendan Gregg, "The USE Method", "Resource List", https://www.brendangregg.com/usemethod.html |
| PostgreSQL limits concurrent connections (`max_connections`) | b3 | PostgreSQL docs, 19.3, https://www.postgresql.org/docs/current/runtime-config-connection.html |
| Vertical = a larger machine, often unavailable while it changes; horizontal = more instances | c1, c6, d1 | Azure, "Autoscaling", https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling |
| Several Node processes are used to share the work | c3 | Node.js docs, "Cluster", https://nodejs.org/api/cluster.html; the one main thread was taught in 01 |
| The biggest memory optimized machine has 1,032 CPU cores and 48 TiB (`u8inh-48tb`) | c5 | AWS, memory optimized instance specifications, https://docs.aws.amazon.com/ec2/latest/instancetypes/mo.html |
| The instance must stop before its type changes; it might take a few minutes | c6 | AWS, "Change the instance type", https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/change-instance-type-of-ebs-backed-instance.html |
| One large machine is a single point of failure; several small ones reduce the impact of one failure | c7, h4 | AWS Well-Architected, Reliability, "Design principles", https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html; Google SRE book, ch. 19, https://sre.google/sre-book/load-balancing-frontend/ |
| Round robin and least connections | d4, d6 | NGINX, "Using nginx as HTTP load balancer", https://nginx.org/en/docs/http/load_balancing.html |
| Round robin for similar requests, least outstanding requests for varied ones | d5, d6 | AWS, "Edit target group attributes", https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html; Google SRE book, ch. 20, https://sre.google/sre-book/load-balancing-datacenter/ |
| Health checks run periodically, and only healthy servers get requests | d7, d8 | AWS, "Health checks for target groups", https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html |
| N instances carry the peak, plus spares (the book shows N + 2 and names N + 1) | e3 | Google SRE book, "Service best practices", https://sre.google/sre-book/service-best-practices/, and ch. 18, https://sre.google/sre-book/software-engineering-in-sre/ |
| Double the size costs double (m7i, m7a, m8i, m8g: 24xlarge costs 48 times the large, Linux, N. Virginia) | e5 | AWS price list behind https://aws.amazon.com/ec2/pricing/on-demand/ |
| An Application Load Balancer needs at least two Availability Zones, with a node in each | f2 | AWS, "How Elastic Load Balancing works", https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html |
| If the database is the bottleneck, more web servers do not help; stateful parts are the likely bottleneck | f4, f5 | Azure, "Design to scale out", https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/scale-out |
| PostgreSQL starts a new process for each connection | f4 | PostgreSQL docs, 1.2, https://www.postgresql.org/docs/current/tutorial-arch.html |
| Stateless processes keep data in a stateful service, typically a database | g2, g3 | The Twelve-Factor App, "Processes", https://12factor.net/processes |
| Web servers are combined easily; read/write database servers are much harder, because each write must reach all of them | g1-g4 | PostgreSQL docs, ch. 26, https://www.postgresql.org/docs/current/high-availability.html |
| Stateful components can make vertical scaling more appropriate | g4, h3 | Azure Well-Architected, "Scaling and partitioning", https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/scale-partition |

Capacity numbers (2,000, 4,000, 6,000, 8,000, 12,000) are arithmetic on the example.
