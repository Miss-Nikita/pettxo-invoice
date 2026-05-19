const Invoice = require("../models/Invoice");
const fs = require("fs");
const generateInvoice = require("../pdf/generateInvoice");
const getNextDocumentNumber = require("../utils/documentNumber");
const sendInvoiceEmail = require("../utils/sendInvoiceEmail");
const uploadToS3 = require("../utils/uploadToS3");

// ==========================================
// CREATE INVOICE
// ==========================================

async function createInvoice(generateType, invoiceData) {
  let retryCount = 0;
  let pdfPath = "";
  while (retryCount < 3) {
    try {
      // ==========================================
      // PREVENT DUPLICATE INVOICE
      // ==========================================

      const existingInvoice = await Invoice.findOne({
        booking_id: invoiceData.booking_id,

        type: generateType,
      });

      if (existingInvoice) {
        console.log("INVOICE ALREADY EXISTS");
        return existingInvoice;
      }

      // ==========================================
      // GENERATE DOCUMENT NUMBER
      // ==========================================

      const documentNumber = await getNextDocumentNumber(generateType);

      // ==========================================
      // GENERATE PDF
      // ==========================================

      pdfPath = await generateInvoice(generateType, {
        ...invoiceData,
        document_number: documentNumber,
      });

      console.log("PDF GENERATED:", pdfPath);

      // ==========================================
      // S3 STORAGE KEY
      // ==========================================

      const s3Key = `invoices/${invoiceData.booking_id}/${generateType}.pdf`;

      // ==========================================
      // UPLOAD TO S3
      // ==========================================

      const storagePath = await uploadToS3(pdfPath, s3Key);
      console.log("UPLOADED TO S3:", storagePath);

      // ==========================================
      // SAVE INVOICE
      // ==========================================

      const invoice = await Invoice.create({
        document_number: documentNumber,
        type: generateType,
        booking_id: invoiceData.booking_id,
        pet_parent_id: invoiceData.pet_parent_id,
        provider_id: invoiceData.provider_id,
        gross_amount: invoiceData.gross_amount,
        platform_fee: invoiceData.platform_fee || 0,
        tds_amount: invoiceData.tds_amount || 0,
        provider_payout: invoiceData.provider_payout || 0,
        storage_path: storagePath,
        generation_status: "success",
        retry_count: retryCount,
        error_message: "",
      });

      // ==========================================
      // SEND EMAIL
      // ==========================================

      if (invoiceData.email) {
        try {
          await sendInvoiceEmail({
            to: invoiceData.email,
            subject: `Your ${generateType} Invoice`,
            text: "Invoice attached.",
            pdfPath,
          });
        } catch (emailError) {
          console.log("EMAIL ERROR:", emailError.message);
        }
      }

      // ==========================================
      // DELETE LOCAL PDF
      // ==========================================

      if (pdfPath && fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
        console.log("LOCAL PDF DELETED");
      }

      // ==========================================
      // RETURN SUCCESS
      // ==========================================
      return invoice;
    } catch (error) {
      retryCount++;

      console.log(`Retry Attempt ${retryCount}`);
      console.log("Invoice Error:", error.message);

      // ==========================================
      // DELETE BROKEN PDF
      // ==========================================

      if (pdfPath && fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
        console.log("BROKEN PDF DELETED");
      }

      // ==========================================
      // SAVE FAILED INVOICE
      // ==========================================

      if (retryCount === 3) {
        await Invoice.create({
          document_number: `FAILED-${Date.now()}`,
          type: generateType,
          booking_id: invoiceData.booking_id,
          pet_parent_id: invoiceData.pet_parent_id,
          provider_id: invoiceData.provider_id,
          gross_amount: invoiceData.gross_amount,
          platform_fee: invoiceData.platform_fee || 0,
          tds_amount: invoiceData.tds_amount || 0,
          provider_payout: invoiceData.provider_payout || 0,
          storage_path: "",
          generation_status: "failed",
          retry_count: retryCount,
          error_message: error.message,
        });

        throw new Error("Invoice generation failed after 3 retries");
      }
    }
  }
}

module.exports = { createInvoice };
