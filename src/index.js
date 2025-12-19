import express from "express"
import { JobQueue } from "./queue.js";
import { connectToRedis, enqueue, getJob, saveJob } from "./storage.js";
import { startReclaimer } from "./background.js";

const app = express();
await connectToRedis()
app.use(express.json());
const queue = JobQueue(3)
app.listen(5000,()=>{
    console.log("Server is listnening on 5000")
})

app.post("/jobs", async (req, res) => {
  const id = crypto.randomUUID();

  const job = {
    id,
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
    workerToken:null
  };

  await saveJob(job);
  await enqueue(id);

  res.status(201).json({ id });
});

app.get("/jobs/:id", async (req, res) => {
  const job = await getJob(req.params.id);
  if (!job) return res.status(404).json({ error: "Not found" });
  res.json(job);
});



app.post("/jobs/start",async(req,res)=>{
   queue.start()
  res.json("Queue started")
})
