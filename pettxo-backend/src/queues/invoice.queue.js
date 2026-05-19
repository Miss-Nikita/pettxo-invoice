// // src/services/booking.service.js OR wherever you confirm bookings
// const invoiceQueue = require("../queues/invoice.queue");

// // Function that confirms booking
// async function confirmBooking(bookingData) {
//   // ... your existing booking confirmation logic
//   bookingData.status = "CONFIRMED";
//   await saveBooking(bookingData);

//   // 🔥 Enqueue invoice job instead of direct generation
//   await invoiceQueue.add(
//     "generateReceipt",
//     {
//       type: "receipt",
//       invoiceData: bookingData, // full booking info needed by worker
//     },
//     {
//       attempts: 3, // retry 3 times on failure
//       backoff: { type: "fixed", delay: 5000 }, // wait 5 sec between retries
//     },
//   );

//   return bookingData;
// }

// module.exports = { confirmBooking };

// src/queues/invoice.queue.js
const { Queue } = require("bullmq");

const connection = {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  tls: {},
};

const invoiceQueue = new Queue("invoiceQueue", { connection });

module.exports = invoiceQueue;
