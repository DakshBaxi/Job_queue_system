import express from "express"
import crypto from "crypto"
import { client, connectToRedis, enqueue, getJob, saveJob } from "./db/storage.js";
import  {createJobSchema } from "./schemas/schema.js";
import { validate } from "./middleware/middleware.js";
import cors from "cors"



const app = express();
await connectToRedis()
app.use(express.json());
// const queue = JobQueue(3)
app.listen(5000, () => {
  console.log("Server is listnening on 5000")
})
app.use(cors())

app.post("/api/jobs",
  // validate(createJobSchema),
  async (req, res) => {
 
    const id = crypto.randomUUID();
 
    const userId = req.headers["x-user-id"]

    if(!userId){
      return res.status(401).json({ error: "Unauthorized" })
    }
    const job = {
      id,
      userId,
      type: req.body.type,
      payload: req.body.payload,
      status: "pending",
      attempts: 0,
      maxAttempts: 3,
      error: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      runningAt: null,
      visibilityTimeout: 30000,
      workerToken: null,
      cancelled: false
    };
    await client.zAdd("jobs:index", {
      score: job.createdAt,
      value: job.id
    });

    await saveJob(job);
    await enqueue(id);

    res.status(201).json({ id: id, status: job.status });
  });

app.get("/api/jobs/:id", async (req, res) => {
  const job = await getJob(req.params.id);
  const userId = req.headers["x-user-id"]
  if(job.userId !== userId){
    return res.status(403).json({ error: "Forbidden" })
  }
  if (!job) return res.status(404).json({ error: "Not found" });
  res.json({
    data: {
      id: job.id,
      type: job.type,
      payload: job.payload,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      cancelled: job.cancelled
    }
  });

});

app.get("/api/jobs", async (req, res) => {
  const status = req.query.status;
  const offset = Number(req.query.offset ?? 0);
  const limit = Number(req.query.limit ?? 20);
  const userId = req.headers["x-user-id"]
  if(!userId){
    return res.status(401).json({ error: "Unauthorized" })
  }
  const validStatuses = ["pending", "running", "completed", "failed"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      error: "Invalid status filter"
    });
  }

  const ids = await client.zRange(
    "jobs:index",
    offset,
    offset + limit - 1,
    { REV: true }
  );

  const jobs = [];

  for (const id of ids) {
    const job = await getJob(id);
    if (!job) continue;
    if (status && job.status !== status) continue;
    if(job.userId !== userId){
      continue;
    }
    jobs.push({
      id: job.id,
      type: job.type,
      status: job.status,
      attempts: job.attempts,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt
    });
  }

  res.json({
    items: jobs,
    meta: {
      offset,
      limit
    }
  });
});


app.get("/api/stats", async (req, res) => {
  const ids = await client.zRange("jobs:index", 0, -1);
  const userId = req.headers["x-user-id"]
  if(!userId){
    return res.status(401).json({ error: "Unauthorized" })
  }
  const stats = {
    pending: 0,
    running: 0,
    completed: 0,
    failed: 0
  };

  for (const id of ids) {
    const job = await getJob(id);
    if (!job) continue;
    if(job.userId !== userId){
      continue;
    }
    stats[job.status]++;
  }

  res.json(stats);
});


app.post("/api/jobs/:id/retry", async (req, res) => {
  const job = await getJob(req.params.id);
  const userId = req.headers["x-user-id"]
  if(!userId){
    return res.status(401).json({ error: "Unauthorized" })
  }
  if(job.userId !== userId){
    return res.status(403).json({ error: "Forbidden" })
  }
  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }

  if (job.status !== "failed") {
    return res.status(409).json({
      error: "Only failed jobs can be retried"
    });
  }

  job.status = "pending";
  job.attempts = 0;
  job.error = null;
  job.runningAt = null;
  job.workerToken = null;
  job.updatedAt = Date.now();

  await saveJob(job);
  await enqueue(job.id);

  res.json({
    id: job.id,
    status: job.status
  });
});

app.post("/api/jobs/:id/cancel", async (req, res) => {
  const job = await getJob(req.params.id);
  const userId = req.headers["x-user-id"]
  if(!userId){
    return res.status(401).json({ error: "Unauthorized" })
  }
  if(job.userId !== userId){
    return res.status(403).json({ error: "Forbidden" })
  }
  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }

  if (job.status === "completed" || job.status === "failed") {
    return res.status(409).json({
      error: "Cannot cancel finished job"
    });
  }

  job.cancelled = true;
  job.status = "cancelled";
  job.updatedAt = Date.now();

  await saveJob(job);

  res.json({
    id: job.id,
    status: job.status
  });
});



// app.post("/api/jobs/start",async(req,res)=>{
//    queue.start()
//   res.json("Queue started")
// })


