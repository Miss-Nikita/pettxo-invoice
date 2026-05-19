const express = require("express");

const router = express.Router();

const {
  createOrder,
  razorpayWebhook,
} = require("../controllers/payment.controller");

// ==========================================
// CREATE ORDER
// ==========================================

router.post("/create-order", createOrder);

// ==========================================
// WEBHOOK
// ==========================================

router.post("/webhook", razorpayWebhook);

module.exports = router;
