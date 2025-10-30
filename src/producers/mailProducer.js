const { sendMessage } = require("../utils/producer");

const QUEUE_NAME = "mailQueue";

const sendWelcomeMail = (mailData) => sendMessage(QUEUE_NAME, mailData);

module.exports = { sendWelcomeMail, QUEUE_NAME };

