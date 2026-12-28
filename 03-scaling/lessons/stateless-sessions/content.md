# Stateless servers and sessions: content for the video

Input for `/video-lesson stateless-sessions --voice am_michael`. No length target: the content decides.

**One concept:** a login breaks on several servers because the session lives in one of them. Move the session out of the servers, and any server can take any request.

**The viewer already knows:** HTTP, load balancer (lesson 1 and 01), TTL (DNS lessons), single point of failure, health checks and failover (04), an open database connection called a session (02).

**One example all the way through:** Ana logs in on server A. Her click on "buy" goes to server B. Session ID `s-7f3` (shortened on screen), key `session:s-7f3`, value `user: Ana`, TTL 30 minutes. Token: user Ana, valid until 10:15, life of 15 minutes.

## Terms defined
| Term | Line |
|---|---|
| Load balancer (restated) | a1 |
| Authentication | a2 |
| Session (login session), and how it differs from a database session | b2, b3 |
| Session ID | b4 |
| Cookie | b5 |
| HttpOnly, Secure, SameSite | b9 |
| Sticky sessions | c1 |
| Source IP | c3 |
| Deploy | c6 |
| Redis | d2 |
| Stateless | d6 |
| TTL (restated) | d7 |
| Single point of failure (restated) | d10 |
| Replica | d11 |
| Signed token, JWT | e1 |
| Signature | e2 |
| Refresh token | e7 |
| WebSocket | f4 |

## Story

### 1. What breaks (a)
Ana logs in, request to A. She clicks buy, request to B. B says: please log in. Password right, all servers healthy.

### 2. Why it breaks (b)
| Step | What happens |
|---|---|
| 1 | A creates the session in its own memory, with a random session ID |
| 2 | The ID goes to the browser in a cookie, and comes back with the next requests |
| 3 | B receives the right ID, looks in its own memory, and finds nothing |

The cookie holds only the ID. Its three safety flags: HttpOnly, Secure, SameSite.

### 3. First fix: sticky sessions (c)
The load balancer always sends Ana to the same server: by its own cookie, or by source IP. Costs: the server goes down or is removed; a deploy empties the memory; uneven load, because the buyers on A and B do not move to C, and one office can share one address.

### 4. Second fix: a shared store (d)
Same login, but A writes the session in Redis. B reads it with the ID from the cookie. The servers are now stateless: the state still exists, in Redis. TTL of 30 minutes, set back with each request. Logout deletes the key. Costs: one more call for each request; Redis is a single point of failure, so a replica and automatic failover; the copy is asynchronous, so the newest logins can be lost. PostgreSQL could hold the sessions too, at up to 5,000 more reads per second.

### 5. Third fix: signed tokens (e)
The browser holds the data, and the server signs it. B checks the signature and the expiry time, with no lookup. Signed is not secret. The cost: the token cannot be stopped before 10:15. So a short life plus a refresh token that is checked in a store. A list of blocked tokens stops a token at once, but brings the lookup back.

### 6. Other state in one server (f)
Uploaded files, scheduled jobs, WebSocket connections: one line for the problem and one for the fix.

### 7. How to choose, and how to say it (g, h, i)
| Choose | When | Cost |
|---|---|---|
| Sessions in a shared store | A website with logins | One more call per request, a store that must not fail |
| Signed tokens | Many services must check the user | Hard to stop early |
| Sticky sessions | An old application that you cannot change | Sessions are lost with the server |

## Say it right
- "Stateless" means that the server keeps no session data between requests. It does not mean that there is no state.
- A session ID is a random string with no meaning. A JWT holds readable data. Both can travel in a cookie.
- A sticky cookie is a routing hint of the load balancer. It is not the session.
- Sticky by cookie or by source IP: what is available depends on the load balancer. AWS Application Load Balancer uses cookies, AWS Network Load Balancer and nginx `ip_hash` use the address.
- Setting the TTL back on each request is a choice of the application. Redis does not do it alone.
- Redis Sentinel is one way to get automatic failover. Redis Cluster is another.
- "Less than a millisecond" is the Redis documentation's figure for its own reads. The network between the servers adds to it.
- Refresh tokens come from OAuth 2.0. Using them for the logins of one website is a common design, not a rule of the JWT standard.
- One secret key shared by the servers is one way to sign. With a private and a public key, only the login service can sign, and the others can only check.
- 5,000 requests per second, 30 minutes and 15 minutes are example numbers.
- The fifteen minutes after a logout are the worst case: only what is left of the token's life.

## Not in the video
- **Left out, an interviewer in system design rarely needs it:** the structure of a JWT (header, claims, algorithms) and the attacks on it (RFC 8725), session fixation and a new ID at login, CSRF tokens, an absolute limit on the length of a session, the size of a token, Redis persistence and Redis Cluster, connection draining (lesson 4), OAuth and OpenID Connect (folder 12).
- **For the practice lesson:** a new case, not Ana's: a cart that disappears after a deploy, which server knows a session, what still works when Redis is down, when a stolen token stops, which fix to choose.
- **Lab:** three containers behind a load balancer.

## Where each claim comes from
| Lines | Claim | Source |
|---|---|---|
| b1 | HTTP is stateless: each request can be understood in isolation | RFC 9110 §3.3; OWASP Session Management, Introduction |
| b2 | A session holds data about one user for several requests | OWASP Session Management, Introduction; AWS Well-Architected REL05-BP06 |
| b4 | The ID is random, unique, hard to guess and has no meaning | OWASP Session Management, "Session ID Entropy", "Session ID Content" |
| b5 | A server sends a short string (a session identifier) in Set-Cookie, and the browser returns it in later requests | RFC 6265 §3.1 |
| b6 | Only the ID is in the cookie; memory storage does not scale past one process | express-session README, notes on session data and `MemoryStore` |
| b9 | Whoever has an unexpired ID can reuse it; what HttpOnly, Secure and SameSite do | OWASP Session Management, "Server-Side Session Token Storage", "Cookies"; MDN Set-Cookie |
| c1, c2 | Sticky sessions with a load balancer cookie; by default each request is routed independently | AWS ALB, "Sticky sessions" |
| c3 | Same client address, same server, unless that server is unavailable | nginx `ip_hash` |
| c5 | If the cookie points to an unhealthy or removed target, the load balancer selects a new one | AWS ALB, "Duration-based stickiness" |
| c6 | A restart (deploy, configuration change) wipes local state | The Twelve-Factor App, Processes |
| c7 | Existing users stay on their server | Follows from the ALB rule: a request with the cookie goes to the same target |
| c8 | Clients behind one NAT device share one source IP and go to one target, so the load is uneven | AWS NLB, "Sticky sessions" |
| d1 | Session state belongs in a datastore with time-expiration, such as Redis | The Twelve-Factor App, Processes; Redis, "Redis session store" |
| d2 | Redis is an in-memory data store | Redis, "Get started" |
| d3, d4 | One entry per session ID, shared by all servers | Redis, "Redis session store" |
| d5, d6 | A stateless application stores no session information, so any server can serve any request and one can fail | AWS Well-Architected REL05-BP06 |
| d7 | After the timeout the key is deleted; the TTL can be reset on each request; 15 to 30 minutes is common for low-risk applications | Redis `EXPIRE`; Redis session store; OWASP, "Session Expiration" |
| d9 | Reads take less than a millisecond | Redis session store |
| d11 | A replica receives a stream of the changes; Sentinel promotes it when the first one fails | Redis replication; Redis Sentinel |
| d12 | Replication is asynchronous by default, so acknowledged writes can be lost in a failover | Redis replication; Redis Sentinel |
| d13 | Sessions in a relational database add reads that compete for its connections | Redis session store, "Why the problem is hard" |
| e1, e2 | JWT: claims as JSON, digitally signed or protected by a MAC, with an expiry time | RFC 7519 §1, §4.1.4 |
| e3, e4 | A token must be rejected if a check fails, or on or after its expiry time | RFC 7519 §4.1.4, §7.2; RFC 8725 §3.3 |
| e5 | A self-contained token needs no lookup; the payload is encoded, not encrypted | RFC 7009 §3; OWASP JWT, "Signed JWTs are not confidential" |
| e6 | Stateless sessions make revocation and logout hard | OWASP JWT, "Not using JWTs" |
| e7, e8 | Short-lived tokens plus a refresh token limit the time that a stopped token still works | RFC 7009 §3; RFC 6749 §1.5 |
| e9 | A denylist solves it, but brings server-side state back | OWASP JWT, "Not using JWTs", "JWT denylist" |
| f2 | The local disk cannot be relied on for a later request; use a shared store such as Amazon S3 | The Twelve-Factor App, Processes; AWS Well-Architected REL05-BP06 |
| f3 | A lock in a shared store lets only one server run a scheduled task | ShedLock README |
| f4 | A WebSocket stays on the server that accepted it; with several servers, a shared component such as Redis routes the messages | AWS ALB, "Sticky sessions"; Socket.IO, "Adapter" |
| g1 | For traditional web applications, prefer server-side sessions | OWASP JWT, "Not using JWTs" |
| g3 | Sticky sessions help servers that keep state; the Twelve-Factor App says never to rely on them | AWS ALB; The Twelve-Factor App, Processes |
