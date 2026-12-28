# System design study

Short narrated video lessons about backend and system design. Each lesson has practice questions, sources, and sometimes a lab.

## Topics

| Folder | Topic | Lessons |
|---|---|---|
| `01-request-flow-concurrency` | Request flow and concurrency | DNS, TCP, TLS, HTTP, load balancers, the event loop, worker threads |
| `02-transactions-locking` | Transactions and locking | Transactions, ACID, isolation levels, locking |
| `03-scaling` | Scaling | Vertical and horizontal scaling, sessions, caching, autoscaling, scaling the database |
| `04-dns-high-availability` | DNS high availability | Single points of failure, health checks and failover, multi-DNS, anycast, CDN |
| `06-saga` | Saga | Compensation, choreography and orchestration, idempotency and outbox |

## How to use it

The lessons are web pages, so open them on your computer:

1. Clone the repository. The videos make it large, close to 1 GB.
2. Open `index.html` in a browser.
3. Choose a topic, watch the video, then answer the practice questions. Your answers are saved in your browser.

## What is in a lesson

- `lessons/000N-<name>.html`: the practice questions
- `lessons/<name>/video.html`: the player, with chapters and key terms
- `lessons/<name>/content.md`: the content, with the source of each claim
- `lessons/<name>/script.json` and `scenes.tsx`: the narration and the animation code ([Remotion](https://www.remotion.dev))
- `RESOURCES.md` in each topic: every source that was used

The lessons were made with the help of AI and checked against the sources listed. If you find a mistake, please open an issue.
