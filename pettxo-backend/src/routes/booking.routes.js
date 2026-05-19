// Booking Route
const express = require("express");
const router = express.Router();

const {
  createBooking,
  updateBookingStatus,
  raiseDispute,
  resolveDisputeProviderWin,
  resolveDisputeRefund
} = require("../controllers/booking.controller");

// CREATE BOOKING
router.post("/", createBooking);

// UPDATE STATUS
router.patch("/:id/status", updateBookingStatus);

// DISPUTE
router.post("/:id/dispute", raiseDispute);

// PROVIDER WIN
router.post("/admin/dispute/provider-win/:id", resolveDisputeProviderWin);

// PARENT REFUND
router.post("/admin/dispute/refund/:id", resolveDisputeRefund);

router.get("/test-mail", async (req, res) => {
  const sendInvoiceEmail = require("../utils/sendInvoiceEmail");

  await sendInvoiceEmail({
    to: "YOUR_EMAIL@gmail.com",
    subject: "Test Mail",
    text: "Mail working",
    pdfPath: "./src/pdf/invoice.pdf",
  });
  res.send("Mail Sent");
});

module.exports = router;
