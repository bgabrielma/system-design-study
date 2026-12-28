# Worker threads: content for the video

Input for `/video-lesson worker-threads --voice am_michael`. Target: about 4 minutes of narration. Source links are at the end of this file.

**One concept:** a worker is a second thread that runs your JavaScript. It does not make CPU work faster. It moves it away from the thread that serves everybody.

**The viewer already knows:** the event loop lesson. One JavaScript thread, one callback at a time, and `async` does not share that thread. This lesson starts exactly where that one ends: "the report has to leave this thread".

**One example all the way through:** the same API, one Node process on a machine with 8 cores. `GET /report` computes for 2 seconds. `GET /orders/42` arrives 100 ms later and needs 40 ms, mostly waiting for the database.

## Story

### 1. Scenario and what breaks
The report holds the only JavaScript thread for 2 seconds, so order 42 takes 1,940 ms instead of 40. `async` does not help: it stays on the same thread. But the machine has 8 cores, and your JavaScript uses one.

### 2. The name
Give the report its own thread: a **worker thread**. Same process, but it has its own JavaScript thread, its own event loop and its own memory.

### 3. Not the same as libuv's worker pool
| | libuv's threads | Worker threads |
|---|---|---|
| Who starts them | libuv itself, 4 by default | You |
| What they run | Node's built-in native work: files, hashing, zip, `dns.lookup` | Your JavaScript |
| Do they help the report? | No | Yes |

### 4. Replay, step by step
| Time | Main thread | Worker |
|---|---|---|
| 0 ms | The report comes in. Sends a message, goes back to its loop | Starts computing |
| 100 ms | Order 42 comes in, asks the database | Computing |
| 140 ms | Order 42 is answered | Computing |
| 2,000 ms | Receives the total, answers the report | Sends a message back |

Order: from 1,940 ms to 40. Report: still 2 seconds. The work did not get faster, it moved out of the way. To make the report itself faster, split it and give each piece to a different worker.

### 5. Messages: copy, transfer, share
| Way | What happens to 100 MB | The price |
|---|---|---|
| Copy (default) | The sending thread copies it | The main thread stops while it copies, and you hold it twice |
| Transfer | The buffer moves, nothing is copied | It is empty on your side |
| `SharedArrayBuffer` | One piece of memory, both threads see it | Both can write at once: you must keep it safe (`Atomics`) |

### 6. What breaks next: one worker for every request
Starting a worker costs about 30 ms and 12 MB (measured here). 100 reports would mean 100 workers fighting for 8 cores.

### 7. The fix: a pool
Start a few, once, and keep them. A report goes to a free worker; if all are busy, it waits in line. Size: about the number of cores. More workers than cores cannot compute more. If the line never gets shorter, you need more machines, not more workers.

### 8. What not to move
Order 42 is waiting for the database. Waiting does not need a thread. In a worker it would just wait somewhere else. The async versions of Node's hashing functions do not need a worker either: they already run on libuv's threads.

### 9. Last line
"Waiting stays on the event loop, computing goes to a small pool of workers, and messages connect the two."

## Cut first if the script runs long
"Every time" and the megabytes in beat 6, then the first sentence of beat 5. Never cut beat 3 or the line "it doesn't make the work faster": they are the two follow-ups an interviewer asks.

## Say it right
- "Off the main thread", not "in the background" or "async". `async` keeps the work on the same thread.
- libuv's pool is called the "Worker Pool" in Node's own guide. The video says "the threads that libuv already has", so that "worker pool" means only a pool of worker threads.
- "They don't run your JavaScript" is about libuv's threads. A native add-on can put its own C++ work there.
- The copy is the structured clone algorithm, not JSON: it keeps `Map`, `Set` and typed arrays, but functions cannot be cloned and class instances arrive as plain objects.
- Only an `ArrayBuffer` and a few special objects can be transferred. An array of plain objects cannot. Small `Buffer`s from Node's internal pool are always copied.
- "About the number of cores" is a starting point: the main thread needs a core too, and so do other processes. In a container, ask `os.availableParallelism()`, then measure.
- A pool protects the main thread. It does not add cores: when every worker is busy, reports wait.
- Shared memory can go wrong only when at least one thread writes.

## Measured here
Node **22.16.0**, macOS, Apple M1 Pro (8 cores), 2026-12-21, with other heavy jobs running on the same machine (load average about 12), so treat the times as rough. The client ran in its own process, on localhost. "Report" is a loop of about 2 seconds; the database is a 40 ms timer.

| Test | Result |
|---|---|
| Order sent 100 ms after the report, report on the main thread | 2,048 ms |
| The same, report in a worker | 44 ms |
| That report: on the main thread, in a worker | 2,108 ms, 1,839 ms: the same work, within the noise |
| Start a worker and get its first message, 12 times | 29 to 48 ms |
| Memory for each idle worker, mean of 20 | 12.5 MB |
| Message to a running worker and back, median of 20 | 0.05 ms |
| `postMessage` of 100 MB, copied: time on the sending thread | 9 to 24 ms |
| The same, transferred: time, and size left on the sender | under 0.1 ms, 0 bytes |
| The same, shared | under 0.1 ms, still 100 MB on both sides |
| 1, 4, 8 and 16 reports at once, one worker each: until all are done | 1.8 s, 2.5 s, 3.7 s, 8.3 s |

The video keeps the course's own numbers, 1,940 ms and 40 ms, from the event loop lesson.

## Not in the video
- **For the practice lesson:** a pool of 4 with 10 jobs, the same with 8 cores, hashing that already runs in libuv's threads, a transferred buffer read by the sender, a class instance that loses its methods.
- **For the lab:** the learner writes the worker and the messages by hand. No solution here.
- **Left out:** `child_process` and `cluster`, `Atomics` in detail, error handling and restarting workers, `AsyncResource`, libraries such as Piscina.

## Where each claim comes from
| Claim | Source |
|---|---|
| Workers run JavaScript in parallel, and are for CPU work; they do not help much with I/O | Node.js, Worker threads, introduction |
| A worker is an independent JavaScript thread with its own copy of the environment | Worker threads, "Class: `Worker`" |
| Its own event loop | Worker threads, `worker.performance.eventLoopUtilization()` and `port.postMessage()` ("the receiving thread's event loop") |
| Its own memory: a new JS engine instance with its own heap | Worker threads, `new Worker()`, `resourceLimits` |
| libuv's pool runs file system, crypto, zlib and `dns.lookup()` work, as C++ functions | Node.js, Don't Block the Event Loop, "What code runs on the Worker Pool?" |
| Its default size is 4, and all event loops share it | libuv, Thread pool work scheduling |
| Messages are cloned with the structured clone algorithm | Worker threads, `port.postMessage()` |
| An `ArrayBuffer` that is not in the transfer list is copied; a transferred one cannot be used by the sender any more | Worker threads, `port.postMessage()` |
| A `SharedArrayBuffer` can be used from either thread | Worker threads, `port.postMessage()` |
| Shared memory can be updated by several threads at once, and needs atomic operations | MDN, SharedArrayBuffer |
| A function cannot be cloned | Worker threads, `new Worker()`, `workerData` |
| Splitting work over several cores is what makes it faster | Don't Block the Event Loop, "Offloading"; the four-report measurement above |
| Offloading costs communication: each side works on its own copy | Don't Block the Event Loop, "Offloading" |
| In practice, use a pool: creating a worker for each task can cost more than it gives | Worker threads, introduction |
| More CPU workers than cores: some cannot make progress | Don't Block the Event Loop, "Some suggestions for offloading" |
| 40 ms, 30 ms, 12 MB, the time to copy | Measured here |
| 1,940 ms | Event loop lesson |

## Sources opened
- [Node.js: Worker threads](https://nodejs.org/api/worker_threads.html)
- [Node.js: Don't Block the Event Loop (or the Worker Pool)](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
- [libuv: Thread pool work scheduling](https://docs.libuv.org/en/v1.x/threadpool.html)
- [MDN: SharedArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)
- [Node.js: `os.availableParallelism()`](https://nodejs.org/api/os.html#osavailableparallelism)
