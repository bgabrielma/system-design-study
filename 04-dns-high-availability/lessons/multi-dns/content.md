# Multi-DNS: content for the video

Input for `/video-lesson multi-dns --voice am_michael`. Target: about 4 minutes, about 3,200 characters of narration.

**One concept:** the resolver gets a list of name servers and may ask any of them. Put two providers on that list, with the same records, and an answer still comes when one provider is down.

**The viewer already knows:** the lookup (resolver, `.example` server, name server), TTL and caches (day 1), single point of failure (lesson 1), health checks and failover (lesson 2).

**One example all the way through:** `api.shop.example` is `203.0.113.10`, the web server in London. Provider A runs `ns1.dns-a.example` and `ns2.dns-a.example`. Provider B runs `ns1.dns-b.example` and `ns2.dns-b.example`.

## Story

### 1. Scenario and what breaks
A customer in New York opens the shop. The web server in London is healthy. Provider A, which runs the shop's name servers, has an outage. The resolver asks and gets no answer, and there is no copy in a cache. The lookup fails. Web server up, name servers down.

### 2. Why it breaks, part 1: the list
| Step | What happens |
|---|---|
| 1 | The resolver asks a `.example` server who runs `shop.example` |
| 2 | One reply holds the whole list: `ns1.dns-a.example`, `ns2.dns-a.example` |
| 3 | The resolver picks one and asks it directly |
| 4 | No reply: it waits for a timeout, then asks another one on the list |

The list is not a path. The resolver does not go through the first server to reach the second. Any one of them can answer.

### 3. Why it breaks, part 2: one provider
Both name servers belong to provider A, so its outage takes both. More names do not help on their own. Amazon Route 53 shows four name servers for a domain, ending in `.com`, `.net`, `.org` and `.co.uk`. Four names, four endings, one provider. Count the companies, not the names.

### 4. The name and the fix
Multi-DNS: a second DNS provider on the same list.
1. Put the same records at provider B.
2. Add B's name servers to the list at `.example`.
3. B is not a spare. Both answer every day.

The same outage again: first server, timeout. Second server, timeout. Third server, at provider B, answers. Slower, but it works, and nobody switches anything.

### 5. The condition
Both providers hold the same records. Move the web server to `203.0.113.20` and update only A: ask A and get the new address, ask B and get the old one. Every change must reach both. One way: B copies the records from A.

### 6. What it protects
The name servers, not the web server. If London dies, both providers give out the same dead address. That needs health checks and failover (lesson 2).

## Cut first if the script runs long
The Route 53 endings, down to one line. Then beat 6, down to one line. Never cut beat 2 or the repeated outage.

## Say it right
- The resolver asks the name servers. The browser does not.
- The list comes from the `.example` server, in one reply.
- The order in the video (A, A, B) is one possible order. A resolver may sort the list or go round it, for example by past response times.
- A resolver does not know which provider owns a server. It only sees names and addresses.
- Users with a cached address do not notice the outage until the TTL expires (lesson 2). The video says "with no copy in a cache".
- Three timeouts are not a rule. The number depends on which server is asked first. No seconds are given, because the RFC gives none.

## Not in the video
- **For the practice lesson:** another domain (`tickets.example`) with new provider names, counting providers in a list, a list with one provider, a record changed at one provider only, which piece is down.
- **Lab:** `dig NS` on real sites.
- **Left out:** DNSSEC with two providers (RFC 8901 covers it: each provider must know the other's keys), glue records, zone transfer details, hidden primary.

## Where each claim comes from
| Claim | Source |
|---|---|
| A zone is served by several name servers, so it stays available when a host or a link fails | RFC 1034 §4.1 |
| The parent zone holds the list of name servers for the zone below it | RFC 1034 §4.2.1 |
| One referral reply carries the name server records of the zone | RFC 1034 §4.3.2, step 3b |
| The resolver sends queries until one server responds | RFC 1034 §5.3.3, step 3 |
| It goes round all the servers, with a timeout between each try | RFC 1034 §5.3.3 |
| It may sort the list, for example by past response times | RFC 1034 §5.3.3; RFC 2182 §3 |
| Every listed server is authoritative, and resolvers treat them all equally at first | RFC 2182 §2, §3 |
| Trying a server that does not answer costs a wait for a timeout | RFC 2182 §4 |
| Name servers should be placed so that one failure does not take all of them, a service provider included | RFC 2182 §3.1 |
| A name server does not need a name inside the domain it serves | RFC 1034 §4.2.2 |
| Route 53 lists four name servers for a hosted zone, with example names in .com, .net, .org and .co.uk | AWS, "NS and SOA records", section "The name server (NS) record" |
| Several DNS providers let the service survive a complete failure of any one of them | RFC 8901 §1 |
| Providers serve the same zone: they copy it (zone transfer), or the owner updates it identically at each one | RFC 8901 §2, §2.1 |
| If only one provider is updated, the answer depends on which one is asked | Follows from the two rows above: the resolver may ask any listed server, and each answers from its own copy |
| `.example` names are reserved for examples | RFC 2606 §2 (opened on day 1) |
