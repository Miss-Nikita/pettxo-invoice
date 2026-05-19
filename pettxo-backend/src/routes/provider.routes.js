const express =
  require("express");

const router =
  express.Router();

const Provider =
  require("../models/Provider");

// CREATE PROVIDER

router.post(
  "/",
  async (req, res) => {

    try {

      const provider =
        await Provider.create({

          provider_id:
            req.body.provider_id,

          display_name:
            req.body.display_name,

          business_name:
            req.body.business_name,

          bank_account_last4:
            req.body.bank_account_last4,

          platform_earnings_fy:
            req.body.platform_earnings_fy,
        });

      res.status(201).json({

        success: true,

        data: provider,
      });

    } catch (error) {

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);

module.exports = router;