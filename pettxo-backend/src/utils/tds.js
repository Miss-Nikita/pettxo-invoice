/*
  Ye function decide karega:
  - TDS lagega ya nahi
  - Kitna TDS lagega
  - Final provider ko kitna paisa milega
*/

function checkAndApplyTDS(earningsThisFY, bookingAmount) {

    // TDS threshold = ₹5,00,000
    const TDS_THRESHOLD = 500000;
  
    // TDS rate = 1% (0.01)
    const TDS_RATE = 0.01;
  
    // New total earning (current earning + is booking ka amount)
    const newTotalEarning = earningsThisFY + bookingAmount;
  
  
    // ============================
    // CASE 1: Provider already threshold ke upar hai
    // ============================
    if (earningsThisFY >= TDS_THRESHOLD) {
  
      // TDS calculate (1% of booking amount)
      const tdsAmount = Math.round(bookingAmount * TDS_RATE);
  
      // Final payout (booking amount - TDS)
      const finalPayout = bookingAmount - tdsAmount;
  
      return {
        tds_applicable: true,      // TDS lag raha hai
        tds_amount: tdsAmount,     // kitna TDS
        provider_payout: finalPayout // final paisa
      };
    }
  
  
    // ============================
    // CASE 2: Ye booking threshold cross kar rahi hai
    // ============================
    if (newTotalEarning > TDS_THRESHOLD) {
  
      // Same logic: poore booking amount pe TDS lagayenge
      const tdsAmount = Math.round(bookingAmount * TDS_RATE);
  
      const finalPayout = bookingAmount - tdsAmount;
  
      return {
        tds_applicable: true,
        tds_amount: tdsAmount,
        provider_payout: finalPayout
      };
    }
  
  
    // ============================
    // CASE 3: Abhi bhi threshold ke niche hai
    // ============================
    return {
      tds_applicable: false,   // TDS nahi lagega
      tds_amount: 0,           // TDS zero
      provider_payout: bookingAmount // full paisa milega
    };
  }
  
  module.exports = checkAndApplyTDS;