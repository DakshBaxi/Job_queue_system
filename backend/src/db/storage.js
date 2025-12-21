
import { createClient } from "redis"

export const client = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
})
export const blockingClient = client.duplicate();

client.on('error', (err) => { console.log(err) })
blockingClient.on('error', (err) => { console.log(err) })

export async function connectToRedis() {
  await client.connect()
  await blockingClient.connect()
  console.log("Connected to redis")
}

export async function saveJob(job) {
  await client.set(job.id, JSON.stringify(job));
}

export async function dequeue() {
  try {
    const result = await blockingClient.brPop("queue-pending", 0)
    return result?.element ?? null;
  } catch (error) {
    return null;
  }
}

export async function enqueue(id) {
  return await client.lPush("queue-pending", id)
}

export async function getJob(id) {
  const data = await client.get(id);
  return data ? JSON.parse(data) : null;
}