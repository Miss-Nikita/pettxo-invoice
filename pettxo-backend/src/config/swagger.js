const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PETTXO Invoice API",
      version: "1.0.0",
      description: "Invoice Management System API",
    },

    servers: [{ url: "http://localhost:5000" }],
  },
  apis: ["./src/routes/*.js"],
};
const swaggerSpec = swaggerJsDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec,
};
