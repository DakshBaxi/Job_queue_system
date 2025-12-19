import { handler } from "./jobregistery.js";
import { client, dequeue, enqueue, getJob, saveJob } from "./storage.js";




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

  if (activeCount === 0) return;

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
    while (!shuttingDown&&activeCount < concurencyLimit) {
      const jobId = await dequeue();
      if (!jobId) break;

      const job = await getJob(jobId);
      if (!job) continue;
  //     if (job.status !== "pending") {
  //      continue;
  // }

      startJob(job);
    }
  } finally {
    scheduling = false;
  }
    }
    async function startJob(job) {
        const workerToken = crypto.randomUUID()
        activeCount++;
        job.status = "running";
        job.updatedAt = Date.now();
        job.runningAt = Date.now();
        job.workerToken = workerToken
        await saveJob(job);
        await client.sAdd("jobs:running", job.id);

        console.log(
            `[START] job=${job.id} active=${activeCount}`
        );
       
        try {
            const fn = handler[job.type]
            if (!fn) {
                throw new Error(`No handler found for type: ${job.type}`);
            }
             await fn(job.payload);
              const latest = await getJob(job.id);
    if (latest.workerToken !== workerToken) return;
            job.status="completed"
        } catch (error) {
             const latest = await getJob(job.id);
          if (latest.workerToken !== workerToken) return;
            job.error = error?.message ?? String(error);
            job.attempts++
            if (job.attempts >= job.maxAttempts) {
                job.status = "failed"
            } else {
                job.status = "pending"
                await enqueue(job.id)
            }
        } finally {
            const latest = await getJob(job.id);
             if (latest.workerToken === workerToken) {
             activeCount--;
            console.log(
                `[END] job=${job.id} active=${activeCount}`
            );
            job.workerToken=null;
            job.updatedAt = Date.now();
            await saveJob(job);
            await client.sRem("jobs:running", job.id);
             }
            if (!shuttingDown) {
    tryRun();
  } else if (activeCount === 0) {
    shutdownResolve();
  }
        }
    }
    // function list(){
    //     const keys  = client.KEYS

    // }
    return { start,shutdown }

}