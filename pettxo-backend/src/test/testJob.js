// src/test/testJob.js
const invoiceQueue = require("../queues/invoice.queue");

// Example booking data — minimal for test
const bookingData = {
  booking_id: "BK12345678",
  pet_parent_id: "PP12345678",
  provider_id: "PR12345678",
  gross_amount: 1000,
  platform_fee: 150,
  provider_name: "Test Provider",
  pet_parent_name: "Test Parent",
  service_name: "Grooming",
  pet_name: "Buddy",
  booked_date: "2026-05-18",
  booked_slot: "10:00 AM - 11:00 AM",
  email: "test@example.com",
  bank_account_last4: "1234",
  tds_amount: 0,
  tds_applicable: false,
  provider_payout: 850,
};

async function runTestJob() {
  try {
    const job = await invoiceQueue.add(
      "generateReceipt",
      {
        type: "receipt",
        invoiceData: bookingData,
      },
      {
        attempts: 3,
        backoff: { type: "fixed", delay: 5000 }, // 5 sec retry
      },
    );

    console.log("Test job enqueued with ID:", job.id);
    process.exit(0);
  } catch (err) {
    console.error("Error enqueueing test job:", err);
    process.exit(1);
  }
}

runTestJob();
