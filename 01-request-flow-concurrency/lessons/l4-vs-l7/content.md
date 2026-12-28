# L4 vs L7 load balancers: content for the video

Input for `/video-lesson l4-vs-l7 --voice am_michael`. Target: about 4 minutes, about 2,750 characters of narration at the pace of the TCP video.

**One concept:** a load balancer can only choose by what it can read. If it reads addresses and ports, it chooses once per connection. If it reads the HTTP request, it can choose for every request.

**The viewer already knows:** DNS, TCP (a connection is state on both machines), TLS and HTTP. This video starts where the request reaches London.

**One example all the way through:** `203.0.113.10`, the address of `api.shop.example`, is a load balancer with three API servers behind it: A, B and C. One busy client sends 900 requests over a single HTTP/2 connection. `GET /report` is the heavy endpoint, `POST /orders` the ordinary one.

## Story

### 1. Scenario
The order reaches the address that DNS gave out. That address is not an API server. It is a load balancer, and it has to pick one of three servers.

### 2. The simplest way: choose per connection
- It reads only the outside of each packet: source and destination address, source and destination port.
- A connection opens, it picks server B, and every later packet of that connection goes to B.
- It has to: the connection's state lives on B. Server C has no such connection and would answer with a reset.
- Another client means another connection, and another choice.

### 3. The name
Layer 4, the transport layer (TCP). One connection, one choice. With TLS passthrough, the traffic stays encrypted, and the certificate stays on the servers.

### 4. What breaks
| Problem | Why |
|---|---|
| 900 requests on one HTTP/2 connection all land on B, while A and C sit idle | It chose once, when the connection opened |
| `GET /report` cannot be sent to its own server | The path is inside the encrypted data |

### 5. The fix: read the request
- The client's TCP connection and TLS both end at the balancer. It holds a certificate and decrypts.
- It reads the method, the path and the headers, then sends the request on over a separate connection to the server it picked.

### 6. The name
Layer 7, the application layer (HTTP). One request, one choice. Also called a reverse proxy or gateway.

### 7. Replay the problem
Same connection, same 900 requests. Spread evenly, that is 300 per server. And by path: orders go to A and B, the report goes to C.

### 8. The price
- It decrypts and parses every request, and sees all of it in plain text.
- The server now sees the balancer's address. The balancer adds the client's address in a header, `X-Forwarded-For`.
- It has to speak the protocol. If the traffic is not HTTP, there is no path to read.

### 8b. The algorithms (added on 28 Dec 2026, lines m1 to m14)
This section uses [this video](https://www.youtube.com/watch?v=hhy6EDDjy-o) as an overview. Its description names round robin, weighted round robin and least connections. Its captions could not be read.

| Algorithm | How it chooses | Fits | Watch out for |
|---|---|---|---|
| Round robin | In turns | Equal servers, similar requests | Ignores the load |
| Weighted round robin | In turns, bigger servers more often | Servers of different sizes | Ignores the load |
| Least connections | Fewest active connections | Slow or uneven requests, long connections | A new server gets everything: slow start |
| Least response time | Quick answers | Servers with different speed | A server that fails fast looks best: count errors |
| Power of two choices | Two at random, the less busy one | Many balancers | - |
| Hash | A calculation on the address, modulo the servers | Same client, same server | One office on one server; most clients move when a server is added |
| Consistent hashing | The next server on a ring | The same, with servers that come and go | Needs many places per server |

Layer 4 often hashes the whole connection. Layer 7 can use a cookie (sticky session). Health checks: normally only servers that pass are chosen, but some balancers send to all of them when all fail.

### 9. When to pick each
- **L4:** the traffic is not HTTP, or nothing in the middle may decrypt it. Example: connections to a group of database servers.
- **L7:** the choice depends on the request. Example: reports to one group, orders to another.
- Many systems use both: L4 at the front, L7 behind it.

### 10. Last line
"Layer 4 chooses once per connection, without looking inside. Layer 7 chooses for every request, because it reads them." Then the bridge: the order is on one server, and that server runs Node.

## Cut first if the script runs long
The header in beat 8. Then "many systems use both". Never cut the replay in beat 7.

## Say it right
- "L4 does not do TLS" is wrong. Some L4 balancers can end TLS too. They still choose per connection, so the busy client still lands on one server.
- L4 does not send every request of a client to one server. It sends every request of a **connection** there. A client with several connections can reach several servers.
- One long connection to one server is not a bug. TCP needs it. It only hurts when that connection carries a lot of work.
- An L7 balancer has two connections: client to balancer, and balancer to server. The client's handshake is with the balancer.
- An L7 balancer *can* choose per request. RFC 7098 describes one that chooses per session. With sticky sessions, it chooses to keep a client on one server.
- After a WebSocket upgrade there are no more requests to choose for, so even L7 stays on one server.
- "Layer 3/4" in RFC 7098 is what most people call L4.

## Not in the video
- **For the practice lesson:** 1,200 requests over 4 servers, gRPC behind an L4 balancer, a payments service that must keep its own certificate, reading a server log with one address in it, WebSockets.
- **For the scaling day:** algorithms (round robin, least connections), health checks, autoscaling, zones, sticky sessions.
- **Left out:** direct server return, NAT, UDP and QUIC, global load balancing with DNS.

## Where each claim comes from
| Claim | Source |
|---|---|
| **Definitions (neutral)** | |
| An L3/4 balancer inspects packets, classifies them by address and/or port, and keeps a session on one server | RFC 7098 §3 |
| It decides on the first packets of a session and keeps the same direction for the rest | RFC 7098 §3 (the stateful kind) |
| All packets of a session must reach the same server | RFC 3234 §2.8 |
| An L7 balancer is a reverse proxy: it keeps TCP state and proxy state, and must process the application-layer header | RFC 7098 §3 |
| A proxy can send HTTP requests to a particular member of a pool | RFC 3234 §2.18 |
| A gateway (reverse proxy) acts as the origin server, then forwards requests, for example to balance load | RFC 9110 §3.7 |
| The balancer's address is the one published in DNS | RFC 7098 §3 |
| A TLS proxy does all the cryptography and speaks plain HTTP to the servers | RFC 7098 §3 |
| L4 at the front, L7 proxies behind it | RFC 7098 §3, diagram |
| **Supporting facts** | |
| A connection is state kept by each side; a segment for an unknown connection gets a reset | RFC 9293 §3.3.1, §3.5.2 |
| HTTP/2 clients use one long-lived connection per host and port, with many requests on it | RFC 9113 §9.1, §5 |
| HTTP/1.1 connections are persistent by default | RFC 9112 §9.3 |
| TLS data is only visible to the two ends | RFC 8446 §1 |
| **One real product** | |
| NLB: each TCP connection goes to one target for its whole life | AWS, How Elastic Load Balancing works, "Routing algorithm" |
| NLB works at layer 4, ALB at layer 7 and routes requests by content | AWS, "What is a Network Load Balancer?" and "What is an Application Load Balancer?" |
| NLB with a TCP listener passes TLS through; with a TLS listener it decrypts | AWS, NLB listeners |
| ALB holds a certificate and decrypts; it only listens for HTTP and HTTPS | AWS, HTTPS listener and ALB listeners |
| `X-Forwarded-For` carries the client's address | AWS, HTTP headers and ALB |
| After a WebSocket upgrade, ALB routing rules no longer apply | AWS, How Elastic Load Balancing works, "HTTP connections" |
