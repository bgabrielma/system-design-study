# Health checks and failover: content for the video

Input for `/video-lesson health-checks-failover --voice am_michael`. Target: about 5 minutes.

**One concept:** failover is two separate jobs. A health check detects the failure, then the DNS provider's name server gives a different answer. Cached copies of the old answer delay the change until their TTL runs out.

**The viewer already knows:** the DNS lookup, resolvers, name servers, TTL (day 1). This video only uses them.

**One example all the way through:** `api.shop.example`. Main server `203.0.113.10` in London, backup server `198.51.100.20` in Frankfurt. TTL 300 seconds. The browser is in New York.

## Story

### 1. Scenario and what breaks
London stops answering. Frankfurt is ready, but every resolver still gets London's address. Something must notice, and something must change the answer.

### 2. The health check detects
The DNS provider sends a request every 30 seconds. A 200 is healthy. One pass puts the count back to zero. Three failures in a row mark London unhealthy: about 90 seconds. It only detects. It moves nobody.

### 3. The name server answers with the backup IP
| Who | Does what |
|---|---|
| Health check (DNS provider) | Detects that London does not answer |
| Name server (DNS provider) | Answers with `198.51.100.20` instead of `203.0.113.10` |
| Resolver | Passes the answer on, and keeps a copy for the TTL |
| Browser | Connects to the address it gets |

A resolver with no copy gets Frankfurt right after the switch. When London passes its checks again, the name server goes back to London's address.

### 4. The delay
A resolver that asked just before the switch keeps London's address for up to 300 seconds.
| TTL | Detect | Cached copy | Worst case |
|---|---|---|---|
| 300 s | about 90 s | up to 300 s | about 390 s, 6.5 minutes |
| 60 s | about 90 s | up to 60 s | about 150 s, 2.5 minutes |

Checks every 10 seconds and a TTL of 60: about 30 + 60 = 90 seconds. A copy with 100 seconds left at the switch waits only 100.

The price: a low TTL means more queries to the name server, and faster checks mean more requests to the web server.

### 5. Multi-region
Both servers in London: one region failure takes both. The health check works, but there is no working server to send users to. A backup in Frankfurt survives a London failure. It also needs the same code and a copy of the data.

### 6. The name servers are down, the web server is fine
A user with a cached address still reaches the site until the TTL expires. A user without one gets no address. A health check on London still passes. A short TTL gives less time here: one minute at most with 60, five with 300. So "DNS is down" says too little: name the piece (local cache, resolver, name servers, web server).

### 7. Last line
The health check detects, the name server answers with the backup, and the TTL sets how long users wait.

## Say it right
- "About 90 seconds" is an estimate: 3 checks x 30 seconds. Response timeouts add a few seconds, and Route 53 runs many checkers that do not coordinate.
- 390 seconds is the worst case, not what every user waits. A resolver with an older copy waits less, one with no copy gets Frankfurt right after the switch.
- "Normally stuck": RFC 8767 lets a resolver use an expired copy when it cannot refresh it. Some do.
- The health check in this lesson is run by the DNS provider, as Route 53 does it. The failover rule is a feature of the provider, not of the DNS protocol.
- The numbers 30 seconds and 3 failures are Route 53 settings. Other providers have their own.

## Not in the video
- **For the practice lesson:** a new name and new numbers, delay arithmetic with 10-second checks, who does which step, a same-region backup, name servers down.
- **For other lessons:** nines (1), two DNS providers (3), moving traffic without changing the IP (4), CDN failover (5).
- **Left out:** active-active, checker quorum (18%), string matching, how to copy data between regions.

## Where each claim comes from
| Claim | Source |
|---|---|
| A provider's checkers send requests to the endpoint every 10 or 30 seconds | Route 53, "How Amazon Route 53 determines whether a health check is healthy" |
| Status 2xx or 3xx counts as healthy | Same page, "HTTP and HTTPS health checks" |
| Failures are counted in a row, and the count goes back to 0 if the endpoint replies | Route 53, "How Amazon Route 53 checks the health of your resources" |
| The threshold is 3 by default | Route 53, "How Amazon Route 53 determines...", private endpoint section ("default 3") |
| One primary and one secondary record. Healthy: the primary answers. Unhealthy: the secondary answers | Route 53, "Active-active and active-passive failover" |
| Both failover records have the same name | Route 53, "Values specific for failover records" |
| The TTL limits how long a record is kept in a cache | RFC 1034 §3.6 |
| A resolver uses its cached copy first, and asks a name server only without one | RFC 1034 §5.3.3 |
| Resolvers use their cache for longer when the TTL is longer, so a change takes longer | Route 53, "Values specific for failover records", TTL |
| Use 60 seconds or less with a health check | Same section; Reliability Pillar REL10-BP01 |
| A shorter TTL means more queries | Route 53, "Best practices for Amazon Route 53 DNS", TTL |
| Regions are independent. Using more than one protects from a failure of an entire region | AWS Reliability Pillar REL10-BP01 |
| Faster checks send more requests to the endpoint | Route 53, "Values that you specify when you create or update health checks", Request interval |
| The same threshold of passes makes an endpoint healthy again, and then the primary answers | Same page, Failure threshold; "Active-active and active-passive failover" |
| The second region needs the code and a copy of the data | AWS Reliability Pillar REL10-BP01 |
| 90, 390, 150 and 30 + 60 seconds | Our arithmetic from the numbers above |
| Some resolvers may use expired copies | RFC 8767 §1 |
