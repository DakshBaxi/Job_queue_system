
import {createClient} from "redis"

export const client  = createClient({
   url: process.env.REDIS_URL || "redis://localhost:6379"
})

client.on('error',(err)=>{console.log(err)})

export async function connectToRedis(){
    await client.connect()
    console.log("Connected to redis")
}

export async function saveJob(job) {
  await client.set(job.id, JSON.stringify(job));
}

export async function dequeue(){
    const result = await client.brPop("queue-pending",0)
     return result?.element ?? null;
} 
export async function enqueue(id){
    return await client.lPush("queue-pending",id)
}

export async function getJob(id) {
  const data = await client.get(id);
  return data ? JSON.parse(data) : null;
}