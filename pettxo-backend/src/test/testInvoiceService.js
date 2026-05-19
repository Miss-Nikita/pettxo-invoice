const mongoose = require("mongoose");
const { createInvoice } = require("../services/invoice.service");

async function testInvoiceService() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/pettxo");
    console.log("MongoDB Connected");

    // RECEIPT INVOICE

    const receiptInvoice = await createInvoice("receipt", {
      booking_id: "BK1001",
      pet_parent_id: "USER001",
      service_name: "Dog Grooming",
      pet_name: "Bruno",
      booked_slot: "10:00 AM - 11:00 AM",
      booked_date: "2026-05-07",
      gross_amount: 1000,
      payment_method: "UPI",
    });

    console.log("Receipt Invoice Created:");

    console.log(receiptInvoice.document_number);

    // EARNINGS INVOICE

    const earningsInvoice = await createInvoice("earnings", {
      booking_id: "BK1001",
      provider_id: "PROVIDER001",
      service_name: "Dog Grooming",
      pet_name: "Bruno",
      booked_slot: "10:00 AM - 11:00 AM",
      booked_date: "2026-05-07",
      gross_amount: 1000,
      platform_fee: 100,
      tds_amount: 90,
      provider_payout: 810,
    });

    console.log("Earnings Invoice Created:");

    console.log(earningsInvoice.document_number);

    process.exit();
  } catch (error) {
    console.log(error);
  }
}

testInvoiceService();
