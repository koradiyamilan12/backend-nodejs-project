const path = require("path");
const fs = require("fs");
const pdf = require("pdf-parse");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
const QuickChart = require("quickchart-js");
const { ERROR_MESSAGES } = require("../constants/messages");

const uploadsDir = path.join(__dirname, "../uploads");
const exportsDir = path.join(__dirname, "../exports");

// Ensure required directories exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(exportsDir)) {
  fs.mkdirSync(exportsDir, { recursive: true });
}

const readPDF = async(fileName) => {
  const filePath = path.join(uploadsDir, fileName);
  if (!fs.existsSync(filePath)) throw new Error(ERROR_MESSAGES.FILE_NOT_UPLOADED);

  const buffer = fs.readFileSync(filePath);
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch {
    throw new Error(ERROR_MESSAGES.PDF_READ_ERROR);
  }
};

const writePDF = async(title, content, users, fileName = `export_${Date.now()}.pdf`) => {
  const filePath = path.join(exportsDir, fileName);

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      if (title) doc.fontSize(18).font("Helvetica-Bold").text(title, { align: "center" }).moveDown();
      if (content) doc.fontSize(12).font("Helvetica").text(content).moveDown();

      if (users?.length) {
        doc.font("Helvetica-Bold").text("User Details:");
        users.forEach((u) => {
          doc.font("Helvetica").fontSize(11).text(`ID: ${u.id} | Name: ${u.name} | Age: ${u.age}`);
        });
      }

      doc.end();
      stream.on("finish", () => resolve(filePath));
      stream.on("error", () => reject(new Error(ERROR_MESSAGES.PDF_WRITE_ERROR)));
    } catch {
      reject(new Error(ERROR_MESSAGES.PDF_WRITE_ERROR));
    }
  });
};

const readExcel = async(fileName, expectedHeaders = []) => {
  const filePath = path.join(uploadsDir, fileName);
  if (!fs.existsSync(filePath)) throw new Error(ERROR_MESSAGES.FILE_NOT_UPLOADED);

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];

    const headers = worksheet.getRow(1).values.slice(1).map((h) => String(h).trim());
    if (expectedHeaders.length && headers.join("|") !== expectedHeaders.join("|")) {
      throw new Error(ERROR_MESSAGES.INVALID_EXCEL_HEADER);
    }

    const data = [];
    let currencyTotal = 0;

    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;
      const rowData = row.values.slice(1);

      if (!rowData || rowData.every((val) => val === null || val === "")) return;

      data.push(rowData);

      const currencyIndex = headers.indexOf("Currency");
      if (currencyIndex !== -1 && typeof rowData[currencyIndex] === "number") {
        currencyTotal += rowData[currencyIndex];
      }
    });

    if (data.length === 0) throw new Error(ERROR_MESSAGES.NO_EXCEL_DATA);

    return { headers, data, currencyTotal };
  } catch {
    throw new Error(ERROR_MESSAGES.EXCEL_READ_ERROR);
  }
};

const writeExcel = async(headers, rows, fileName = `export_${Date.now()}.xlsx`) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Data");

    sheet.addRow(["S.No", ...headers]).eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { vertical: "middle", horizontal: "center" };
    });

    const currencyColIndex = headers.findIndex((h) => h.toLowerCase() === "currency") + 2;

    rows.forEach((row, idx) => {
      const excelRow = sheet.addRow([idx + 1, ...row]);

      if ((idx + 1) % 2 === 0) {
        excelRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEEEEE" } };
      }

      if (currencyColIndex) {
        const cell = excelRow.getCell(currencyColIndex);
        if (typeof cell.value === "number") {
          cell.numFmt = "\"₹\"#,##0.00;[Red]-\"₹\"#,##0.00";
        }
      }
    });

    if (currencyColIndex) {
      const totalRow = sheet.addRow([]);
      totalRow.getCell(1).value = "Total";
      totalRow.getCell(currencyColIndex).value = {
        formula: `SUM(${sheet.getColumn(currencyColIndex).letter}2:${sheet.getColumn(currencyColIndex).letter}${rows.length + 1})`,
      };
      totalRow.font = { bold: true };
      totalRow.getCell(currencyColIndex).numFmt = "\"₹\"#,##0.00;[Red]-\"₹\"#,##0.00";
    }

    const chartSheet = workbook.addWorksheet("Charts");
    const currencyIndex = headers.findIndex((h) => h.toLowerCase() === "currency");
    const labels = rows.map((r) => r[0]);
    const values = rows.map((r) => r[currencyIndex]);

    const qc = new QuickChart();
    qc.setConfig({
      type: "bar",
      data: { labels, datasets: [{ label: "Currency", data: values, backgroundColor: "#00095cff" }] },
      options: { plugins: { title: { display: true, text: "Currency Summary" } } },
    });

    const chartImage = await qc.toBinary();
    const imageId = workbook.addImage({ buffer: chartImage, extension: "png" });
    chartSheet.addImage(imageId, { tl: { col: 1, row: 1 }, ext: { width: 600, height: 400 } });

    const filePath = path.join(exportsDir, fileName);
    await workbook.xlsx.writeFile(filePath);
    return filePath;
  } catch {
    throw new Error(ERROR_MESSAGES.EXCEL_WRITE_ERROR);
  }
};

module.exports = { readPDF, writePDF, readExcel, writeExcel };
