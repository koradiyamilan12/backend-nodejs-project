// require("dotenv").config();
// const { startWorker } = require("../utils/worker");
// const { sendMail } = require("../services/mailService");
// const puppeteer = require("puppeteer");

// let browser;

// const processPdf = async ({ to, subject, html, pdfHtml }) => {
//   if (!browser) {
//     browser = await puppeteer.launch({
//       headless: "new",
//       args: ["--no-sandbox", "--disable-setuid-sandbox"],
//     });
//   }

//   const page = await browser.newPage();
//   await page.setContent(pdfHtml, { waitUntil: "networkidle0" });
//   const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
//   await page.close();

//   await sendMail({
//     to,
//     subject,
//     html,
//     attachments: [{ filename: "document.pdf", content: pdfBuffer }],
//   });

//   logger.info(`PDF email sent to: ${to}`);
// };

// startWorker("pdfMailQueue", processPdf);
