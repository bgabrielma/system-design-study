# The event loop: content for the video

Input for `/video-lesson event-loop --voice am_michael`. Target: about 6 minutes, in exactly three chapters. Source links are at the end.

**One concept:** Node runs your JavaScript on one thread, one callback at a time, each to completion. Waiting frees that thread. Computing holds it, and everyone else waits behind.

**The viewer already knows:** the request's way to the server (lessons 1 to 5), `async`/`await` as syntax, and CPU-bound vs I/O-bound. The viewer wrongly believes that async "time-slices" promises.

**One example all the way through:** the API at `api.shop.example`, one Node process. `GET /orders/42` waits about 40 ms for the database. `GET /report` computes for 2 seconds.

## Story

### Chapter 1. The event loop

#### 1. Scenario
The load balancer picked a server. Order 42 comes in. The code reads the request and asks the database, then needs about 40 ms, almost all of it waiting.

#### 2. What would break
There is one JavaScript thread. If it stood there and waited, 50 orders would run one after another: 50 × 40 ms = 2 seconds.

#### 3. What happens instead, step by step
| Step | Who | What |
|---|---|---|
| 1 | JS thread | Runs the handler for order 42, up to the database call |
| 2 | Operating system | Watches the database connection. The thread is free |
| 3 | JS thread | Starts order 43, then order 44, the same way |
| 4 | Operating system | Reports that the answer for order 42 is here |
| 5 | Ready line | The code after the `await` can run, but it waits for the thread |
| 6 | JS thread | Runs it to the end and sends the response. Then the next one |

#### 4. The name
The event loop: take what is ready, run it to the end, go round again. If nothing is ready, sleep until something is. libuv is the library that runs it. For file work it has a few threads of its own. Phases get one line: timers, poll, check.

#### 5. Proof
Measured: 50 orders at once on one thread, all done in about 60 ms, not 2 seconds.

### Chapter 2. CPU-bound vs I/O-bound
Short: the viewer knows it. The order is I/O-bound: it needs the thread for a moment, then waits. The report is CPU-bound: there is nobody to hand the work to, the thread itself does it. In real code it is often a huge `JSON.parse` or a bad regular expression.

### Chapter 3. Why CPU work blocks every request

#### 6. Both on one server
| Time | What happens |
|---|---|
| 0 ms | The report starts. The thread is busy |
| 100 ms | Order 42 arrives. The operating system accepts the connection at once, so the server looks alive |
| 100 to 2,000 ms | Its code cannot start. Order 43 waits too, although the database has already answered it. So does a health check |
| | With a second report already in line, the wait would be about 3,900 ms |
| 2,000 ms | The report ends. Order 42 gets its 40 ms |
| 2,040 ms | Order 42 is answered. It took **1,940 ms** instead of 40 |

#### 7. The wrong belief: "make it async, then everyone gets a slice"
| Attempt | What really happens | Order 42 |
|---|---|---|
| Mark the function `async` | It runs on the same thread until the first `await`. There is none | 1,940 ms |
| Wrap it in `new Promise(...)` | The promise calls the function immediately, on the same thread | 1,940 ms |
| `await` an already resolved promise in the middle | It only queues a microtask, and microtasks run before the loop moves on | 1,940 ms |

`await` gives the thread back only when there is something to wait for. Async is a way to wait, not a way to share the thread. Nothing interrupts running JavaScript to give others a turn.

#### 8. The name
Run to completion.

#### 9. The fix, in one line
The machine may have eight cores, but one thread can only use one of them at a time. The report has to leave this thread. That is what worker threads are for: the last lesson.

### 10. Last line
"One thread, one callback at a time. Waiting is free. Computing blocks everyone, and async doesn't change that."

## Cut first if the script runs long
The phases line, then the JSON and regular expression line, then the health check. Never cut the three async attempts: they correct the viewer's wrong belief.

## Say it right
- One **JavaScript** thread, not "Node is single-threaded". libuv and V8 have other threads.
- Network waiting is watched by the operating system. File work and `dns.lookup()` go to libuv's thread pool. Do not say that the database query runs in the pool.
- The "ready line" is a simplification. Node's docs say the loop does not keep one queue: it asks the operating system which connections are ready, and each phase has its own queue of callbacks.
- "Waiting is free" means free for the thread. The waiting request still takes 40 ms and some memory.
- `await` always pauses its own function. On a resolved promise, the thread goes to the caller and to other microtasks, never to the next request. That is why "gives the thread back only when there is something to wait for" is about other callbacks.
- "Nothing interrupts" is about JavaScript. The operating system still shares the CPU between threads and processes, but no other callback of yours runs meanwhile.
- 1,940 = 1,900 left of the report + 40 for the order itself.

## Measured here
Node **22.16.0**, macOS (Darwin 24.4, arm64), 2026-12-21. API, fake database (answers after 40 ms) and client each in their own process, all on localhost. "Report" is a loop that computes for 2,000 ms. The order is sent about 100 ms after the report.

| Test | Result |
|---|---|
| Order alone | 43 to 45 ms |
| 50 orders at once, four runs | all done in 54, 54, 57 and 68 ms |
| Order behind a plain synchronous report | 1,943 ms |
| Order behind `async () => compute()` | 1,942 ms |
| Order behind `new Promise(r => r(compute()))` | 1,965 ms |
| Order behind `Promise.resolve().then(compute)` | 1,945 ms |
| Order behind 20 pieces of 100 ms with `await Promise.resolve()` between them | 1,950 ms |
| Order behind the same 20 pieces with a real wait between them (`setImmediate`) | 402 ms |
| Three orders behind one report | 1,942 ms each |
| Order already waiting for the database when the report starts | 2,013 ms |
| `/health` that only says OK: alone, behind one report, behind two | 2, 1,901 and 3,900 ms |
| `Promise.all` of two 2-second `async` functions | 4,002 ms |
| Connecting while the loop is stuck | connected in 0.8 ms, first byte after 1,944 ms |
| 1,000 awaits on resolved promises vs a 0 ms timer set before them | all 1,000 run first |

The connection test repeats the one in `../tcp-handshake/content.md` (3 ms and 1.7 s there).

## Not in the video
- **For the practice lesson:** new numbers to fill in, two reports in a row, `Promise.all` on CPU work, the order of a log with microtasks and a timer, `readFile` vs `readFileSync`, "it connects but does not answer".
- **For lesson 7:** how to move the report off the thread. The video only names worker threads.
- **For the lab:** the learner freezes and fixes a server by hand. No fix code here.
- **Left out:** the list of phases, `process.nextTick`, `setImmediate` vs `setTimeout`, splitting work into pieces, cluster.

## Where each claim comes from
| Claim | Source |
|---|---|
| One JavaScript thread by default; waiting is handed to the system kernel | Node.js, The Node.js Event Loop, "What is the Event Loop?" |
| The kernel tells Node when an operation completes, and the callback is queued | same section |
| The loop asks the operating system to watch connections (epoll, kqueue, IOCP) | Node.js, Don't Block the Event Loop, "How does Node.js decide what code to run next?" |
| Handlers run synchronously, and so do the callbacks after them | Don't Block the Event Loop, "What code runs on the Event Loop?" |
| If nothing is ready, the loop waits for callbacks | The Node.js Event Loop, "poll" |
| Phases: timers, poll, check | The Node.js Event Loop, "Phases Overview" |
| libuv implements the loop; file work uses its thread pool, network I/O does not | The Node.js Event Loop, "timers"; libuv, Design overview, "The I/O loop"; Don't Block the Event Loop, "What code runs on the Worker Pool?" |
| 50 orders in about 60 ms; 1,940 ms; 3,900 ms; the health check; the accepted connection | Measured here; TCP lesson for the connection |
| A CPU-heavy task progresses only on a thread; I/O progresses without one | Don't Block the Event Loop, "Offloading" (Some suggestions for offloading) |
| Large JSON and vulnerable regular expressions block the loop | Don't Block the Event Loop, "REDOS" and "JSON DOS" |
| A blocked thread cannot handle any other client, current or new | Don't Block the Event Loop, "Why should I avoid blocking" and "Don't block the Event Loop" |
| Node does not interrupt a callback; fairness is your job. Apache's threads are interrupted by the operating system | Don't Block the Event Loop, "What does this mean for application design?" |
| An async function runs synchronously up to its first `await`; without one, all of it | MDN, async function, "Description" |
| `new Promise(fn)` calls `fn` synchronously | MDN, Promise() constructor, "Description" |
| `await` on a resolved promise only schedules a microtask | MDN, await, "Control flow effects of await" |
| All microtasks run before the next task | MDN, Using microtasks, "Tasks vs. microtasks" |
| One thread cannot use several cores | Don't Block the Event Loop, "Offloading" (work on the event loop does not benefit from multiple cores) |
| Run to completion: a function cannot be preempted | MDN, JavaScript execution model, "Run-to-completion" |

## Sources opened on 2026-12-21
- https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop
- https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise
- https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide
- https://docs.libuv.org/en/v1.x/design.html
