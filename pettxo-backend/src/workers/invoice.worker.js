// const { Worker } = require("bullmq");
// const { createInvoice } = require("../services/invoice.service");
// const connection = {
//   host: "127.0.0.1", // Redis host
//   port: 6379, // Redis default port
// };

// const worker = new Worker(
//   "invoiceQueue",
//   async (job) => {
//     const { type, invoiceData } = job.data;
//     console.log("PROCESSING INVOICE JOB");
//     await createInvoice(type, invoiceData);
//   },
//   {connection,},
// );

// worker.on("completed", (job) => {
//   console.log(`JOB COMPLETED: ${job.id}`);
// });

// worker.on("failed", (job, err) => {
//   console.log(`JOB FAILED: ${job.id}`);
//   console.log(err.message);
// });

// console.log("INVOICE WORKER STARTED");


// src/workers/invoice.worker.js
const { Worker } = require("bullmq");
const { createInvoice } = require("../services/invoice.service");


const connection = {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD,
    tls: {},
  };

const worker = new Worker(
  "invoiceQueue",
  async (job) => {
    const { type, invoiceData } = job.data;
    console.log("PROCESSING INVOICE JOB");
    await createInvoice(type, invoiceData);
  },
  { connection }
);

worker.on("completed", (job) => console.log(`JOB COMPLETED: ${job.id}`));
worker.on("failed", (job, err) => {
  console.log(`JOB FAILED: ${job.id}`);
  console.log(err.message);
});

console.log("INVOICE WORKER STARTED");