require("dotenv").config();

const nodemailer =
  require("nodemailer");

const sendInvoiceEmail =
  async ({
    to,
    subject,
    text,
    pdfPath,
  }) => {

    try {

      const transporter =
        nodemailer.createTransport({

          service: "gmail",

          auth: {
            user:
              process.env.EMAIL_USER,

            pass:
              process.env.EMAIL_PASS,
          },
        });

      await transporter.verify();

      console.log(
        "MAIL SERVER CONNECTED"
      );

      const mailOptions = {

        from:
          process.env.EMAIL_USER,

        to,

        subject,

        text,

        attachments: [
          {
            filename:
              "invoice.pdf",

            path: pdfPath,
          },
        ],
      };

      const info =
        await transporter.sendMail(
          mailOptions
        );

      console.log(
        "EMAIL SENT:",
        info.response
      );

    } catch (error) {

      console.log(
        "EMAIL ERROR:",
        error.message
      );
    }
  };

module.exports =
  sendInvoiceEmail;