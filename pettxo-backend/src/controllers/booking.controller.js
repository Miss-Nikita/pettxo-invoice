// src/controllers/booking.controller.js
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const Invoice = require("../models/Invoice");
const { createInvoice } = require("../services/invoice.service");
const checkAndApplyTDS = require("../utils/checkAndApplyTDS");
const {
  handleInvoiceGeneration,
} = require("../services/invoiceTrigger.service");
const validateBookingTransition = require("../constants/validateBookingTransition");
const invoiceQueue = require("../queues/invoice.queue");

// ==========================================
// CREATE BOOKING
// ==========================================

const createBooking = async (req, res) => {
  try {
    const booking = await Booking.create({
      booking_id: req.body.booking_id,
      pet_parent_id: req.body.pet_parent_id,
      provider_id: req.body.provider_id,
      service_name: req.body.service_name,
      pet_name: req.body.pet_name,
      booked_date: req.body.booked_date,
      booked_slot: req.body.booked_slot,
      gross_amount: req.body.gross_amount,
      email: req.body.email,
      payment_method: req.body.payment_method || "upi",
      razorpay_payment_id: req.body.razorpay_payment_id || `pay_${Date.now()}`,
      // booking_status: req.body.booking_status || "PENDING",
      booking_status: req.body.booking_status || "REQUESTED",
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE BOOKING STATUS
// ==========================================

const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // // ==========================================
    // // UPDATE STATUS
    // // ==========================================

    // booking.booking_status = req.body.booking_status;
    // await booking.save();
    // console.log("BOOKING STATUS UPDATED:", booking.booking_status);
    // ==========================================
    // UPDATE STATUS
    // ==========================================
    const newStatus = req.body.booking_status;

    // ==========================================
    // VALIDATE STATUS TRANSITION
    // ==========================================

    const isValidTransition = validateBookingTransition(
      booking.booking_status,
      newStatus,
    );

    if (!isValidTransition) {
      return res.status(400).json({
        success: false,

        message: `Invalid status transition: ${booking.booking_status} -> ${newStatus}`,
      });
    }

    // ==========================================
    // UPDATE STATUS
    // ==========================================

    booking.booking_status = newStatus;
    await booking.save();
    console.log("BOOKING STATUS UPDATED:", booking.booking_status);

    // ==========================================
    // AUTO INVOICE GENERATION
    // ==========================================

    await handleInvoiceGeneration(booking._id, booking.booking_status);

    // ==========================================
    // RECEIPT GENERATION
    // ON CONFIRMED
    // ==========================================

    // if (booking.booking_status === "CONFIRMED") {
    //   const existingReceipt = await Invoice.findOne({
    //     booking_id: booking.booking_id,
    //     type: "receipt",
    //   });

    //   if (!existingReceipt) {
    //     // await createInvoice("receipt", {
    //     //   booking_id: booking.booking_id,
    //     //   pet_parent_id: booking.pet_parent_id,
    //     //   provider_id: booking.provider_id,
    //     //   service_name: booking.service_name,
    //     //   pet_name: booking.pet_name,
    //     //   booked_date: booking.booked_date,
    //     //   booked_slot: booking.booked_slot,
    //     //   gross_amount: booking.gross_amount,
    //     //   email: booking.email,
    //     //   payment_method: booking.payment_method,
    //     //   razorpay_payment_id: booking.razorpay_payment_id,
    //     // });
    //     // console.log("RECEIPT GENERATED");
    //     // ==========================================
    //     // AUTO GENERATE RECEIPT
    //     // ==========================================

    //     await createInvoice("receipt", {
    //       booking_id: booking._id,
    //       pet_parent_id: booking.pet_parent_id,
    //       provider_id: booking.provider_id,
    //       gross_amount: booking.gross_amount,
    //       payment_method: booking.payment_method,
    //       razorpay_payment_id: booking.razorpay_payment_id,
    //       service_name: booking.service_name,
    //       pet_name: booking.pet_name,
    //       booked_date: booking.booked_date,
    //       booked_slot: booking.booked_slot,
    //       email: booking.email,
    //     });
    //     console.log("RECEIPT GENERATED");
    //   } else {
    //     console.log("RECEIPT ALREADY EXISTS");
    //   }
    // }

    // ==========================================
    // EARNINGS GENERATION
    // ON COMPLETED_FINAL
    // ==========================================

    if (booking.booking_status === "COMPLETED_FINAL") {
      const existingEarnings = await Invoice.findOne({
        booking_id: booking.booking_id,

        type: "earnings",
      });

      if (!existingEarnings) {
        // ==========================================
        // PLATFORM FEE (15%)
        // ==========================================

        const platformFee = Math.round(booking.gross_amount * 0.15);
        // ==========================================
        // PROVIDER PAYOUT
        // BEFORE TDS
        // ==========================================
        const grossAmount = booking.gross_amount;

        // const payoutBeforeTDS = booking.gross_amount - platformFee;
        const payoutBeforeTDS = grossAmount - platformFee;
        // ==========================================
        // GET PROVIDER
        // ==========================================

        const provider = await Provider.findOne({
          provider_id: booking.provider_id,
        });

        if (!provider) {
          throw new Error("Provider not found");
        }

        // ==========================================
        // APPLY TDS
        // ==========================================

        //   const tdsResult = await checkAndApplyTDS(provider._id, payoutBeforeTDS);

        //   // ==========================================
        //   // CREATE EARNINGS INVOICE
        //   // ==========================================

        //   await createInvoice("earnings", {
        //     booking_id: booking.booking_id,
        //     pet_parent_id: booking.pet_parent_id,
        //     provider_id: booking.provider_id,
        //     gross_amount: booking.gross_amount,
        //     platform_fee: platformFee,
        //     provider_payout: tdsResult.provider_payout,
        //     tds_amount: tdsResult.tds_amount,
        //     tds_applicable: tdsResult.tds_applicable,
        //     service_name: booking.service_name,
        //     pet_name: booking.pet_name,
        //     booked_date: booking.booked_date,
        //     booked_slot: booking.booked_slot,
        //     email: booking.email,
        //     bank_account_last4: provider?.bank_account_last4 || "0000",
        //   });

        //   console.log("EARNINGS INVOICE GENERATED");
        // } else {
        //   console.log("EARNINGS INVOICE ALREADY EXISTS");
        // ==========================================
        // APPLY TDS
        // ==========================================

        // const tdsResult = await checkAndApplyTDS(provider._id, payoutBeforeTDS);
        // const tdsResult = await checkAndApplyTDS(
        //   booking.provider_id,
        //   payoutBeforeTDS,
        // );
        const tdsResult = await checkAndApplyTDS(provider._id, payoutBeforeTDS);
        // ==========================================
        // CREATE EARNINGS INVOICE
        // ==========================================

        // await createInvoice("earnings", {
        //   booking_id: booking.booking_id,
        //   pet_parent_id: booking.pet_parent_id,
        //   provider_id: booking.provider_id,
        //   gross_amount: booking.gross_amount,
        //   platform_fee: platformFee,
        //   // provider_payout: tdsResult.provider_payout,
        //   // tds_amount: tdsResult.tds_amount,
        //   // tds_applicable: tdsResult.tds_applicable,
        //   tds_amount: tdsResult.tds_amount,
        //   tds_applicable: tdsResult.tds_applicable,
        //   provider_payout: tdsResult.provider_payout,
        //   // ==========================================
        //   // EXTRA METADATA
        //   // ==========================================

        //   provider_name: provider.provider_name || "Unknown Provider",
        //   pet_parent_name: booking.pet_parent_name || "Pet Parent",
        //   service_name: booking.service_name,
        //   pet_name: booking.pet_name,
        //   booked_date: booking.booked_date,
        //   booked_slot: booking.booked_slot,
        //   email: booking.email,
        //   bank_account_last4: provider?.bank_account_last4 || "0000",
        // });

        await invoiceQueue.add(
          "generateEarnings",

          {
            type: "earnings",

            invoiceData: {
              booking_id: booking.booking_id,
              pet_parent_id: booking.pet_parent_id,
              provider_id: booking.provider_id,
              gross_amount: booking.gross_amount,
              platform_fee: platformFee,
              tds_amount: tdsResult.tds_amount,
              tds_applicable: tdsResult.tds_applicable,
              provider_payout: tdsResult.provider_payout,
              provider_name: provider.provider_name || "Unknown Provider",
              pet_parent_name: booking.pet_parent_name || "Pet Parent",
              service_name: booking.service_name,
              pet_name: booking.pet_name,
              booked_date: booking.booked_date,
              booked_slot: booking.booked_slot,
              email: booking.email,
              bank_account_last4: provider?.bank_account_last4 || "0000",
            },
          },

          {
            attempts: 3,
            backoff: {
              type: "fixed",
              delay: 5000,
            },
          },
        );
      }
    }

    // ==========================================
    // RESPONSE
    // ==========================================

    res.status(200).json({
      success: true,
      message: "Booking status updated",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// RAISE DISPUTE
// ==========================================

const raiseDispute = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    booking.booking_status = "DISPUTED";
    booking.dispute_status = "open";
    booking.dispute_reason = req.body.reason;
    await booking.save();
    res.status(200).json({
      success: true,
      message: "Dispute raised successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================================
// PROVIDER WINS DISPUTE
// ==========================================

const resolveDisputeProviderWin = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,

        message: "Booking not found",
      });
    }

    booking.dispute_status = "resolved_provider";
    booking.booking_status = "COMPLETED_FINAL";
    await booking.save();

    // ==========================================
    // GENERATE EARNINGS
    // ==========================================

    await handleInvoiceGeneration(booking._id, "COMPLETED_FINAL");

    res.status(200).json({
      success: true,

      message: "Dispute resolved in provider favor",

      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};
// ==========================================
// PARENT REFUND
// ==========================================

const resolveDisputeRefund = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,

        message: "Booking not found",
      });
    }

    booking.dispute_status = "resolved_parent";

    booking.booking_status = "CANCELLED";

    booking.refund_amount = booking.gross_amount;

    await booking.save();

    res.status(200).json({
      success: true,

      message: "Refund processed successfully",

      refund_amount: booking.refund_amount,

      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};
// ==========================================
// GET ALL BOOKINGS
// ==========================================

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET SINGLE BOOKING
// ==========================================

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE BOOKING
// ==========================================

const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    await Booking.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  createBooking,
  updateBookingStatus,
  raiseDispute,
  resolveDisputeProviderWin,
  resolveDisputeRefund,
  getAllBookings,
  getBookingById,
  deleteBooking,
};
