# TCP handshake: content for the video

Input for `/video-lesson tcp-handshake --voice am_michael`. Target: about 3,500 characters of narration, about 4 minutes. Full source links are in `../../RESOURCES.md`.

**One concept:** before any data moves, both sides must prove they can hear each other and agree on where counting starts. That takes three messages.

**The viewer already knows:** DNS. Start right after it, with the IP address in hand.

**One example all the way through:** a browser in New York sends `POST /orders` to an API in London, at `203.0.113.10`. One trip across takes 28 ms, so a round trip takes 56 ms.

## Story

### 1. Scenario
DNS gave the browser an address. The network in between can lose a packet, delay it, or deliver it twice. TCP has to turn that into a reliable stream, so it numbers the bytes. For that, each side needs to know the other's starting number.

### 2. What breaks
Imagine the server opened a connection on the first message it received. A message from an old attempt, number 90, got stuck in the network. It arrives now. The server opens a connection that nobody is waiting for.

### 3. Why it breaks
The old message looks exactly like a new one. The server cannot tell them apart alone. It has to ask the sender: "did you really mean this?"

### 4. The exchange, step by step
| Time | Who | Says | In plain words |
|---|---|---|---|
| 0 ms | Browser | SYN, seq 100 | "I start counting at 100." |
| 28 ms | Server | SYN-ACK, seq 300, ack 101 | "I heard 100, next I expect 101. I start at 300." |
| 56 ms | Browser | ACK, seq 101, ack 301 | "I heard 300, next I expect 301." |
| 56 ms | Browser | `POST /orders` | Sent right behind the ACK, without waiting. |

- An ack number means "the next number I expect", so 100 is answered with 101.
- After message 2, the browser knows both directions work. The server does not know yet that its own 300 arrived. Message 3 tells it.
- Each side has to announce its number and have it confirmed. That is four facts. The server's two fit in one message, so four become three.

### 5. The name
The three-way handshake: SYN, SYN-ACK, ACK. SYN is short for synchronize, ACK for acknowledge.

### 6. Replay the problem
Old SYN 90 arrives. The server answers "next I expect 91". The browser is starting at 100, so 91 makes no sense to it. It sends a reset (RST). The server drops the attempt and goes back to listening. Then the real SYN, 100, arrives and works.

### 7. The cost, and its fix
- The handshake costs one full round trip before the request can leave: 56 ms here. More bandwidth does not help, because the delay is distance.
- With 40 ms of server work, the first response bytes arrive at **152 ms** on a new connection, and at **96 ms** on one that is already open.
- Fix: keep the connection open and reuse it. This removes the handshake wait from later requests. It does not remove distance: each request still needs its own round trip.
- Node's built-in HTTP client reuses connections by default since version 19. Before that, you had to turn it on.

### 8. When it fails
- **Refused:** the machine answers, but nothing listens on that port. A reset comes back at once. Node reports `ECONNREFUSED`.
- **Timed out:** nobody answers. The browser resends the SYN, after about 1 second, then waits twice as long each time, until it gives up. Node reports `ETIMEDOUT`.
- In an interview: refused is an answer, a timeout is silence.

### 9. Last line
"Three messages, one round trip: both sides know the other can hear, and where counting starts."

## Cut first if the script runs long
Beat 8, down to its last bullet. Then the "four facts become three" bullet in beat 4. Never cut beat 6: it proves why the handshake exists.

## Say it right
- A connection is not a wire. It is state that both machines remember.
- 100 and 300 are the RFC's example numbers. Real starting numbers are picked randomly.
- The client waits one round trip before sending. The server waits one round trip too, from its SYN-ACK to the ACK. Do not say "one and a half round trips before data".
- These timings are plain HTTP. HTTPS adds the TLS handshake, which is the next lesson.
- "Reuse the connection" is HTTP keep-alive. TCP keep-alive is a different thing, a probe on idle connections. Do not mix them.

## Not in the video
- **For the practice lesson:** new numbers to fill in (SYN 500, server 900), a lost final ACK, telling refused from timed out in a log, the time saved by reuse on a 120 ms link.
- **For lesson 6:** the operating system completes the handshake, not your JavaScript. Tested here on Node 22, macOS: with the event loop stuck, a client connected in 3 ms but got its first byte after 1.7 s. "It connects" does not prove that "it works".
- **Left out:** congestion control, window scaling, closing a connection (FIN), SYN floods.

## Where each claim comes from
| Claim | Source |
|---|---|
| The exchange, with 100, 101, 300 and 301 | RFC 9293 §3.5, Figure 6 |
| Each side sends its number and gets it confirmed; four steps become three | RFC 9293 §3.4.1 |
| The server cannot tell an old SYN from a new one, so it must ask | RFC 9293 §3.4.1 |
| Preventing old duplicates is the main reason for three messages | RFC 9293 §3.5 |
| SYN 90, ack 91, reset, back to listening | RFC 9293 §3.5, Figure 8 |
| A connection is state kept by each side | RFC 9293 §3.3.1 |
| Starting numbers are random | HPBN, "Three-Way Handshake" |
| 28 ms, 56 ms, 40 ms; data right behind the ACK; bandwidth plays no role | HPBN, "Three-Way Handshake" and Figure 2-5 |
| 152 ms and 96 ms | HPBN, Figures 2-5 and 2-6 |
| Node's default HTTP agent uses keep-alive since v19 | Node.js, `http.globalAgent` |
| Reuse avoids the handshake cost | HPBN, "Three-Way Handshake" |
| A closed port answers a SYN with a reset | RFC 9293 §3.5.2 |
| A lost SYN is resent; first wait 1 s, then doubled | RFC 9293 §3.8.3; RFC 6298 rules 2.1 and 5.5 |
| `ECONNREFUSED` and `ETIMEDOUT` | Node.js, common system errors |
