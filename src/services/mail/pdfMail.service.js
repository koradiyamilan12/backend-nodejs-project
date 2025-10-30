const puppeteer = require("puppeteer");
const sendMail = require("./mailService");

// Generate a PDF Buffer from HTML using Puppeteer

const generatePdfBuffer = async (htmlContent) => {
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();

  // Set the HTML content
  await page.setContent(htmlContent, { waitUntil: "networkidle0" });

  // Generate PDF buffer
  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true, // include background colors/images
  });

  await browser.close();
  return pdfBuffer;
};

// Send an email with PDF attachment generated from HTML

const sendPdfMail = async (user, htmlContent) => {
  const pdfBuffer = await generatePdfBuffer(htmlContent);

  await sendMail({
    to: user.email,
    subject: "📄 PDF Attachment Example",
    html: "<p>Please see attached PDF document.</p>",
    attachments: [
      {
        filename: "example.pdf",
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });
};

module.exports = { sendPdfMail };
