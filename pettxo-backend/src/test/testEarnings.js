const mongoose = require("mongoose");

const Invoice = require(
  "../models/Invoice"
);

const generateInvoice = require(
  "../pdf/generateInvoice"
);

const getNextDocumentNumber =
  require("../utils/documentNumber");

async function testEarnings() {

  try {

    // MongoDB Connect
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/pettxo"
    );

    console.log("MongoDB Connected");


    // Generate Earnings Number
    const documentNumber =
      await getNextDocumentNumber(
        "earnings"
      );

    console.log(
      "Generated Number:",
      documentNumber
    );


    // Generate PDF
    const pdfPath =
      await generateInvoice(
        "earnings",
        {
          document_number:
            documentNumber,

          booking_id: "BK12345",

          service_name:
            "Dog Grooming",

          pet_name: "Bruno",

          booked_slot:
            "10:00 AM - 11:00 AM",

          booked_date:
            "2026-05-07",

          gross_amount: 1000,

          platform_fee: 100,

          tds_applicable: true,

          tds_amount: 90,

          provider_payout: 810,
        }
      );

    console.log(
      "PDF Path:",
      pdfPath
    );


    // Save Invoice
    const invoice =
      await Invoice.create({

        document_number:
          documentNumber,

        type: "earnings",

        booking_id: "BK12345",

        gross_amount: 1000,

        platform_fee: 100,

        tds_amount: 90,

        provider_payout: 810,

        pdf_path: pdfPath,
      });

    console.log(
      "Invoice Saved:",
      invoice.document_number
    );


    process.exit();

  } catch (error) {

    console.log(error);
  }
}

testEarnings();