// src/models/Booking.js
const mongoose = require("mongoose");
const BOOKING_STATUS = require("../constants/bookingStatus");

const bookingSchema = new mongoose.Schema(
  {
    booking_id: {
      type: String,
      required: true,
      unique: true,
    },

    pet_parent_id: {
      type: String,
      required: true,
    },

    provider_id: {
      type: String,
      required: true,
    },

    service_name: {
      type: String,
      required: true,
    },

    pet_name: {
      type: String,
      required: true,
    },

    booked_date: {
      type: Date,
      required: true,
    },

    booked_slot: {
      type: String,
      required: true,
    },

    gross_amount: {
      type: Number,
      required: true,
    },

    payment_method: {
      type: String,
      default: "",
    },

    razorpay_payment_id: {
      type: String,
      default: "",
    },

    razorpay_order_id: {
      type: String,
      default: "",
    },

    platform_commission: {
      type: Number,
      default: 0,
    },

    provider_payout: {
      type: Number,
      default: 0,
    },

    tds_amount: {
      type: Number,
      default: 0,
    },

    tds_applicable: {
      type: Boolean,
      default: false,
    },
    // ✅ EMAIL FIELD
    email: {
      type: String,
      required: true,
    },

    // booking_status: {
    //   type: String,

    //   enum: [
    //     "REQUESTED",
    //     "CONFIRMED",
    //     "IN_PROGRESS",
    //     "COMPLETED_PENDING_REVIEW",
    //     "COMPLETED_FINAL",
    //     "DISPUTED",
    //     "CANCELLED",
    //   ],

    //   default: "REQUESTED",
    // },
    booking_status: {
      type: String,

      enum: Object.values(BOOKING_STATUS),

      default: BOOKING_STATUS.REQUESTED,
    },
    dispute_reason: {
      type: String,
    },

    dispute_status: {
      type: String,

      enum: ["none", "open", "resolved_provider", "resolved_parent"],

      default: "none",
    },

    refund_amount: {
      type: Number,

      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Booking", bookingSchema);
