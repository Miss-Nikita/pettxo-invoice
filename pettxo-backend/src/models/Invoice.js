const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    document_number: {
      type: String,
      required: true,
      unique: true,
    },

    type: {
      type: String,
      enum: ["receipt", "earnings"],
      required: true,
    },

    booking_id: {
      type: String,
      required: true,
    },

    pet_parent_id: {
      type: String,
    },

    provider_id: {
      type: String,
    },

    gross_amount: {
      type: Number,
      required: true,
    },

    platform_fee: {
      type: Number,
      default: 0,
    },

    tds_amount: {
      type: Number,
      default: 0,
    },

    provider_payout: {
      type: Number,
      default: 0,
    },

    storage_path: {
      type: String,
    },
    retry_count: {
      type: Number,
      default: 0,
    },

    error_message: {
      type: String,
      default: "",
    },

    generation_status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Invoice", invoiceSchema);
