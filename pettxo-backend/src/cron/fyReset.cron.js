const cron =
  require("node-cron");

const Provider =
  require("../models/Provider");

const InvoiceCounter =
  require("../models/InvoiceCounter");

// ==========================================
// FY RESET JOB
// ==========================================

// Runs every April 1
// 00:00:01 IST

cron.schedule(

  "1 0 1 4 *",

  async () => {

    try {

      console.log(
        "STARTING FY RESET..."
      );

      // ==========================================
      // RESET PROVIDER FY EARNINGS
      // ==========================================

      await Provider.updateMany(

        {},

        {
          platform_earnings_fy: 0,
        }
      );

      // ==========================================
      // OPTIONAL:
      // CLEAR OLD COUNTERS
      // ==========================================

      await InvoiceCounter.deleteMany(
        {}
      );

      console.log(
        "FY RESET COMPLETE"
      );

    } catch (error) {

      console.log(
        "FY RESET ERROR:"
      );

      console.log(
        error.message
      );
    }
  },

  {
    timezone:
      "Asia/Kolkata",
  }
);