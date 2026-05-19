const Booking = require("../models/Booking");
const { createInvoice } = require("./invoice.service");
const calculateAmounts = require("../utils/calculateAmounts");
const checkAndApplyTDS = require("../utils/checkAndApplyTDS");

// ==========================================
// HANDLE BOOKING STATE CHANGE
// ==========================================
async function handleBookingStateChange(bookingId, newState) {
  try {
    // ==========================================
    // GET BOOKING
    // ==========================================

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new Error("Booking not found");
    }

    // ==========================================
    // RECEIPT GENERATION
    // ==========================================

    if (newState === "CONFIRMED") {
      await createInvoice("receipt", {
        booking_id: booking._id,

        pet_parent_id: booking.pet_parent_id,

        provider_id: booking.provider_id,

        gross_amount: booking.gross_amount,

        service_name: booking.service_name,

        pet_name: booking.pet_name,

        booked_date: booking.booked_date,

        booked_slot: booking.booked_slot,

        payment_method: booking.payment_method,

        razorpay_payment_id: booking.razorpay_payment_id,

        email: booking.pet_parent_email,
      });

      console.log("RECEIPT GENERATED");
    }

    // ==========================================
    // EARNINGS STATEMENT
    // ==========================================

    if (newState === "COMPLETED_FINAL") {
      // ==========================================
      // CALCULATE COMMISSION
      // ==========================================

      const amounts = calculateAmounts(booking.gross_amount);

      // ==========================================
      // TDS CHECK
      // ==========================================

      const tdsResult = await checkAndApplyTDS(
        booking.provider_id,
        amounts.provider_payout_before_tds,
      );

      await createInvoice("earnings", {
        booking_id: booking._id,

        pet_parent_id: booking.pet_parent_id,

        provider_id: booking.provider_id,

        gross_amount: booking.gross_amount,

        platform_fee: amounts.platform_fee,

        tds_amount: tdsResult.tds_amount,

        provider_payout: tdsResult.provider_payout,

        service_name: booking.service_name,

        pet_name: booking.pet_name,

        booked_date: booking.booked_date,

        booked_slot: booking.booked_slot,

        email: booking.provider_email,
      });

      console.log("EARNINGS GENERATED");
    }
  } catch (error) {
    console.log("BOOKING STATE ERROR:", error.message);

    throw error;
  }
}

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  handleBookingStateChange,
};
