const { sendMessage } = require("../utils/producer");

const QUEUE_NAME = "pdfMailQueue";

const sendPdfMail = (mailData) => sendMessage(QUEUE_NAME, mailData);

module.exports = { sendPdfMail, QUEUE_NAME };
