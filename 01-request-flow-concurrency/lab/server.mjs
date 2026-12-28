import { createServer } from "node:http";
import { Worker } from "node:worker_threads";

const PORT = process.env.PORT || 3000;
const POOL_SIZE = 1;
const workerFile = new URL("./reporter-worker.mjs", import.meta.url);

const waitingJobs = [];
const idleWorkers = [];
let workerCount = 0;

// Adds a job to the queue. The promise settles when a worker finishes it.
function runReport(input) {
  return new Promise((resolve, reject) => {
    waitingJobs.push({ input, resolve, reject });
    runNextJob();
  });
}

function runNextJob() {
  if (waitingJobs.length === 0) return;

  const worker = getFreeWorker();
  if (!worker) return; // all workers are busy, so the job keeps waiting

  const job = waitingJobs.shift();
  worker.currentJob = job;
  worker.postMessage(job.input);
}

function getFreeWorker() {
  if (idleWorkers.length > 0) return idleWorkers.pop();
  if (workerCount < POOL_SIZE) return startWorker();

  return null;
}

function startWorker() {
  const worker = new Worker(workerFile);
  workerCount++;

  worker.on("message", (report) => finishJob(worker, report));
  worker.on("error", (err) => failJob(worker, err));
  worker.on("exit", (code) => removeWorker(worker, code));

  return worker;
}

function finishJob(worker, report) {
  worker.currentJob.resolve(report);
  worker.currentJob = null;

  idleWorkers.push(worker);
  runNextJob();
}

function failJob(worker, err) {
  if (!worker.currentJob) return;

  worker.currentJob.reject(err);
  worker.currentJob = null;
}

// Node stops a worker after an error. The next job starts a new one.
function removeWorker(worker, code) {
  failJob(worker, new Error(`Worker exited with code ${code}`));
  workerCount--;

  const index = idleWorkers.indexOf(worker);
  if (index !== -1) idleWorkers.splice(index, 1);

  runNextJob();
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain" });
  res.end(text);
}

async function handleReport(res) {
  try {
    const report = await runReport({ durationMs: 5000 });
    sendText(res, 200, report);
  } catch (err) {
    console.error("Worker error:", err);
    sendText(res, 500, "Internal Server Error");
  }
}

const server = createServer((req, res) => {
  if (req.url === "/report") return handleReport(res);
  if (req.url === "/order") return sendText(res, 200, "order 42");

  sendText(res, 404, "Not found");
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
