const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middlewares/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middlewares/validation.middleware");
const {
  createReceiptInvoice,
  createEarningsInvoice,
  getAllInvoices,
  getInvoiceById,
  deleteInvoice,
  updateInvoiceStatus,
  getFailedInvoices,
  regenerateInvoice,
  getInvoice,
} = require("../controllers/invoice.controller");

// CREATE RECEIPT INVOICE

router.post(
  "/receipt",
  protect,
  authorizeRoles("admin", "pet_parent"),
  [
    body("booking_id").notEmpty().withMessage("booking_id is required"),

    body("gross_amount")
      .isNumeric()
      .withMessage("gross_amount must be numeric"),

    body("pet_parent_id").notEmpty().withMessage("pet_parent_id is required"),
  ],
  validate,
  createReceiptInvoice,
);

// CREATE EARNINGS INVOICE
router.post(
  "/earnings",
  protect,
  authorizeRoles("admin", "provider"),
  [
    body("booking_id").notEmpty().withMessage("booking_id is required"),

    body("gross_amount")
      .isNumeric()
      .withMessage("gross_amount must be numeric"),

    body("provider_id").notEmpty().withMessage("provider_id is required"),
  ],
  validate,
  createEarningsInvoice,
);

// GET FAILED INVOICES
router.get(
  "/admin/failed",
  protect,
  authorizeRoles("admin"),
  getFailedInvoices,
);

// ADMIN REGENERATE INVOICE

router.post(
  "/admin/regenerate/:id",
  protect,
  authorizeRoles("admin"),
  regenerateInvoice,
);

// GET ALL INVOICES

router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllInvoices,
);

// SECURE GET INVOICE

router.get(
  "/:bookingId/:type",
  protect,
  getInvoice,
);

// GET SINGLE INVOICE

router.get(
  "/:id",
  protect,
  authorizeRoles("admin"),
  getInvoiceById,
);

// UPDATE INVOICE STATUS

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  [
    body("generation_status")
      .notEmpty()
      .withMessage("generation_status is required"),
  ],
  validate,
  updateInvoiceStatus,
);

// DELETE INVOICE

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteInvoice,
);

module.exports = router;
