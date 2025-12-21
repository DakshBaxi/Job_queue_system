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
             job.status === "running" &&   now - job.runningAt > job.visibilityTimeout
            ) {
                job.attempts++;
                job.error = "Visibility timeout exceeded";
                job.updatedAt = now;
                if (job.attempts >= job.maxAttempts) {
                    job.status = "failed";
                    await client.sRem("jobs:running", jobId);
                } else {
                    job.status = "pending";
                    job.runningAt = null;
                    await enqueue(job.id);
                    await client.sRem("jobs:running", jobId);
                }

                await saveJob(job);
            }

        }
    }, interval)
} 