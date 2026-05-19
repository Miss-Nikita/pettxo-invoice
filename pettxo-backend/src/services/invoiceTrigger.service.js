// // ==========================================
// // IMPORTS
// // ==========================================
// const Booking = require("../models/Booking");
// const Invoice = require("../models/Invoice");
// const { createInvoice } = require("./invoice.service");
// // ==========================================
// // AUTO GENERATE INVOICE
// // ==========================================

// async function handleInvoiceGeneration(bookingId, bookingStatus) {
//   try {
//     // ==========================================
//     // GET BOOKING
//     // ==========================================
//     const booking = await Booking.findById(bookingId);
//     if (!booking) {
//       throw new Error("Booking not found");
//     }

//     // ==========================================
//     // RECEIPT GENERATION
//     // ==========================================
//     if (bookingStatus === "CONFIRMED") {
//       // DUPLICATE CHECK
//       const existingReceipt = await Invoice.findOne({
//         booking_id: booking._id,
//         type: "receipt",
//       });

//       if (existingReceipt) {
//         console.log("Receipt already exists");
//         return;
//       }

//       await createInvoice("receipt", {
//         booking_id: booking._id,
//         pet_parent_id: booking.pet_parent_id,
//         provider_id: booking.provider_id,
//         gross_amount: booking.gross_amount,
//         payment_method: booking.payment_method,
//         razorpay_payment_id: booking.razorpay_payment_id,
//         email: booking.pet_parent_email,
//       });
//       console.log("Receipt auto-generated");
//     }

//     // ==========================================
//     // EARNINGS GENERATION
//     // ==========================================

//     if (bookingStatus === "COMPLETED_FINAL") {
//       const existingEarnings = await Invoice.findOne({
//         booking_id: booking._id,
//         type: "earnings",
//       });

//       if (existingEarnings) {
//         console.log("Earnings already exist");
//         return;
//       }

//       await createInvoice("earnings", {
//         booking_id: booking._id,
//         pet_parent_id: booking.pet_parent_id,
//         provider_id: booking.provider_id,
//         gross_amount: booking.gross_amount,
//         platform_fee: booking.platform_fee,
//         tds_amount: booking.tds_amount,
//         provider_payout: booking.provider_payout,
//         email: booking.provider_email,
//       });
//       console.log("Earnings auto-generated");
//     }
//   } catch (error) {
//     console.log("Invoice Trigger Error:", error.message);
//   }
// }

// module.exports = {
//   handleInvoiceGeneration,
// };


// ==========================================
// IMPORTS
// ==========================================

const Booking =
  require("../models/Booking");

const Invoice =
  require("../models/Invoice");

const Provider =
  require("../models/Provider");

const {
  createInvoice,
} = require("./invoice.service");

const checkAndApplyTDS =
  require("../utils/checkAndApplyTDS");

// ==========================================
// AUTO GENERATE INVOICE
// ==========================================

async function handleInvoiceGeneration(
  bookingId,
  bookingStatus
) {
  try {

    // ==========================================
    // GET BOOKING
    // ==========================================

    const booking =
      await Booking.findById(
        bookingId
      );

    if (!booking) {
      throw new Error(
        "Booking not found"
      );
    }

    // ==========================================
    // RECEIPT GENERATION
    // ==========================================

    if (
      bookingStatus ===
      "CONFIRMED"
    ) {

      const existingReceipt =
        await Invoice.findOne({

          booking_id:
            booking.booking_id,

          type:
            "receipt",
        });

      if (
        existingReceipt
      ) {
        console.log(
          "Receipt already exists"
        );

        return;
      }

      await createInvoice(
        "receipt",
        {
          booking_id:
            booking.booking_id,

          pet_parent_id:
            booking.pet_parent_id,

          provider_id:
            booking.provider_id,

          gross_amount:
            booking.gross_amount,

          payment_method:
            booking.payment_method,

          razorpay_payment_id:
            booking.razorpay_payment_id,

          service_name:
            booking.service_name,

          pet_name:
            booking.pet_name,

          booked_date:
            booking.booked_date,

          booked_slot:
            booking.booked_slot,

          email:
            booking.email,
        }
      );

      console.log(
        "Receipt auto-generated"
      );
    }

    // ==========================================
    // EARNINGS GENERATION
    // ==========================================

    if (
      bookingStatus ===
      "COMPLETED_FINAL"
    ) {

      const existingEarnings =
        await Invoice.findOne({

          booking_id:
            booking.booking_id,

          type:
            "earnings",
        });

      if (
        existingEarnings
      ) {
        console.log(
          "Earnings already exist"
        );

        return;
      }

      // ==========================================
      // PLATFORM FEE
      // ==========================================

      const platformFee =
        Math.round(
          booking.gross_amount *
            0.15
        );

      const payoutBeforeTDS =
        booking.gross_amount -
        platformFee;

      // ==========================================
      // GET PROVIDER
      // ==========================================

      const provider =
        await Provider.findOne(
          {
            provider_id:
              booking.provider_id,
          }
        );

      if (!provider) {
        throw new Error(
          "Provider not found"
        );
      }

      // ==========================================
      // APPLY TDS
      // ==========================================

      const tdsResult =
        await checkAndApplyTDS(
          provider._id,
          payoutBeforeTDS
        );

      // ==========================================
      // CREATE EARNINGS
      // ==========================================

      await createInvoice(
        "earnings",
        {
          booking_id:
            booking.booking_id,

          pet_parent_id:
            booking.pet_parent_id,

          provider_id:
            booking.provider_id,

          gross_amount:
            booking.gross_amount,

          platform_fee:
            platformFee,

          tds_amount:
            tdsResult.tds_amount,

          tds_applicable:
            tdsResult.tds_applicable,

          provider_payout:
            tdsResult.provider_payout,

          service_name:
            booking.service_name,

          pet_name:
            booking.pet_name,

          booked_date:
            booking.booked_date,

          booked_slot:
            booking.booked_slot,

          email:
            booking.email,

          bank_account_last4:
            provider
              ?.bank_account_last4 ||
            "0000",
        }
      );

      console.log(
        "Earnings auto-generated"
      );
    }

  } catch (error) {

    console.log(
      "Invoice Trigger Error:",
      error.message
    );
  }
}

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  handleInvoiceGeneration,
};