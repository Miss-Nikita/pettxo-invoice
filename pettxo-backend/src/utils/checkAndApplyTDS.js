// // async function checkAndApplyTDS(provider, grossAmount) {
// //   const TDS_THRESHOLD = 500000;

// //   const TDS_RATE = 0.01;

// //   const platformFee = Math.round(grossAmount * 0.15);

// //   const payoutBeforeTDS = grossAmount - platformFee;

// //   let tdsApplicable = false;

// //   let tdsAmount = 0;

// //   let finalPayout = payoutBeforeTDS;

// //   // CHECK THRESHOLD

// //   if (provider.platform_earnings_fy >= TDS_THRESHOLD) {
// //     tdsApplicable = true;

// //     tdsAmount = Math.round(payoutBeforeTDS * TDS_RATE);

// //     finalPayout = payoutBeforeTDS - tdsAmount;
// //   }

// //   return {
// //     platform_fee: platformFee,

// //     tds_applicable: tdsApplicable,

// //     tds_amount: tdsAmount,

// //     provider_payout: finalPayout,
// //   };
// // }

// // module.exports = checkAndApplyTDS;

// // ==========================================
// // IMPORTS
// // ==========================================

// const Provider = require("../models/Provider");

// // ==========================================
// // CHECK & APPLY TDS
// // ==========================================

// async function checkAndApplyTDS(providerId, bookingAmount) {
//   // ==========================================
//   // CONFIG
//   // ==========================================

//   const TDS_THRESHOLD = 500000;

//   const TDS_RATE = 0.01;

//   // ==========================================
//   // GET PROVIDER
//   // ==========================================

//   const provider = await Provider.findById(providerId);

//   if (!provider) {
//     throw new Error("Provider not found");
//   }

//   // ==========================================
//   // CURRENT FY EARNINGS
//   // ==========================================

//   const earningsThisFY = provider.platform_earnings_fy || 0;

//   const newTotal = earningsThisFY + bookingAmount;

//   // ==========================================
//   // DEFAULT RESPONSE
//   // ==========================================

//   let tdsApplicable = false;

//   let tdsAmount = 0;

//   let reason = "below_threshold";

//   // ==========================================
//   // CHECK TDS
//   // ==========================================

//   if (earningsThisFY >= TDS_THRESHOLD || newTotal > TDS_THRESHOLD) {
//     tdsApplicable = true;

//     tdsAmount = Math.round(bookingAmount * TDS_RATE);

//     reason =
//       earningsThisFY >= TDS_THRESHOLD
//         ? "provider_above_threshold"
//         : "threshold_crossed_this_booking";
//   }

//   // ==========================================
//   // FINAL PAYOUT
//   // ==========================================

//   const providerPayout = bookingAmount - tdsAmount;

//   // ==========================================
//   // UPDATE FY EARNINGS
//   // ==========================================

//   provider.platform_earnings_fy = newTotal;

//   await provider.save();

//   // ==========================================
//   // RETURN
//   // ==========================================

//   return {
//     tds_applicable: tdsApplicable,

//     tds_amount: tdsAmount,

//     provider_payout: providerPayout,

//     reason,
//   };
// }

// // ==========================================
// // EXPORT
// // ==========================================

// module.exports = checkAndApplyTDS;

// ==========================================
// IMPORTS
// ==========================================

const Provider = require("../models/Provider");

// ==========================================
// CHECK & APPLY TDS
// ==========================================

async function checkAndApplyTDS(providerId, bookingAmount) {
  // ==========================================
  // CONFIG
  // ==========================================

  const TDS_THRESHOLD = 500000;

  const TDS_RATE = 0.01;

  // ==========================================
  // GET PROVIDER
  // ==========================================

  const provider = await Provider.findById(providerId);

  if (!provider) {
    throw new Error("Provider not found");
  }

  // ==========================================
  // CURRENT FY EARNINGS
  // ==========================================

  const earningsThisFY = provider.platform_earnings_fy || 0;

  const newTotal = earningsThisFY + bookingAmount;

  // ==========================================
  // DEFAULT RESPONSE
  // ==========================================

  let tdsApplicable = false;

  let tdsAmount = 0;

  let reason = "below_threshold";

  // ==========================================
  // CHECK TDS
  // ==========================================

  if (earningsThisFY >= TDS_THRESHOLD || newTotal > TDS_THRESHOLD) {
    tdsApplicable = true;

    tdsAmount = Math.round(bookingAmount * TDS_RATE);

    reason =
      earningsThisFY >= TDS_THRESHOLD
        ? "provider_above_threshold"
        : "threshold_crossed_this_booking";
  }

  // ==========================================
  // FINAL PAYOUT
  // ==========================================

  const providerPayout = bookingAmount - tdsAmount;

  // ==========================================
  // UPDATE FY EARNINGS
  // ==========================================

  provider.platform_earnings_fy = newTotal;

  await provider.save();

  // ==========================================
  // RETURN
  // ==========================================

  return {
    tds_applicable: tdsApplicable,

    tds_amount: tdsAmount,

    provider_payout: providerPayout,

    reason,
  };
}

// ==========================================
// EXPORT
// ==========================================

module.exports = checkAndApplyTDS;
