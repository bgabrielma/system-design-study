# HA vocabulary: content for the video

Input for `/video-lesson ha-vocabulary --voice am_michael`. Target: about 3 minutes.

**One concept:** a system stops when a piece with no copy stops. High availability means finding that piece, adding a copy that fails separately, and measuring the result in nines.

**The viewer already knows:** the DNS lookup, the resolver, the authoritative name server, and caches with a TTL (day 1).

**One example all the way through:** a browser in New York sends orders to `api.shop.example`. The name resolves to `203.0.113.10`, one server in London. The backup server is `198.51.100.20`, in Frankfurt.

## Story

### 1. Scenario
The browser sends an order. The name points to one server, in London.

### 2. What breaks
The London server loses power. The browser still gets the address, but nothing answers there. The whole shop is offline.

### 3. Why it breaks, and the name
One piece stopped and everything stopped with it: a **single point of failure**. The test for each piece: if this one stops, does the shop stop? The London server: yes. A name server: yes, if there is only one. The DNS standard requires at least two for every zone.

### 4. The fix
A second copy that can do the same job: **redundancy**. Two limits:
- Something has to send the traffic to the copy that works (lesson 2).
- The copies must fail separately. Both in one room means one power cut takes both.

### 5. The measure
| Availability | Name | Downtime allowed per year |
|---|---|---|
| 99% | two nines | 3.65 days |
| 99.9% | three nines | 8.76 hours |
| 99.99% | four nines | 52.6 minutes |

Each extra nine divides the downtime by ten. Two servers at 99% each: both are down 1% of 1% of the time, 0.01%. That gives 99.99% at best.

### 6. Name the piece
"DNS is down" can mean four things.
| Piece | What the user sees |
|---|---|
| Local cache | This machine may still use an old address |
| Resolver | Its users cannot look up new names, for any site |
| Name servers | New lookups fail for this shop |
| Web server | The lookup works, the machine behind the address does not answer |

### 7. Last line
"Find the piece with no copy, add one that fails separately, and count the nines."

## Say it right
- 99.99% for two servers is a theoretical best case. It needs independent failures and an instant move of the traffic.
- "Requires at least two" is about name servers for a zone. It does not say they belong to two providers (lesson 3).
- Name servers down: *new* lookups fail. Copies in caches still work until the TTL ends (lesson 2).
- A resolver that is down affects the people who use that resolver, not everyone.
- Real systems get less than the theoretical four nines: shared causes of failure break the maths.

## Not in the video
- **For the practice lesson:** a different system (`photos.example`), 99.9% twice, minutes from a table, two copies in one building, naming the piece from symptoms.
- **For the other lessons:** health checks and failover (2), two DNS providers (3), anycast (4), CDN (5).
- **Left out:** SLA and SLO, dependencies in series, MTBF and MTTR.

## Where each claim comes from
| Claim | Source |
|---|---|
| Avoid single points of failure: if the only zone or region has an outage, the whole system has one | Google Cloud Architecture Framework, Reliability: "Build highly available systems", Principle overview |
| Every zone must be available on at least two name servers, to survive a host or link failure | RFC 1034 §4.1; RFC 2182 §5 |
| Copies in one place can all fail together: a room, a building, a power cut. Spread them out | RFC 2182 §3.1 |
| With two identical redundant subsystems, the whole is up if either one is up | AWS, Availability and Beyond: "Availability with redundancy" |
| Two subsystems at 99%: 1% × 1% = 0.01% both down, so 99.99% | Same page |
| It holds for independent failures only, and is theoretical | Same page |
| The workload must find the failure and move work to a healthy resource | Same page, below Rule 5 |
| Nines and downtime per year: 3.65 days, 8.76 hours, 52.6 minutes | Google SRE book, Appendix A, Table 1-1 |
| Each extra nine is a factor of ten | Google SRE book, chapter 3: "each additional nine corresponds to an order of magnitude improvement" |
| A resolver answers from its cache, or asks name servers for its users | RFC 1034 §5.1 and §5.3.1; RFC 9499 §6, "Recursive resolver" |
| Name servers hold the data for their own zones only | RFC 1034 §2.4; RFC 9499 §6, "Authoritative server" |
| A cache may hold an old address until the TTL ends | RFC 1034 §3.6 |
