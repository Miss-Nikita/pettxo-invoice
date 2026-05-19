// src/test/testBuildInvoice.js

const buildInvoiceData = require("../utils/buildInvoiceData");


// Dummy booking data
const booking = {

  _id: "BK12345",

  pet_parent_name: "Nikita",

  provider_name: "Rahul",

  business_name: "Rahul Pet Care",

  service_name: "Dog Grooming",

  pet_name: "Bruno",

  booked_date: "2026-05-07",

  booked_slot: "10 AM - 11 AM",

  gross_amount: 1000,

  payment_method: "UPI",

  razorpay_payment_id: "pay_123",

  confirmed_at: "2026-05-07",

  completed_at: "2026-05-08",

  platform_commission: 150,

  bank_account_last4: "4521",
  pet_parent_id: "USER123",

provider_id: "PROVIDER123",
};


// Dummy TDS result
const tdsResult = {

  tds_applicable: true,

  tds_amount: 10,

  provider_payout: 840
};


// Run function
const result = buildInvoiceData(
  "earnings",
  booking,
  tdsResult,
  "PX-E-20260507-00001"
);


// Print result
console.log(result);