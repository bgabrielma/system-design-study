# CDN and multi-CDN: content for the video

Input for `/video-lesson cdn --voice am_michael`. Target: about 4 minutes. Result: 3:59, 2,887 characters.

**One concept:** an edge answers with a copy it got from the origin, and DNS decides which CDN's edges the users reach.

**The viewer already knows:** the DNS lookup, resolver, name server, TTL, HTTP methods (day 1). Single point of failure (lesson 1). Health check and DNS failover (lesson 2).

**One example all the way through:** a browser in New York loads `img.shop.example/shoe.jpg`. The origin is the web server in London, `203.0.113.10`. CDN A answers at `192.0.2.80`, CDN B at `192.0.2.160`. The file has `max-age=3600`. The DNS record has a TTL of 300 seconds.

## Story

### 1. Scenario and what is slow
The photo is in London. Every user in New York gets it across the Atlantic, and it is the same photo each time.

### 2. The edge: miss, then hit
| Request | Edge in New York | Origin in London |
|---|---|---|
| First user | Miss: no copy | Sends the photo, the edge keeps a copy |
| Second user | Hit: answers from the copy | Gets no request |
| First user in Madrid | Another edge, its own cache: a miss | Sends the photo |

### 3. How long, and what cannot be copied
- The origin sends `Cache-Control: max-age=3600`. For one hour the copy is fresh.
- After that it is stale. The edge checks with the origin before it uses it again. If the file did not change, the origin answers 304 without the file, and the copy is fresh again.
- `POST /orders` changes data. A cache must send it to the origin every time.

### 4. The CDN fails
One edge can be replaced by another edge of the same CDN. If the whole CDN fails, the origin is fine, but the DNS record still points to the CDN. It is a single point of failure.

### 5. Multi-CDN
| Who | Does what |
|---|---|
| Health check | Finds that CDN A is down |
| Name server | Answers with CDN B's address instead of CDN A's |
| Resolver | Keeps the old answer until the TTL runs out, up to 300 seconds |
| Browser | Connects to CDN B, same name |

### 6. Two times, two copies
| | TTL | max-age |
|---|---|---|
| Where it is | DNS record | HTTP response |
| What is copied | The address | The photo |
| Who keeps the copy | The resolver | The edge |

Only the TTL delays the move to CDN B.

### 7. The empty cache
CDN B had no traffic, so everything is a miss at first and the origin gets all those requests together. Fix: send B a small part of the traffic all the time, 10% here. The price: two companies to pay, and the same settings to keep in both. Both CDNs still depend on one origin.

### 8. Last line
"The edge answers from its copy, the origin fills it, and DNS chooses which CDN gets the users."

## Cut first if the script runs long
The Madrid edge in beat 2. Then the price in beat 7.

## Say it right
- A stale copy is not deleted. It is checked first. Some caches may serve a stale copy when they cannot reach the origin (RFC 9111 §4.2.4).
- An edge may drop a file before its max-age ends, if few people ask for it.
- With the whole CDN down, the origin still works. Browsers do not reach it, because the name gives them the CDN's address.
- 300 seconds is the delay from the cached address only. Detecting the failure takes time too (lesson 2).
- The browser has a cache as well, and max-age applies to it. The video only follows the edge.
- In practice the shop's record is often a CNAME to a name of the CDN. The video shows the final address only.

## Not in the video
- **For the practice lesson:** a new file and new numbers, age arithmetic, which requests reach the origin, a CDN outage, TTL or max-age, an idle second CDN.
- **Left out:** s-maxage, regional caches, purging, CNAME, how the user is sent to a near edge (anycast is lesson 4), performance-based switching.

## Where each claim comes from
| Claim | Source |
|---|---|
| Edge locations; the edge checks its cache first, then asks the origin, returns the object and keeps it for the next request | CloudFront, "How CloudFront delivers content" |
| Names "hit" and "miss" | Cloudflare, "Cloudflare cache responses"; Google Cloud CDN overview |
| Origin server: the server that can originate the authoritative response | RFC 9110 §3.6 |
| A shared cache stores responses for more than one user | RFC 9111 §1 |
| A fresh copy is used without contacting the origin | RFC 9111 §4.2 |
| max-age: stale after that many seconds; the origin sets it | RFC 9111 §4.2, §5.2.2.1 |
| A stale copy is normally validated before reuse; 304 if it did not change | RFC 9111 §4.2, §4.3; CloudFront, "Manage how long content stays in the cache" |
| Unsafe methods such as POST must go through to the origin | RFC 9111 §4; RFC 9110 §9.2.1, §9.3.3 |
| Each edge location has its own cache | CloudFront, "How CloudFront works with regional edge caches" (POP caches). CloudFront adds a regional layer that the video leaves out |
| If one edge location goes offline, requests go to another one | AWS, "Using multiple content delivery networks for video streaming, part 1" |
| Use multiple CDNs for higher uptime; traffic moves to the other CDN in an outage; each CDN goes to the same origin servers | Azure Architecture Center, "Mission-critical global content delivery" |
| A health check and a primary and secondary record decide the DNS answer | Route 53, "Failover routing"; lesson 2 |
| DNS answers are cached, so the TTL delays a redirection | RFC 7336 §2.1.1 |
| The passive CDN must fill its cache from the origin at failover, and this can overload the origin | Azure, same page, "Cache fill" and "Tradeoffs" |
| Send a small portion of traffic to the second CDN so it is ready | Azure, same page, "Cache fill" |
| You pay for each CDN, and need consistent cache settings | Azure, same page, "Tradeoffs" |
| Only the TTL, not max-age, delays the move to CDN B | Derived: max-age belongs to the HTTP response, the TTL to the DNS record |
| A second CDN does not replace a backup server | Derived: both CDNs use the same origin |
| 10% | Example value of ours. The source says "a small portion" |
| `192.0.2.0/24` is reserved for documentation | RFC 5737 §3 |
