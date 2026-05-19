// src/controllers/invoice.controller.js
const { createInvoice } = require("../services/invoice.service");
const Invoice = require("../models/Invoice");
const generateSignedUrl = require("../utils/generateSignedUrl");
const Booking = require("../models/Booking");

// ==========================================
// CREATE RECEIPT INVOICE
// ==========================================

async function createReceiptInvoice(req, res) {
  try {
    const invoice = await createInvoice("receipt", req.body);

    res.status(201).json({
      success: true,

      message: "Receipt invoice created",

      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// CREATE EARNINGS INVOICE
// ==========================================

async function createEarningsInvoice(req, res) {
  try {
    const invoice = await createInvoice("earnings", req.body);

    res.status(201).json({
      success: true,

      message: "Earnings invoice created",

      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// GET ALL INVOICES
// ==========================================

async function getAllInvoices(req, res) {
  try {
    const {
      type,
      booking_id,
      page = 1,
      limit = 10,
      status,
      document_number,
    } = req.query;

    const filters = {};

    if (type) {
      filters.type = type;
    }

    if (booking_id) {
      filters.booking_id = booking_id;
    }

    if (status) {
      filters.generation_status = status;
    }

    if (document_number) {
      filters.document_number = document_number;
    }

    const currentPage = Number(page);

    const pageLimit = Number(limit);

    const skip = (currentPage - 1) * pageLimit;

    const invoices = await Invoice.find(filters)
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageLimit);

    const totalInvoices = await Invoice.countDocuments(filters);

    res.status(200).json({
      success: true,

      currentPage,

      totalPages: Math.ceil(totalInvoices / pageLimit),

      totalInvoices,

      count: invoices.length,

      data: invoices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// GET SINGLE INVOICE
// ==========================================

async function getInvoiceById(req, res) {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,

        message: "Invoice not found",
      });
    }

    res.status(200).json({
      success: true,

      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// DELETE INVOICE
// ==========================================

async function deleteInvoice(req, res) {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,

        message: "Invoice not found",
      });
    }

    await Invoice.findByIdAndDelete(id);

    res.status(200).json({
      success: true,

      message: "Invoice deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// UPDATE INVOICE STATUS
// ==========================================

async function updateInvoiceStatus(req, res) {
  try {
    const { id } = req.params;

    const { generation_status } = req.body;

    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,

        message: "Invoice not found",
      });
    }

    invoice.generation_status = generation_status;

    await invoice.save();

    res.status(200).json({
      success: true,

      message: "Invoice status updated",

      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
}

// ==========================================
// GET FAILED INVOICES
// ==========================================

const getFailedInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({
      generation_status: "failed",
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,

      count: invoices.length,

      data: invoices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

// ==========================================
// RETRY FAILED INVOICE
// ==========================================

// const retryFailedInvoice = async (req, res) => {
//   try {
//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({
//         success: false,

//         message: "Invoice not found",
//       });
//     }

//     const newInvoice = await createInvoice(invoice.type, {
//       booking_id: invoice.booking_id,

//       pet_parent_id: invoice.pet_parent_id,

//       provider_id: invoice.provider_id,

//       gross_amount: invoice.gross_amount,

//       platform_fee: invoice.platform_fee,

//       tds_amount: invoice.tds_amount,

//       provider_payout: invoice.provider_payout,
//     });

//     res.status(200).json({
//       success: true,

//       message: "Invoice regenerated successfully",

//       data: newInvoice,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,

//       message: error.message,
//     });
//   }
// };

// ==========================================
// REGENERATE FAILED INVOICE
// ==========================================

// const regenerateInvoice = async (req, res) => {
//   try {
//     const { bookingId, type } = req.body;

//     const failedInvoice = await Invoice.findOne({
//       booking_id: bookingId,

//       type,

//       generation_status: "failed",
//     });

//     if (!failedInvoice) {
//       return res.status(404).json({
//         success: false,

//         message: "Failed invoice not found",
//       });
//     }

//     const newInvoice = await createInvoice(type, {
//       booking_id: failedInvoice.booking_id,
//       pet_parent_id: failedInvoice.pet_parent_id,
//       provider_id: failedInvoice.provider_id,
//       gross_amount: failedInvoice.gross_amount,
//       platform_fee: failedInvoice.platform_fee,
//       tds_amount: failedInvoice.tds_amount,
//       provider_payout: failedInvoice.provider_payout,
//     });

//     res.status(200).json({
//       success: true,
//       message: "Invoice regenerated successfully",
//       data: newInvoice,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

const regenerateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    // ==========================================
    // RESET STATUS
    // ==========================================

    invoice.generation_status = "pending";

    invoice.retry_count = 0;

    invoice.error_message = "";

    await invoice.save();

    // ==========================================
    // ADD TO QUEUE
    // ==========================================

    const invoiceQueue = require("../queues/invoice.queue");

    await invoiceQueue.add(
      "regenerateInvoice",

      {
        type: invoice.type,

        invoiceData: {
          booking_id: invoice.booking_id,

          pet_parent_id: invoice.pet_parent_id,

          provider_id: invoice.provider_id,

          gross_amount: invoice.gross_amount,

          platform_fee: invoice.platform_fee,

          tds_amount: invoice.tds_amount,

          provider_payout: invoice.provider_payout,
        },
      },

      {
        attempts: 3,
      },
    );

    res.status(200).json({
      success: true,

      message: "Invoice regeneration started",
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

// ==========================================
// SECURE GET INVOICE
// ==========================================

const getInvoice = async (req, res) => {
  try {
    const { bookingId, type } = req.params;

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
    // ACCESS CONTROL
    // ==========================================
    // ------------------------------------------
    // RECEIPT ACCESS
    if (type === "receipt") {
      const allowed =
        req.user.role === "admin" ||
        (req.user.role === "pet_parent" &&
          req.user.user_id === booking.pet_parent_id);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    // EARNINGS ACCESS
    if (type === "earnings") {
      const allowed =
        req.user.role === "admin" ||
        (req.user.role === "provider" &&
          req.user.user_id === booking.provider_id);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    // FIND INVOICE
    // ==========================================

    const invoice = await Invoice.findOne({
      booking_id: bookingId,

      type,
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,

        message: "Invoice not found",
      });
    }

    // ==========================================
    // GENERATE SIGNED URL
    // ==========================================

    const signedUrl = await generateSignedUrl(invoice.storage_path);

    // ==========================================
    // RETURN URL
    // ==========================================

    return res.status(200).json({
      success: true,

      url: signedUrl,

      expires_in: 86400,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  createReceiptInvoice,
  createEarningsInvoice,
  getAllInvoices,
  getInvoiceById,
  deleteInvoice,
  updateInvoiceStatus,
  getFailedInvoices,
  // retryFailedInvoice,
  regenerateInvoice,
  getInvoice,
};
