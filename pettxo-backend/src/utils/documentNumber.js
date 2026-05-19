const InvoiceCounter = require("../models/InvoiceCounter");

// ==========================================
// GENERATE DOCUMENT NUMBER
// ==========================================

async function getNextDocumentNumber(type) {
  // ==========================================
  // PREFIX
  // ==========================================

  const prefix = type === "receipt" ? "PX-R" : "PX-E";

  // ==========================================
  // IST DATE
  // ==========================================

  const now = new Date();

  const date = now.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const dateStr = date.replaceAll("-", "");

  // ==========================================
  // ATOMIC COUNTER UPDATE
  // ==========================================

  const counter = await InvoiceCounter.findOneAndUpdate(
    {
      type,
      date,
    },

    {
      $inc: {
        last_value: 1,
      },
    },

    {
      new: true,

      upsert: true,
    },
  );

  // ==========================================
  // PADDED NUMBER
  // ==========================================

  const paddedCounter = String(counter.last_value).padStart(5, "0");

  // ==========================================
  // FINAL DOC NUMBER
  // ==========================================

  return `${prefix}-${dateStr}-${paddedCounter}`;
}

module.exports = getNextDocumentNumber;
