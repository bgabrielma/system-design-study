# TLS handshake: content for the video

Input for `/video-lesson tls --voice am_michael`. Target: 5 to 6 minutes. Written at 3,930 characters: the approved TCP video ran 2,823 characters in 3:54. The finished video runs 5:11. Main sources: RFC 8446, RFC 5280, RFC 9525.

**One concept:** before the order is sent, the browser and the server agree on a fresh key in the open, and the server proves it is the real one. Two separate jobs, one round trip.

**The viewer already knows:** DNS and the TCP handshake. Start right after them: the connection is open.

**One example all the way through:** the browser in New York sends `POST /orders` (order 42, 1 item) to `api.shop.example` in London, at `203.0.113.10`. One way 28 ms, round trip 56 ms, 40 ms of server work. An attacker sits on the path.

## Story

### 1. Scenario
TCP is open. It is reliable, not private. The order crosses a coffee shop's Wi-Fi, a provider and a router that the user does not control.

### 2. What breaks
An attacker on that path can do three things: **read** the order, **change** it (1 item becomes 100), or **pretend** to be the API.

### 3. Why it breaks
Locking the order needs the same key on both sides, and they have never met. If the browser sends the key, the attacker copies it. They have to agree on a key without ever sending it.

### 4. Agreeing on a key, step by step
| Who | Keeps | Sends | Ends with |
|---|---|---|---|
| Browser | secret color (blue) | base + blue = green | orange + blue = purple |
| Server | secret color (pink) | base + pink = orange | green + pink = purple |
| Attacker | nothing | nothing | base, green, orange. No purple. |

- Same three ingredients, so the same final color, and that color never crossed the line.
- With big numbers instead of paint: **Diffie-Hellman**. The result is a shared secret, and both sides turn it into the same keys. New secrets for every connection: **ephemeral**.
- Reading gives noise. A changed byte is noticed and the connection closes. Two of three problems solved.

### 5. What is still broken
The browser shares a key with somebody. The attacker can mix paint too: they answer first, with their own mix. Now the order is perfectly encrypted, straight to the attacker.

### 6. The certificate
- It ties a **name** to a **public key**. The matching private key stays on the server.
- An authority signed it, a root signed the authority, and the browser already trusts the root.
- The browser checks three things: the **name** is the one it asked for, the **dates** include today, and the **chain** of signatures leads up to a trusted root.

### 7. The certificate is not enough
It is public, so the attacker sends an exact copy. Right name, right dates, right chain, wrong server. The certificate says whose key it is, not who is talking.

### 8. The proof
The real server signs the whole handshake so far, both mixes included, with its private key. The browser checks that with the public key from the certificate. The attacker cannot make this signature, and an old one covers different mixes.

### 9. The name, in order (TLS 1.3)
| Time | Who | Sends | Encrypted? |
|---|---|---|---|
| 56 ms | Browser | Client Hello, with its mix | No |
| 84 ms | Server | Server Hello, with its mix | No |
| 84 ms | Server | Certificate, signature, Finished | Yes |
| 112 ms | Browser | Finished | Yes |
| 112 ms | Browser | `POST /orders`, right behind | Yes |

The private key only signs. The order is locked with the fresh keys. If the private key leaks next year, traffic recorded today stays locked.

### 10. The cost
One more round trip: 56 ms for TCP, 56 ms for TLS, then 96 ms for the order. First response bytes at **208 ms** on a new connection, **96 ms** on an open one. Both handshakes are paid once per connection.

### 11. Replay
Read: noise. Change: noticed. Pretend: no signature, so the browser walks away.

### 12. Last line
"Agree on a fresh key in the open, check the certificate, and make the server prove it holds the private key."

## Cut first if the script runs long
"In order" detail about Finished, then the open-connection line in beat 10 (TCP already taught reuse). Never cut beat 7: it is the reason the signature exists.

## Say it right
- The certificate does **not** travel in the clear in TLS 1.3. Everything after the Server Hello is encrypted. The attacker gets a copy by connecting to the API like anyone else, not by listening.
- Encrypted is not the same as authenticated. The certificate is encrypted with keys shared with somebody whose identity is not proven yet. The signature then proves it.
- Diffie-Hellman gives a shared secret, not "the key". Both sides derive several symmetric keys from it, for example one per direction. "Fresh keys" is correct; "the session key" is a simplification.
- The signature is the CertificateVerify message. It covers the handshake up to and including the certificate. Finished then confirms the keys and the handshake with a MAC.
- The private key signs. It neither encrypts the order nor decrypts the key. Sending a key encrypted with the server's RSA key was an option in TLS 1.2 and was removed in 1.3.
- The exact name is checked against the certificate's subject alternative names, not against the IP address.
- Browsers also check other things, such as whether the certificate was revoked. Name, dates and chain are the ones to say out loud.
- 56 ms is the full TLS 1.3 handshake with no retry.

## Not in the video
- **For the practice lesson:** a wildcard certificate, an expired certificate against an unknown authority, a stolen certificate file without its private key, time to first byte on another link, what a leaked key gives away.
- **One line in the practice lesson at most:** TLS 1.2 needed two round trips; resumption and 0-RTT.
- **Left out:** cipher suites, HKDF, certificate transparency, client certificates, how an authority checks who owns a name.

## Where each claim comes from
| Claim | Source |
|---|---|
| TLS runs on a reliable stream and adds confidentiality, integrity and server authentication, even if the attacker controls the network | RFC 8446 §1 |
| Two sides agree on a secret that eavesdroppers cannot get | RFC 2631 §1 |
| Each side sends a public value made from its secret, combines its own secret with the other's value, and both get the same result | RFC 7748 §6.1; RFC 8446 §7.4.2 |
| The two mixes travel in the Client Hello and the Server Hello (`key_share`) | RFC 8446 §2, Figure 1; §4.2.8 |
| Keys are derived from the shared secret | RFC 8446 §7.1 |
| The server's Diffie-Hellman share is ephemeral; fresh values give forward secrecy | RFC 8446 §2; Appendix E.1 |
| A changed record fails to decrypt and the connection must close | RFC 8446 §5.2 |
| An active attacker can set up its own keys, so the peer must be authenticated | RFC 8446 Appendix E.1 |
| A certificate binds a public key to a name and is signed by an authority | RFC 5280 §3.1 |
| A chain leads to an authority key the client already holds | RFC 5280 §3.2, §6.1 |
| Dates and signatures are checked for each certificate in the chain | RFC 5280 §6.1, §6.1.3 |
| The name must match the one the client asked for | RFC 9525 §6.1, §6.3 |
| Certificates can be handed out through untrusted channels | RFC 5280 §3.1 |
| The signature over the handshake proves possession of the private key | RFC 8446 §2, §4.4.3 |
| Everything after the Server Hello is encrypted, including the certificate | RFC 8446 §1.2; §2, Figure 1 |
| The browser sends its request right after its Finished | RFC 8446 §2, Figure 1; §4.4.4 |
| The private key signs and does not carry the traffic keys; a later leak does not open old traffic | RFC 8446 §1.2, Appendix E.1; HPBN, "RSA, Diffie-Hellman and Forward Secrecy" |
| TCP takes one round trip before TLS starts; the 28, 56 and 40 ms example | HPBN, "TLS Handshake" and "Three-Way Handshake" |
| 208 ms | 56 (TCP) + 56 (TLS 1.3, one round trip in RFC 8446 Figure 1) + 28 + 40 + 28 |
