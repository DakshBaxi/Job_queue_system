
import {createClient} from "redis"

export const client  = createClient()

client.on('error',(err)=>{console.log(err)})

export async function connectToRedis(){
    await client.connect()
    console.log("Connected to redis")
}

export async function saveJob(job) {
  await client.set(job.id, JSON.stringify(job));
}

export async function dequeue(){
    return await client.rPop("queue-pending")
} 
export async function enqueue(id){
    return await client.lPush("queue-pending",id)
}

export async function getJob(id) {
  const data = await client.get(id);
  return data ? JSON.parse(data) : null;
}