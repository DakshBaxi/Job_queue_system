import express from "express"
import { JobQueue } from "./queue.js";
import { connectToRedis, enqueue, getJob, saveJob } from "./storage.js";
import { startReclaimer } from "./background.js";

const app = express();
connectToRedis()
startReclaimer(5000)
const queue = JobQueue(3)
app.listen(5000,()=>{
    console.log("Server is listnening on 5000")
})

app.post("/jobs", async (req, res) => {
  const id = crypto.randomUUID();

  const job = {
    id,
    type: "sleep",
    payload: { duration: 1000 },
    status: "pending",
    attempts: 0,
    maxAttempts: 2,
    error: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    runningAt: null,
    visibilityTimeout: 30000,
    workerToken:null
  };

  await saveJob(job);
  await enqueue(id);

  res.status(201).json({ id });
});

app.get("/jobs/:id", async (req, res) => {
  const job = await getJob(String(req.params.id));
  if (!job) return res.status(404).json({ error: "Not found" });
  res.json(job);
});

app.post("/jobs/start",async(req,res)=>{
   await queue.start();
    res.json("Queeue started")
})

function handleExit(signal) {
  console.log(`Received ${signal}`);

  queue.shutdown({ timeout: 30000 })
    .then(() => {
      console.log("Shutdown complete");
      process.exit(0);
    })
    .catch(err => {
      console.error("Forced shutdown:", err.message);
      process.exit(1);
    });
}

process.on("SIGTERM", handleExit);
process.on("SIGINT", handleExit);
