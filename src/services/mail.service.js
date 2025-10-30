require("dotenv").config();
const nodemailer = require("nodemailer");
const { MailError } = require("../utils/errors");
const { ERROR_MESSAGES } = require("../constants/messages");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async (mailOptions) => { 
  try {
    return await transporter.sendMail({
      from: `${process.env.EMAIL_FROM_NAME || "App Team"} <${process.env.EMAIL_USER}>`,
      ...mailOptions,
    });
  } catch (err) {
    throw new MailError(ERROR_MESSAGES.EMAIL_SEND_ERROR, err);
  }
};

module.exports = {
  sendMail,
};
