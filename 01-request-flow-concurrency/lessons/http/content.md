# HTTP request and response: content for the video

Input for `/video-lesson http --voice am_michael`. Target: about 3,500 characters of narration, about 4 minutes. Full source links are at the end of this file.

**One concept:** every HTTP request stands on its own. That is why it must say who is asking, why any server can answer it, and why a client has to know whether it can be sent twice.

**The viewer already knows:** DNS, TCP and TLS. The connection is open and encrypted when the video starts. They use HTTP every day, so the parts of a message go by fast, and the time goes to what an interviewer asks.

**One example all the way through:** the browser in New York sends `POST /orders` to `api.shop.example` in London, to buy one keyboard. The server works 40 ms and creates order 42.

## Story

### 1. Scenario: one request, one response
| Part | Request | Response |
|---|---|---|
| First line | `POST /orders`: method and path | `201 Created`: status |
| Headers | `Host: api.shop.example`, `Content-Type: application/json`, `Authorization: Bearer 9f3a` | `Location: /orders/42` |
| Body | `{"item": "keyboard"}` | `{"id": 42, "item": "keyboard"}` |

### 2. The first digit of the status says who has to act
- **2xx:** it worked.
- **3xx:** one more step, often at another address.
- **4xx:** the problem is in the request. Usually, change it before trying again.
- **5xx:** the server failed on a request that looked fine. The same request may work later.

### 3. What breaks: "who are you?"
One second later, same browser, same connection: `GET /orders/42`, but without the token. The server answers `401`. It talked to this browser a second ago and does not know it. A `403` would mean something else: I understood you, and you still cannot.

### 4. Why, and the name
Each request must make sense alone. Sharing a connection does not change what a request means. That is **stateless**. It does not mean that the server stores nothing: order 42 is in the database. The protocol remembers nothing between requests.

### 5. What follows from it
- Identity travels with every request, in a cookie or a token.
- Any server can take any request, because the request carries what is needed.
- That breaks if one server keeps the session in its own memory: the other one does not know the user. Fix: a session store both servers can read.

### 6. What breaks again: the lost response
Same `POST /orders`. The server creates order 42 and answers. The connection drops first. The browser cannot tell a lost request from a lost response. If it sends the `POST` again, the server creates order 43: one click, two keyboards.

### 7. Which requests can be repeated
| Method | Sent twice | Name |
|---|---|---|
| `GET /orders/42` | Only reads, nothing changes | Safe (and so idempotent) |
| `PUT /orders/42` | Same final order | Idempotent |
| `DELETE /orders/42` | Still gone; the second answer may be 404 | Idempotent |
| `POST /orders` | Two orders | Neither |

So a client should not repeat a `POST` on its own.

### 8. The fix: make the repeat recognisable
The browser creates a random key, `k7`, and sends it with the order. When it repeats the `POST`, it uses the same key. The server has seen `k7`, so it creates nothing and sends back the saved answer: 201, order 42. This is an **idempotency key**. HTTP does not do it for you: the server has to build it. A new click is a new order, so it gets a new key.

### 9. Last line
"Every request stands alone. So any server can take it, but only an idempotent one can be repeated blindly."

## Cut first if the script runs long
The "safe methods are all idempotent" line, then the `DELETE` line. Never cut beat 6: it is the interview question.

## Say it right
- Idempotent is about the **effect on the server**, not about the response. The second `DELETE` may answer 404 and is still idempotent.
- Safe and idempotent describe what the method *means*. A badly written `GET` that deletes things is still a server bug.
- A client *should not* repeat a `POST` automatically, unless it knows that this request is idempotent. It is not a hard ban, and the RFC says that some clients guess. A proxy *must not*.
- "Stateless" is about the protocol. Applications keep plenty of state: databases, sessions, carts.
- 4xx does not always mean "never try again": after a 401 you can repeat the request with credentials. That is changing the request.
- RFC 9110 calls the body "content". The video says "body", like everybody else, and like HTTP/1.1 (RFC 9112).
- HTTP/1.1 puts method and path in one text line. HTTP/2 and HTTP/3 send the same parts in another format; the meaning is the same.
- `Idempotency-Key` is a widely used convention (Stripe) and an IETF draft, not a published standard as of December 2026.

## Not in the video
- **For the practice lesson:** a 503 against a 400, 401 against 403, `PATCH` that adds one, a `GET` that deletes, a key reused with another body, a session lost behind two servers.
- **For lesson 5:** who chooses which server takes the request.
- **Left out:** caching, content negotiation, redirects in detail, CORS, cookie attributes, HTTP/2 and HTTP/3 framing.

## Where each claim comes from
| Claim | Source |
|---|---|
| A request has a method and a target, and may have headers and content; a response has a status code, headers and content | RFC 9110 §3.4, example in §3.9 |
| Start line, headers, empty line, body | RFC 9112 §2.1 |
| `Host` lets one server serve several host names, and a browser must send it | RFC 9110 §7.2 |
| 201 Created, with a `Location` header that points to the new resource | RFC 9110 §9.3.3, §15.3.2 |
| The first digit is the class, and what each class means | RFC 9110 §15 |
| A 5xx is a failure on an apparently valid request; 503 may pass after some delay | RFC 9110 §15, §15.6.4 |
| 401: the request lacks valid credentials, and may be repeated with new ones | RFC 9110 §15.5.2 |
| 403: the server understood the request and refuses to fulfil it | RFC 9110 §15.5.4 |
| Stateless: each request is understood in isolation, and the connection does not change its meaning | RFC 9110 §3.3 |
| Stateless design is what lets requests be spread over several servers | RFC 9110 §3.3 |
| A token goes in `Authorization` | RFC 9110 §11.6.2 |
| A cookie is sent back on later requests, and can carry a session identifier | RFC 6265 §3, §3.1 |
| A session kept in one server's memory is unknown to the other | Follows from §3.3: the request alone does not carry it |
| Safe means essentially read-only: GET, HEAD, OPTIONS, TRACE | RFC 9110 §9.2.1 |
| Idempotent means the same intended effect once or many times: PUT, DELETE and all safe methods; the response may differ | RFC 9110 §9.2.2 |
| If the connection fails before the response, an idempotent request can be repeated; a client should not repeat others automatically | RFC 9110 §9.2.2 |
| After a timeout the client does not know if the resource was created | Idempotency-Key draft 07, §1 |
| A key must not be reused for another request | Idempotency-Key draft 07, §2.2 |
| The client creates a unique key, and a repeat with the same key gets the first result back | Idempotency-Key draft 07, §2, §2.6; Stripe, "Idempotent requests" |

## Sources opened
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 9112: HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html), only §2.1 and §9.3.1
- [RFC 6265: HTTP State Management Mechanism](https://www.rfc-editor.org/rfc/rfc6265.html), only §3
- [The Idempotency-Key HTTP Header Field, IETF draft 07](https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-07.html)
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
