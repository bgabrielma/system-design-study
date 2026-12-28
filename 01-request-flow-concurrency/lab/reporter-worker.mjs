import { parentPort } from "node:worker_threads";

function createReport({ durationMs }) {
  const startTime = Date.now();

  // Mocked long-running report generation
  while (Date.now() - startTime < durationMs) {
    // Busy wait
  }

  return "Report done.\n";
}

// Runs once per task. The listener keeps the worker alive between tasks.
parentPort.on("message", (task) => {
  parentPort.postMessage(createReport(task));
});
