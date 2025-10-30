const transporter = require("../../config/mail");
const { MailError } = require("../../utils/errors");
const { ERROR_MESSAGES } = require("../../constants/messages");
const validator = require("validator");

const sendMail = async ({ to, subject, html, text, attachments }) => {

  if (!to || !validator.isEmail(to)) {
    throw new MailError(ERROR_MESSAGES.INVALID_EMAIL);
  }
  if (!subject) {
    throw new MailError(ERROR_MESSAGES.SUBJECT_REQUIRED);
  }
  if (!html && !text && !attachments) {
    throw new MailError(ERROR_MESSAGES.BODY_REQUIRED);
  }

  try {
    const info = await transporter.sendMail({
      from: `${process.env.EMAIL_FROM_NAME || "App Team"} <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: text || "",
      html: html || "",
      attachments: attachments || [],
    });

    return info;
  } catch (err) {
    throw new MailError(ERROR_MESSAGES.EMAIL_SEND_ERROR, err);
  }
};

module.exports = sendMail;
