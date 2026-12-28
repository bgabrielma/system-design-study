# DNS resolution: content for the video

Input for `/video-lesson dns --voice am_michael`. Target: 2 to 2.5 minutes, about 1,700 characters of narration at the pace of the TCP video. A recap, not a first introduction.

**One concept:** no single server knows every name. Each one knows its own part and who to ask next, and caches keep that walk rare.

**The viewer already knows:** what DNS is for, and that a name resolves to an IP address. This video puts the steps in order, so they can be said out loud.

**One example all the way through:** a browser in New York wants to send `POST /orders` to `api.shop.example`. The name resolves to `203.0.113.10`. The record's TTL is 300 seconds.

## Story

### 1. Scenario
The browser has a name, `api.shop.example`. The network delivers to addresses, not names. The name has to become an address first.

### 2. What breaks
The early internet kept every name in one shared file, and every machine copied it. The file and the number of copies grew too big.

### 3. Why it breaks
One list for everyone does not scale, and one office has to make every change. So the data is split. Each server knows its own part, and who to ask next.

### 4. The lookup, step by step
| Step | Who is asked | Answer |
|---|---|---|
| 1 | Browser cache | Empty |
| 2 | Operating system cache | Empty |
| 3 | Recursive resolver, its cache | Empty, so it goes and asks |
| 4 | Root server | "Ask the servers for `.example`" |
| 5 | `.example` server (the TLD) | "Ask the servers for `shop.example`" |
| 6 | `shop.example` server (authoritative) | `203.0.113.10`, TTL 300 |

### 5. The names
- **Recursive:** your machine asks once and gets a final answer. Someone else does the walk.
- **Iterative:** the resolver asks, gets a pointer, and asks the next server itself.
- **Authoritative:** the server that holds the real record, not a copy.

### 6. The cost, and its fix
- Nobody wants three questions for every request. Each cache on the way back keeps a copy.
- The record says for how long: the TTL, 300 seconds here. Until then, the next lookup stops at the first cache that has it.
- The price: after a change, some caches hand out the old address until their time runs out. Lower the TTL well before a planned move.

### 7. Last line
"The browser has the address. Now it needs a connection." The TCP video starts there.

## Cut first if the script runs long
The shared file in beat 2. Then the planned move in beat 6. Never cut the walk in beat 4.

## Say it right
- The root server does not find the address for you. It only points to the next server.
- The browser does not talk to root. The resolver does.
- "Recursive" describes the question your machine sends. "Iterative" describes the ones the resolver sends.
- A cached copy counts down. A cache that got the record 100 seconds ago has 200 seconds left, not 300.
- The TTL is a limit, not a promise: a cache may drop a copy earlier.
- The resolver also caches the pointers. With a warm cache it skips root and `.example`. The video shows the cold case.

## Not in the video
- **For the practice lesson:** a new name (`cdn.photos.example`), TTL arithmetic with new numbers, a warm resolver that skips root, a stale address after a move, lowering a TTL in time.
- **For the DNS high availability day:** several name servers, failover, health checks, routing by location.
- **Left out:** CNAME, IPv6 (AAAA), negative caching, encrypted DNS, the packet format.

## Where each claim comes from
| Claim | Source |
|---|---|
| One shared file, copied by every host, stopped scaling | RFC 1034 §2.1 |
| The data is distributed, with local caching | RFC 1034 §2.2 |
| A server knows its own part, plus pointers to others | RFC 1034 §2.4 |
| The browser has its own host cache and looks there first | Chromium, `net/dns/README.md`: "HostResolverManager" |
| The operating system has its own cache too | Chromium, `net/dns/README.md`: the system resolver, `getaddrinfo()` |
| Your machine hands the work to a server that supports recursive queries, whose cache is shared | RFC 1034 §5.3.1; RFC 9499 §6, "Stub resolver" and "Recursive resolver" |
| Cache first, then the best servers to ask, then follow each delegation | RFC 1034 §5.3.3 |
| With nothing else known, start at a root server | RFC 1034 §5.3.2; RFC 9499 §6, "Priming" |
| A server answers, or points to one closer to the name | RFC 1034 §4.3.1; RFC 9499 §4, "Referrals" |
| A TLD is one layer below the root | RFC 9499 §2, "Top-Level Domain" |
| Authoritative means it knows the zone itself | RFC 9499 §6, "Authoritative server" |
| Recursive and iterative | RFC 1034 §2.3; RFC 9499 §6 |
| TTL is in seconds, set by the owner of the data, and limits how long a copy is kept | RFC 1034 §3.6 |
| A copy in a cache shows a lower TTL, because it ages | RFC 1034 §6.2.1 |
| Lower the TTL before a planned change | RFC 1034 §3.6 |
| `.example` is reserved for examples | RFC 2606 §2 |
