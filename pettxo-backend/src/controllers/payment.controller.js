// src/controller/payment.controller.js
const crypto = require("crypto");

const Booking = require("../models/Booking");

const { createInvoice } = require("../services/invoice.service");
const Invoice = require("../models/Invoice");

// ==========================================
// CREATE RAZORPAY ORDER
// ==========================================

const razorpay = require("../config/razorpay");

const createOrder = async (req, res) => {
  try {
    const { booking_id, amount } = req.body;
    console.log(req.body);
    // ==========================================
    // VALIDATION
    // ==========================================

    if (!booking_id || !amount) {
      return res.status(400).json({
        success: false,

        message: "booking_id and amount are required",
      });
    }

    // ==========================================
    // CREATE ORDER
    // ==========================================

    const options = {
      amount: amount * 100,

      currency: "INR",

      receipt: booking_id,

      notes: {
        booking_id,
      },
    };

    const order = await razorpay.orders.create(options);

    // ==========================================
    // RESPONSE
    // ==========================================

    res.status(200).json({
      success: true,

      order,
    });
  } catch (error) {
    console.log("CREATE ORDER ERROR:", error.message);
    console.log(error);

    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};
// ==========================================
// RAZORPAY WEBHOOK
// ==========================================

// const razorpayWebhook = async (req, res) => {
//   try {
//     // ==========================================
//     // VERIFY SIGNATURE
//     // ==========================================

//     const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

//     const signature = req.headers["x-razorpay-signature"];

//     const generatedSignature = crypto
//       .createHmac("sha256", webhookSecret)
//       .update(req.rawBody)
//       .digest("hex");

//     if (generatedSignature !== signature) {
//       return res.status(400).json({
//         success: false,

//         message: "Invalid signature",
//       });
//     }

//     // ==========================================
//     // EVENT
//     // ==========================================

//     const event = req.body.event;

//     // ==========================================
//     // PAYMENT CAPTURED
//     // ==========================================

//     if (event === "payment.captured") {
//       const payment = req.body.payload.payment.entity;

//       // ==========================================
//       // GET BOOKING
//       // ==========================================

//       const bookingId = payment.notes.booking_id;
//       console.log("BOOKING ID FROM WEBHOOK:", bookingId);

//       const allBookings = await Booking.find();

//       console.log("ALL BOOKINGS:", allBookings);
//       const booking = await Booking.findOne({
//         booking_id: bookingId,
//       });

//       if (!booking) {
//         return res.status(404).json({
//           success: false,

//           message: "Booking not found",
//         });
//       }

//       // ==========================================
//       // UPDATE BOOKING
//       //
//       booking.booking_status = "CONFIRMED";

//       booking.payment_method = payment.method || "";

//       booking.razorpay_payment_id = payment.id || "";

//       booking.razorpay_order_id = payment.order_id || "";

//       await booking.save();

//       console.log("BOOKING CONFIRMED");

//       // ==========================================
//       // GENERATE RECEIPT
//       // ==========================================

//       await createInvoice("receipt", {
//         booking_id: booking.booking_id,

//         pet_parent_id: booking.pet_parent_id,

//         provider_id: booking.provider_id,

//         service_name: booking.service_name,

//         pet_name: booking.pet_name,

//         booked_date: booking.booked_date,

//         booked_slot: booking.booked_slot,

//         gross_amount: booking.gross_amount,

//         email: booking.email,

//         payment_method: payment.method,

//         razorpay_payment_id: payment.id,
//       });

//       console.log("RECEIPT GENERATED");
//     }

//     // ==========================================
//     // SUCCESS RESPONSE
//     // ==========================================

//     return res.status(200).json({
//       success: true,
//     });
//   } catch (error) {
//     console.log("WEBHOOK ERROR:", error.message);

//     return res.status(500).json({
//       success: false,

//       message: error.message,
//     });
//   }
// };

// ==========================================
// RAZORPAY WEBHOOK
// ==========================================

const razorpayWebhook = async (req, res) => {
  try {
    // ==========================================
    // VERIFY SIGNATURE
    // ==========================================

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const signature = req.headers["x-razorpay-signature"];

    const generatedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.rawBody)
      .digest("hex");

    if (generatedSignature !== signature) {
      return res.status(400).json({
        success: false,

        message: "Invalid signature",
      });
    }

    // ==========================================
    // EVENT
    // ==========================================

    const event = req.body.event;

    // ==========================================
    // PAYMENT CAPTURED
    // ==========================================

    if (event === "payment.captured") {
      const payment = req.body.payload.payment.entity;

      // ==========================================
      // BOOKING ID
      // ==========================================

      const bookingId = payment.notes.booking_id;

      console.log("BOOKING ID:", bookingId);

      // ==========================================
      // FIND BOOKING
      // ==========================================

      const booking = await Booking.findOne({
        booking_id: bookingId,
      });

      if (!booking) {
        return res.status(404).json({
          success: false,

          message: "Booking not found",
        });
      }

      // ==========================================
      // AVOID DUPLICATE PROCESSING
      // ==========================================

      if (booking.booking_status === "CONFIRMED") {
        console.log("BOOKING ALREADY CONFIRMED");

        return res.status(200).json({
          success: true,
        });
      }

      // ==========================================
      // UPDATE BOOKING
      // ==========================================

      booking.booking_status = "CONFIRMED";

      booking.payment_method = payment.method || "";

      booking.razorpay_payment_id = payment.id || "";

      booking.razorpay_order_id = payment.order_id || "";

      await booking.save();

      console.log("BOOKING CONFIRMED");

      // ==========================================
      // CHECK EXISTING RECEIPT
      // ==========================================

      const existingReceipt = await Invoice.findOne({
        booking_id: booking.booking_id,

        type: "receipt",
      });

      // ==========================================
      // GENERATE RECEIPT
      // ==========================================

      if (!existingReceipt) {
        await createInvoice("receipt", {
          booking_id: booking.booking_id,

          pet_parent_id: booking.pet_parent_id,

          provider_id: booking.provider_id,

          service_name: booking.service_name,

          pet_name: booking.pet_name,

          booked_date: booking.booked_date,

          booked_slot: booking.booked_slot,

          gross_amount: booking.gross_amount,

          email: booking.email,

          payment_method: payment.method,

          razorpay_payment_id: payment.id,
        });

        console.log("RECEIPT GENERATED");
      } else {
        console.log("RECEIPT ALREADY EXISTS");
      }
    }

    // ==========================================
    // SUCCESS RESPONSE
    // ==========================================

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log("WEBHOOK ERROR:", error.message);

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  razorpayWebhook,
  createOrder,
};














