const Invoice = require("../models/Invoice");

const getDashboardStats = async (req, res) => {
  try {
    const totalInvoices = await Invoice.countDocuments();

    const totalRevenue = await Invoice.aggregate([
      {
        $group: {
          _id: null,
          total: {
            $sum: "$gross_amount",
          },
        },
      },
    ]);

    const failedInvoices = await Invoice.countDocuments({
      generation_status: "failed",
    });

    res.status(200).json({
      success: true,

      data: {
        totalInvoices,

        totalRevenue: totalRevenue[0]?.total || 0,

        failedInvoices,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
};










