const Invoice = require("../models/Invoice");

// ==========================================
// CHECK ACCESS
// ==========================================

const checkInvoiceAccess = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,

        message: "Invoice not found",
      });
    }

    // User role from JWT
    const role = req.user.role;

    // RECEIPT ACCESS
    if (invoice.type === "receipt" && role === "provider") {
      return res.status(403).json({
        success: false,

        message: "Access denied",
      });
    }

    // EARNINGS ACCESS
    if (invoice.type === "earnings" && role === "pet_parent") {
      return res.status(403).json({
        success: false,

        message: "Access denied",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

module.exports = {
  checkInvoiceAccess,
};
