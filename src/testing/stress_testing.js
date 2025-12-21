
import { connectToRedis } from "../db/storage.js";
import { JobQueue } from "../queue/queue.js";

const queue = JobQueue(3);

connectToRedis()

const randomJob = (id) => () =>
  new Promise((resolve, reject) => {
    const time = Math.floor(Math.random() * 2000) + 500;

    setTimeout(() => {
      if (Math.random() < 0.2) {
        reject(new Error("fail " + id));
      } else {
        resolve(id);
      }
    }, time);
  });

const TOTAL = 30;

for (let i = 0; i < TOTAL; i++) {
  queue.add(randomJob(i));
}
queue.start();
// setTimeout(() => {
// //   const jobs = queue.list();
//   console.log("Summary:");
//   console.log(
//     jobs.reduce((acc, j) => {
//       acc[j.status] = (acc[j.status] || 0) + 1;
//       return acc;
//     }, {})
//   );
// }, 10000);
