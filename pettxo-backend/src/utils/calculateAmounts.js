function calculateAmounts(grossAmount) {
  const platform_fee = Math.round(grossAmount * 0.15);

  const provider_payout_before_tds = grossAmount - platform_fee;

  return {
    platform_fee,

    provider_payout_before_tds,
  };
}

module.exports = calculateAmounts;
