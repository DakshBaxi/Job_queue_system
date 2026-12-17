import crypto from 'crypto';
import { handler } from "./jobregistery.js";
import { client, blockingClient, dequeue, enqueue, getJob, saveJob } from "../db/storage.js";




export function JobQueue(concurencyLimit) {
  let activeCount = 0
  let scheduling = false;
  let shuttingDown = false;
  let shutdownResolve;
  const shutdownPromise = new Promise(res => {
    shutdownResolve = res;
  });

  async function shutdown({ timeout = 30000 } = {}) {
    console.log("Graceful shutdown initiated");
    shuttingDown = true;

   
    try {
      await blockingClient.disconnect();
    } catch (e) {
      console.log("Error disconnecting blocking client", e);
    }

    if (activeCount === 0) {
      await client.quit();
      return;
    }

    await Promise.race([
      shutdownPromise,
      new Promise((_, rej) =>
        setTimeout(() => rej(new Error("Shutdown timeout")), timeout)
      )
    ]);
    await client.quit();
  }

  async function start() {
    if (shuttingDown) return;
    await tryRun()
  }
  async function tryRun() {
    if (scheduling) return;
    scheduling = true;
    try {
      while (!shuttingDown && activeCount < concurencyLimit) {
        const jobId = await dequeue();
        if (!jobId) break;

        const job = await getJob(jobId);
        if (!job) continue;

        startJob(job);
      }
    } finally {
      scheduling = false;
    }
  }
    async function startJob(job) {
    if (job.cancelled || job.status === "cancelled") {
      return;
    }

    // Increment before async ops to reserve the slot, but handle failure
    activeCount++;
    let heartbeat; // CHANGED

    try {
      const workerToken = crypto.randomUUID();
      job.status = "running";
      job.updatedAt = Date.now();
      job.runningAt = Date.now();
      job.workerToken = workerToken
      await saveJob(job);
      await client.sAdd("jobs:running", job.id);

      // CHANGED: every 10 seconds, show that this worker is still alive
      heartbeat = setInterval(() => {
        job.runningAt = Date.now();
        saveJob(job).catch(console.error);
      }, 10000);

      console.log(
        `[START] job=${job.id} active=${activeCount}`
      );

      const fn = handler[job.type]
      if (!fn) {
        throw new Error(`No handler found for type: ${job.type}`);
      }
      await fn(job.payload);

      job.status = "completed"
    } catch (error) {
      if (!job) {
        // Should not happen, but safe guard
        activeCount--;
        return;
      }
      console.error(`Job ${job.id} failed:`, error);
      job.error = error?.message ?? String(error);
      job.attempts++
      if (job.attempts >= job.maxAttempts) {
        job.status = "failed"
      } else {
        job.status = "pending" // CHANGED: enqueue removed from here
      }
    } finally {
      clearInterval(heartbeat); // CHANGED
      activeCount--;
      console.log(
        `[END] job=${job.id} active=${activeCount}`
      );
      if (job) {
        try {
          job.workerToken = null;
          job.updatedAt = Date.now();
          await saveJob(job);
          await client.sRem("jobs:running", job.id);
          if (job.status === "pending") await enqueue(job.id); // CHANGED: save first, then enqueue
        } catch (e) {
          console.error("Failed to update job status after execution", e);
        }
      }

      if (!shuttingDown) {
        tryRun();
      } else if (activeCount === 0) {
        shutdownResolve();
      }
    }
  }
  return { start, shutdown }
}