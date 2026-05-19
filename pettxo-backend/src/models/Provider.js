const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    provider_id: {
      type: String,
      required: true,
      unique: true,
    },

    display_name: {
      type: String,
      required: true,
    },

    business_name: {
      type: String,
    },

    bank_account_last4: {
      type: String,
    },

    platform_earnings_fy: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Provider", providerSchema);
