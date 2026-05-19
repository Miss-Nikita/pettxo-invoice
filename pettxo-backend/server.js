// server.js
require("dotenv").config();
require("./src/cron/fyReset.cron");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./src/config/db");
const errorHandler = require("./src/middlewares/error.middleware");

// ROUTES
const invoiceRoutes = require("./src/routes/invoice.routes");
const authRoutes = require("./src/routes/auth.routes");
const bookingRoutes = require("./src/routes/booking.routes");
const dashboardRoutes = require("./src/routes/dashboard.routes");
const providerRoutes = require("./src/routes/provider.routes");
const paymentRoutes = require("./src/routes/payment.routes");
const { swaggerUi, swaggerSpec } = require("./src/config/swagger");

// APP
const app = express();

// CONNECT DATABASE
connectDB();

// SECURITY MIDDLEWARES
app.use(helmet());
app.use(cors());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests, please try again later.",
});
app.use(limiter);

// JSON PARSER
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf.toString();
    },
  }),
);

// ROUTES
app.use("/api/invoices", invoiceRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// HEALTH ROUTE

app.get("/", (req, res) => {
  res.send("Pettxo Invoice System Running 🚀");
});

// GLOBAL ERROR HANDLER
app.use(errorHandler);

// SERVER START
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
