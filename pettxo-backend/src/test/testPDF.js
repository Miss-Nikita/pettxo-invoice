const mongoose = require("mongoose");

const generateInvoice = require(
  "../pdf/generateInvoice"
);

// const {
//   getNextDocumentNumber,
// } = require("../utils/documentNumber");
const getNextDocumentNumber =
  require("../utils/documentNumber");
async function testPDF() {

  try {

    // MongoDB Connect
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/pettxo"
    );

    console.log("MongoDB Connected");


    // Auto document number
    const documentNumber =
      await getNextDocumentNumber(
        "receipt"
      );

    console.log(
      "Generated Number:",
      documentNumber
    );


    // Generate PDF
    generateInvoice(
      "receipt",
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

        payment_method: "UPI",
      }
    );

  } catch (error) {

    console.log(error);
  }
}

testPDF();