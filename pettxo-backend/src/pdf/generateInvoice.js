const PDFDocument = require("pdfkit");

const fs = require("fs");

const path = require("path");

// ==========================================
// PAYMENT METHOD HELPER
// ==========================================

function getPaymentMethod(method) {
  switch (method) {
    case "upi":
      return "Paid via UPI";

    case "card":
      return "Paid via Debit/Credit Card";

    case "netbanking":
      return "Paid via Net Banking";

    case "wallet":
      return "Paid via Wallet";

    case "emi":
      return "Paid via EMI";

    default:
      return "Paid via Razorpay";
  }
}

// // Helpers
// const { formatCurrency, formatDate } = require("./helpers");

async function generateInvoice(generateType, data) {
  return new Promise((resolve, reject) => {
    // ==========================================
    // PDF PATH
    // ==========================================

    const fileName = `${data.document_number}.pdf`;

    const pdfPath = path.join(__dirname, "..", "pdf", fileName);

    // ==========================================
    // PDF DOCUMENT
    // ==========================================

    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    const stream = fs.createWriteStream(pdfPath);

    doc.pipe(stream);

    // ==========================================
    // HEADER
    // ==========================================

    doc
      .fontSize(22)
      .fillColor("#F75927")
      .text("PETTXO PRIVATE LIMITED", 50, 50);

    doc
      .fontSize(10)
      .fillColor("gray")
      .text("Ujjain, Madhya Pradesh, India", 50, 80);

    // ==========================================
    // DOCUMENT TYPE
    // ==========================================

    const title =
      generateType === "receipt" ? "BOOKING RECEIPT" : "EARNINGS STATEMENT";

    doc.fontSize(16).fillColor("black").text(title, 50, 120, {
      align: "right",
    });

    // ==========================================
    // DOCUMENT NUMBER
    // ==========================================

    doc
      .fontSize(10)
      .fillColor("gray")
      .text(`Document No: ${data.document_number}`, 50, 145, {
        align: "right",
      });

    // ==========================================
    // DIVIDER
    // ==========================================

    doc
      .moveTo(50, 175)
      .lineTo(550, 175)
      .strokeColor("#F75927")
      .lineWidth(2)
      .stroke();

    // ==========================================
    // BOOKING DETAILS
    // ==========================================

    let y = 200;

    const details = [
      ["Booking ID", data.booking_id],

      ["Service", data.service_name],

      ["Pet Name", data.pet_name],

      ["Service Date", new Date(data.booked_date).toLocaleDateString()],

      ["Time Slot", data.booked_slot],
    ];

    details.forEach(([label, value]) => {
      doc.fontSize(11).fillColor("gray").text(label, 50, y);

      doc.fontSize(11).fillColor("black").text(value, 250, y);

      y += 25;
    });

    // ==========================================
    // FINANCIAL DIVIDER
    // ==========================================

    y += 10;

    doc
      .moveTo(50, y)
      .lineTo(550, y)
      .strokeColor("#d1d5db")
      .lineWidth(1)
      .stroke();

    y += 25;

    // ==========================================
    // RECEIPT FINANCIALS
    // ==========================================

    if (generateType === "receipt") {
      // ==========================================
      // AMOUNT PAID
      // ==========================================

      doc.fontSize(12).fillColor("gray").text("Amount Paid", 50, y);

      doc.fontSize(14).fillColor("black").text(`₹${data.gross_amount}`, 400, y);

      y += 40;

      // ==========================================
      // PAYMENT METHOD
      // ==========================================

      doc
        .fontSize(10)
        .fillColor("gray")
        .text(`Payment Reference: ${data.razorpay_payment_id}`, 50, y);
      y += 20;

      // ==========================================
      // PAYMENT REFERENCE
      // ==========================================

      doc
        .fontSize(10)
        .fillColor("gray")
        .text(`Payment Reference: ${data.razorpay_payment_id || "N/A"}`, 50, y);

      y += 30;
    }

    // ==========================================
    // EARNINGS FINANCIALS
    // ==========================================
    else {
      const earnings = [
        ["Gross Booking Value", `₹${data.gross_amount}`],

        ["Platform Fee", `- ₹${data.platform_fee}`],
      ];

      // ==========================================
      // TDS ONLY IF APPLICABLE
      // ==========================================

      if (data.tds_amount > 0) {
        earnings.push(["TDS Deducted (1%)", `- ₹${data.tds_amount}`]);
      }

      earnings.push(["Net Payout", `₹${data.provider_payout}`]);

      earnings.forEach(([label, value]) => {
        doc.fontSize(11).fillColor("gray").text(label, 50, y);

        doc
          .fontSize(11)
          .fillColor(label === "Net Payout" ? "green" : "black")
          .text(value, 400, y);

        y += 25;
      });

      // ==========================================
      // TDS NOTICE
      // ==========================================

      if (data.tds_amount > 0) {
        y += 20;

        doc.rect(50, y, 500, 60).fillColor("#FEF3C7").fill();

        doc
          .fillColor("#78350F")
          .fontSize(10)
          .text("TDS Notice", 60, y + 10);

        doc
          .fontSize(9)
          .text(
            `TDS of ₹${data.tds_amount} deducted under Section 194-O.`,
            60,
            y + 30,
          );

        y += 90;
      }
    }

    // ==========================================
    // FOOTER
    // ==========================================

    doc
      .fontSize(9)
      .fillColor("gray")
      .text(
        "This is a computer-generated document. No signature required.",
        50,
        750,
        {
          align: "center",
        },
      );

    // ==========================================
    // FINISH
    // ==========================================

    doc.end();

    stream.on("finish", () => {
      console.log("PDF Generated Successfully");

      console.log("Saved At:", pdfPath);

      resolve(pdfPath);
    });

    stream.on("error", reject);
  });
}

module.exports = generateInvoice;
