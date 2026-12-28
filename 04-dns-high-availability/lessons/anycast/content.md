# Anycast: content for the video

Input for `/video-lesson anycast --voice am_michael`. Target: about 4 minutes.

**One concept:** several locations announce the same IP address, and the routers decide which one each user reaches.

**The viewer already knows:** the DNS lookup, resolver and name server, TTL, TCP (day 1). DNS failover changes the IP in the answer, and caches delay it (lesson 2).

**One example all the way through:** the name server `ns1.dns-a.example` of provider A has the address `192.0.2.53`. It is served from New York, London and Madrid. A resolver in Paris looks up `api.shop.example`.

## Story

### 1. Scenario
A resolver in Paris asks the name server of provider A. The server has one address, and it is in New York.

### 2. What breaks
- Every question from Paris crosses the Atlantic, and so does the answer.
- If New York fails, nobody at that address answers.

### 3. Why it breaks
Normally one address means one place.

### 4. The mechanism
1. Provider A adds London and Madrid. All three locations use `192.0.2.53`.
2. Each location announces a route: "you can reach this address through me".
3. Routers pass routes to other routers. On the internet, with BGP.
4. Each router compares its routes for the address and uses the best one.

### 5. The name
**Anycast:** one address, announced from two or more locations. The routers pick the location. The resolver does not, and DNS does not.

### 6. Which location answers
| Resolver | Route | Networks on the way | Used |
|---|---|---|---|
| New York | New York | 1 | yes |
| Paris | New York | 5 | no |
| Paris | London (closer on the map) | 4 | no |
| Paris | Madrid | 2 | yes |

The numbers are invented for the example. The rule is real: a network's own preference comes first, then the path through fewer networks.

### 7. A location fails
1. The server in Madrid fails. Its route is still announced, so Paris keeps sending questions there.
2. Madrid checks its own server. The check fails, and Madrid withdraws its route.
3. The withdrawal goes from router to router. Paris drops the route and uses London.

### 8. Compared with DNS failover
| | DNS failover | Anycast |
|---|---|---|
| What changes | The IP in the record | The route to the same IP |
| Who makes the switch | The name server's answer | The routers |
| What delays it | Cached copies, until the TTL runs out | The time for routers to hear the news |

### 9. The limit
A route can change in the middle of a TCP connection. The new location does not know the connection and resets it. The route must stay stable for longer than the exchange takes. Most DNS questions are one packet each way.

### 10. Last line
"Many locations announce one address, routers pick the best route, and a location that fails must withdraw its own."

## Cut first if the script runs long
BGP by name. Then "every location holds the same records".

## Say it right
- Anycast does not check anything. If the location does not withdraw its route, the traffic keeps going to a dead server.
- "Nearest" is about routes, not kilometres.
- The switch is not instant. It has no TTL wait, but routers need time to hear about the change.
- Anycast can carry TCP. It breaks only the connections that are open when the route changes.
- Three locations with one address are still one provider. A second provider is lesson 3.

## Not in the video
- **For the practice lesson:** a new address, new cities, new path counts, a location that fails without withdrawing its route, one long download.
- **For lesson 5:** a CDN that uses anycast to reach its edge.
- **Left out:** covering prefixes (a /24), route dampening, load balance between locations, IPv6. The DNS root servers use anycast today: 13 root name servers, 2,060 instances on 2026-12-24 (root-servers.org).

## Where each claim comes from
| Claim | Source |
|---|---|
| Anycast: one service address made available in several separate locations, and packets are routed to one of them | RFC 4786 §2, §3.1 |
| Normally one address belongs to one place; announcing it in several is not an error with anycast | RFC 7094 §1 |
| Providers of authoritative DNS use anycast | RFC 4786 §1 |
| The routing system picks the location, not the client | RFC 4786 §3.1, §4.1 |
| Each location advertises the address to the routing system | RFC 4786 §1, §4.4.1 |
| BGP is the routing protocol that connects the global internet | RFC 4786 §3.1 |
| BGP routers pass routes to their peers | RFC 4271 §3.1 |
| Own preference first, then the path with the fewest networks (ASes) | RFC 4271 §9.1.2, §9.1.2.2 (a) |
| "Closest" is measured by routing, not by distance or round-trip time | RFC 7094 §1; RFC 4786 §3.2 (5) |
| Every location must hold the same data | RFC 4786 §4.6 |
| Without a withdrawal, traffic keeps going to the failed server | RFC 7094 §2.3 |
| Tie the route to the health of the service: when the service is down, withdraw the route | RFC 4786 §4.4.1 |
| A withdrawn route is no longer used, and another feasible route is chosen | RFC 4271 §3.1, §9.1.2 |
| The news spreads router by router, with a minimum time between updates, so it is not instant | RFC 4271 §9.2.1.1 |
| If the route changes, packets of an open TCP connection reach a server that has no state for it, and it is reset | RFC 7094 §3.1, §4.2 |
| Most DNS queries are UDP, and a DNS exchange can be one packet each way | RFC 7094 §2.3; RFC 4786 §4.1 |
| The route must be stable for substantially longer than the exchange | RFC 4786 §4.1 |
| `192.0.2.0/24` is reserved for documentation | RFC 5737 §3 |
