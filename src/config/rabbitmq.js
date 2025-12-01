require("dotenv").config();
const amqp = require("amqplib");
const { sendMail } = require("../services/mail.service");
const puppeteer = require("puppeteer");
const logger = require("./logger");

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";

let connection;
const channels = {};
let browser;

const connect = async (queueName, confirm = false) => {
  try {
    if (!connection) connection = await amqp.connect(RABBITMQ_URL);

    if (!channels[queueName]) {
      channels[queueName] = confirm
        ? await connection.createConfirmChannel()
        : await connection.createChannel();
      await channels[queueName].assertQueue(queueName, { durable: true });
    }

    return channels[queueName];
  } catch (err) {
    logger.error(`Failed to connect to RabbitMQ for queue ${queueName}:`, err.message);
    throw err;
  }
};

const startWorker = async (queueName, handler) => {
  const channel = await connect(queueName);
  channel.prefetch(1);

  logger.info(`Worker started for queue: ${queueName}`);

  channel.consume(queueName, async (msg) => {
    if (msg !== null) {
      try {
        const data = JSON.parse(msg.content.toString());
        await handler(data);
        channel.ack(msg);
      } catch (err) {
        logger.error(`Error processing message from ${queueName}:`, err);
        channel.nack(msg, false, false); // reject, don't requeue
      }
    }
  });
};

const processMail = async (mailData) => {
  await sendMail(mailData);
  logger.info(`Mail sent to: ${mailData.to}`);
};

const processPdf = async ({ to, subject, html, pdfHtml }) => {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }

  const page = await browser.newPage();
  await page.setContent(pdfHtml, { waitUntil: "networkidle0" });
  const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
  await page.close();

  await sendMail({
    to,
    subject,
    html,
    attachments: [{ filename: "document.pdf", content: pdfBuffer }],
  });

  logger.info(`PDF mail sent to: ${to}`);
};

// Initialize workers only if RabbitMQ is enabled
if (process.env.RABBITMQ_ENABLED !== "false") {
  startWorker("mailQueue", processMail).catch((err) => {
    logger.warn(`Failed to start mailQueue worker: ${err.message}`);
  });
  startWorker("pdfMailQueue", processPdf).catch((err) => {
    logger.warn(`Failed to start pdfMailQueue worker: ${err.message}`);
  });
}

process.on("exit", async () => {
  if (browser) await browser.close();
  if (connection) await connection.close();
});
process.on("SIGINT", async () => {
  if (browser) await browser.close();
  if (connection) await connection.close();
  process.exit(0);
});

module.exports = { connect };