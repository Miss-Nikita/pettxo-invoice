const ALLOWED_TRANSITIONS =
  require("../constants/bookingTransitions");

// ==========================================
// VALIDATE BOOKING STATUS CHANGE
// ==========================================

function validateBookingTransition(
  currentStatus,
  nextStatus
) {

  const allowedStatuses =
    ALLOWED_TRANSITIONS[
      currentStatus
    ] || [];

  return allowedStatuses.includes(
    nextStatus
  );
}

module.exports =
  validateBookingTransition;