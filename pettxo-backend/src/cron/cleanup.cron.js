const cron =
  require("node-cron");

const Invoice =
  require("../models/Invoice");

// ==========================================
// CLEANUP FAILED INVOICES
// ==========================================

cron.schedule(

  "0 2 * * *",

  async () => {

    try {

      const ninetyDaysAgo =
        new Date();

      ninetyDaysAgo.setDate(
        ninetyDaysAgo.getDate() - 90
      );

      await Invoice.deleteMany({

        generation_status:
          "failed",

        createdAt: {
          $lt:
            ninetyDaysAgo,
        },
      });

      console.log(
        "FAILED INVOICE CLEANUP COMPLETE"
      );

    } catch (error) {

      console.log(
        error.message
      );
    }
  }
);