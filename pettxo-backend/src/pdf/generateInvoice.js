// const PDFDocument = require("pdfkit");
// const fs = require("fs");
// const path = require("path");

// // Helpers
// const { formatCurrency, formatDate } = require("./helpers");

// // MAIN FUNCTION

// async function generateInvoice(generateType, data) {

//   // TEMP ERROR FOR TESTING RETRY SYSTEM
//   // throw new Error("PDF Failed");

//   // New PDF document
//   const doc = new PDFDocument({
//     size: "A4",
//     margin: 50,
//   });

//   // PDF save path
//   const filePath = path.join(
//     __dirname,
//     `${data.document_number}.pdf`
//   );

//   // Stream create
//   const stream = fs.createWriteStream(filePath);

//   doc.pipe(stream);

//   // HEADER
//   renderHeader(doc, generateType, data);

//   // BOOKING DETAILS
//   renderBookingDetails(doc, generateType, data);

//   // FOOTER
//   renderFooter(doc);

//   // END PDF
//   doc.end();

//   // Success message
//   return new Promise((resolve) => {

//     stream.on("finish", () => {

//       console.log("PDF Generated Successfully");

//       console.log("Saved At:", filePath);

//       resolve(filePath);
//     });
//   });
// }

// // HEADER FUNCTION

// // function renderHeader(doc, generateType, data) {
// function renderHeader(doc, generateType, data) {
//   // Company name
//   doc
//     .fontSize(20)
//     .fillColor("#F75927")
//     .font("Helvetica-Bold")
//     .text("PETTXO PRIVATE LIMITED");

//   // Address
//   doc
//     .moveDown(0.3)
//     .fontSize(9)
//     .fillColor("gray")
//     .font("Helvetica")
//     .text("Bhopal, Madhya Pradesh, India");

//   // Space
//   doc.moveDown(1);

//   // Document type
//   doc
//     .fontSize(16)
//     .fillColor("black")
//     .font("Helvetica-Bold")
//     .text(
//       generateType === "receipt" ? "BOOKING RECEIPT" : "EARNINGS STATEMENT",
//       {
//         align: "right",
//       },
//     );

//   // Space
//   doc.moveDown(0.5);

//   // Document number
//   doc
//     .fontSize(10)
//     .fillColor("gray")
//     .font("Helvetica")
//     .text(`Document Number: ${data.document_number}`, {
//       align: "right",
//     });

//   // Booking date
//   doc.text(`Date: ${formatDate(data.booked_date)}`, {
//     align: "right",
//   });

//   // Divider line
//   doc.moveDown();

//   doc.moveTo(50, 150).lineTo(550, 150).strokeColor("#F75927").stroke();
// }

// // BOOKING DETAILS FUNCTION
// // BOOKING DETAILS FUNCTION

// function renderBookingDetails(
//   doc,
//   generateType,
//   data
// ) {

//   // Start position
//   doc.y = 170;

//   // Section title
//   doc
//     .fontSize(14)
//     .fillColor("black")
//     .font("Helvetica-Bold")
//     .text("Booking Details");

//   // Space
//   doc.moveDown();

//   // Booking ID
//   doc
//     .fontSize(12)
//     .font("Helvetica")
//     .fillColor("black")
//     .text(
//       `Booking ID: ${data.booking_id}`
//     );

//   // Service Name
//   doc.text(
//     `Service Name: ${
//       data.service_name || "N/A"
//     }`
//   );

//   // Pet Name
//   doc.text(
//     `Pet Name: ${
//       data.pet_name || "N/A"
//     }`
//   );

//   // Time Slot
//   doc.text(
//     `Time Slot: ${
//       data.booked_slot || "N/A"
//     }`
//   );

//   // Service Date
//   doc.text(
//     `Service Date: ${formatDate(
//       data.booked_date
//     )}`
//   );

//   // Space
//   doc.moveDown(1.5);

//   // Divider
//   doc
//     .moveTo(50, doc.y)
//     .lineTo(550, doc.y)
//     .strokeColor("#D1D5DB")
//     .stroke();

//   // Space
//   doc.moveDown();

//   // Financial title
//   doc
//     .fontSize(14)
//     .font("Helvetica-Bold")
//     .fillColor("black")
//     .text("Financial Details");

//   // Space
//   doc.moveDown();

//   // ==========================================
//   // RECEIPT PDF
//   // ==========================================

//   if (generateType === "receipt") {

//     // Amount Paid
//     doc
//       .fontSize(12)
//       .font("Helvetica")
//       .fillColor("black")
//       .text(
//         `Amount Paid: ${formatCurrency(
//           data.gross_amount
//         )}`
//       );

//     // Payment Method
//     if (data.payment_method) {

//       doc
//         .moveDown(0.5)
//         .fontSize(11)
//         .fillColor("gray")
//         .text(
//           `Paid via ${data.payment_method}`
//         );
//     }

//   }

//   // ==========================================
//   // EARNINGS PDF
//   // ==========================================

//   else {

//     // Gross Booking Value
//     doc
//       .fontSize(12)
//       .font("Helvetica")
//       .fillColor("black")
//       .text(
//         `Gross Booking Value: ${formatCurrency(
//           data.gross_amount
//         )}`
//       );

//     // Platform Fee
//     doc
//       .moveDown(0.5)
//       .fontSize(11)
//       .fillColor("red")
//       .text(
//         `Platform Fee: - ${formatCurrency(
//           data.platform_fee || 0
//         )}`
//       );

//     // TDS Line
//     if (data.tds_applicable) {

//       doc
//         .moveDown(0.5)
//         .fontSize(11)
//         .fillColor("red")
//         .text(
//           `TDS Deducted: - ${formatCurrency(
//             data.tds_amount || 0
//           )}`
//         );
//     }

//     // Net Payout
//     doc
//       .moveDown(1)
//       .fontSize(14)
//       .fillColor("green")
//       .font("Helvetica-Bold")
//       .text(
//         `Net Payout: ${formatCurrency(
//           data.provider_payout || 0
//         )}`
//       );
//   }
// }

// // FOOTER FUNCTION

// function renderFooter(doc) {
//   // Footer position
//   doc.moveDown(6);

//   // Footer note
//   doc
//     .fontSize(8)
//     .fillColor("gray")
//     .text("This is a computer-generated document. No signature required.", {
//       align: "center",
//     });
// }

// module.exports = generateInvoice;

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
