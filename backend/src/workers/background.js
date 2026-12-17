import { client, enqueue, getJob, saveJob } from "../db/storage.js"

export function startReclaimer(interval) {
    setInterval(async () => {
        const runningJobs = await client.sMembers("jobs:running");
        const now = Date.now()
        for (const jobId of runningJobs) {
            const job = await getJob(jobId)
            if (!job) {
                await client.sRem("jobs:running", jobId)
                continue
            }

            if (
                job.status === "running" && now - job.runningAt > job.visibilityTimeout
            ) {
                // CHANGED: only the worker that removes it may requeue it
                if (await client.sRem("jobs:running", jobId) === 0) continue;

                job.attempts++;
                job.error = "Visibility timeout exceeded";
                job.updatedAt = now;
                if (job.attempts >= job.maxAttempts) {
                    job.status = "failed";
                } else {
                    job.status = "pending";
                    job.runningAt = null;
                }

                // CHANGED: save first, then enqueue
                await saveJob(job);
                if (job.status === "pending") await enqueue(job.id);
            }
        }
    }, interval)
}