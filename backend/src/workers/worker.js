
import { client, connectToRedis } from "../db/storage.js";
import { startReclaimer } from "./background.js";
import { JobQueue } from "../queue/queue.js";

const concurrency = Number(process.env.CONCURRENCY || 3);

await connectToRedis();

const queue = JobQueue(concurrency);
queue.start();

startReclaimer({ interval: 5000 });

console.log("Worker started with concurrency:", concurrency);

// graceful shutdown
const shutdown = async (signal) => {
  console.log(`Worker received ${signal}`);
  await queue.shutdown({ timeout: 30000 });
  
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
