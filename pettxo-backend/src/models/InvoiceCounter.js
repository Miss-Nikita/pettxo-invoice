const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["receipt", "earnings"],
    required: true,
  },

  date: {
    type: String,
    required: true,
  },

  last_value: {
    type: Number,
    default: 0,
  },
});

// Unique per type + date
counterSchema.index({ type: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("InvoiceCounter", counterSchema);
