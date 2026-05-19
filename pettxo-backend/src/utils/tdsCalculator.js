function calculateTDS({

    gross_amount,
  
    platform_fee,
  
    provider_earnings_fy,
  
  }) {
  
    // Net amount after platform fee
    const taxableAmount =
      gross_amount - platform_fee;
  
  
    // Threshold
    const TDS_THRESHOLD =
      500000;
  
  
    // TDS %
    const TDS_RATE = 0.01;
  
  
    // Check TDS applicability
    const tds_applicable =
      provider_earnings_fy >
      TDS_THRESHOLD;
  
  
    // TDS amount
    let tds_amount = 0;
  
    if (tds_applicable) {
  
      tds_amount =
        taxableAmount *
        TDS_RATE;
    }
  
  
    // Final payout
    const provider_payout =
      taxableAmount -
      tds_amount;
  
  
    return {
  
      tds_applicable,
  
      tds_amount,
  
      provider_payout,
    };
  }
  
  module.exports =
    calculateTDS;