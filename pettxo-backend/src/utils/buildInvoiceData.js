/*
  Ye function booking data ko
  invoice format me convert karega
*/

function buildInvoiceData(type, booking, tdsResult, documentNumber) {

    // =========================================
    // COMMON DATA
    // Dono invoices me common fields
    // =========================================
  
    const invoiceData = {
  
      // Document number
      document_number: documentNumber,
  
      // Booking ID
      booking_id: booking._id,
  
      // Pet Parent
      pet_parent_id: booking.pet_parent_id,
  
      // Provider
      provider_id: booking.provider_id,
  
      // Service name
      service_name: booking.service_name,
  
      // Pet name
      pet_name: booking.pet_name,
  
      // Service date
      booked_date: booking.booked_date,
  
      // Time slot
      booked_slot: booking.booked_slot,
  
      // Total amount
      gross_amount: booking.gross_amount
    };
  
  
    // =========================================
    // RECEIPT DATA
    // =========================================
  
    if (type === "receipt") {
  
      invoiceData.confirmed_at = booking.confirmed_at;
  
      invoiceData.razorpay_payment_id =
        booking.razorpay_payment_id;
  
      invoiceData.payment_method =
        booking.payment_method;
    }
  
  
    // =========================================
    // EARNINGS DATA
    // =========================================
  
    if (type === "earnings") {
  
      invoiceData.completed_at =
        booking.completed_at;
  
      invoiceData.platform_commission =
        booking.platform_commission;
  
      invoiceData.tds_amount =
        tdsResult.tds_amount;
  
      invoiceData.provider_payout =
        tdsResult.provider_payout;
  
      invoiceData.tds_applicable =
        tdsResult.tds_applicable;
    }
  
  
    // Final object return
    return invoiceData;
  }
  
  module.exports = buildInvoiceData;