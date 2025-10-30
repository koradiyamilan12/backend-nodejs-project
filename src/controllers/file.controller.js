const { readPDF, writePDF, readExcel, writeExcel } = require("../services/file.service");
const generalResponse = require("../utils/generalResponse");
const {
  getOkResponse,
  getInvalidRequestResponse,
  getInternalServerErrorResponse,
} = require("../utils/response");
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require("../constants/messages");

const EXPECTED_EXCEL_HEADERS = ["Name", "Email", "Age", "Currency"];

const uploadAndReadPDF = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return generalResponse(res, null, getInvalidRequestResponse(ERROR_MESSAGES.FILE_NOT_UPLOADED));
  }

  try {
    const results = [];
    for (const file of req.files) {
      try {
        const text = await readPDF(file.filename);
        results.push({ file: file.originalname, text, success: true });
      } catch {
        results.push({ file: file.originalname, text: null, success: false });
      }
    }

    return generalResponse(res, results, getOkResponse(SUCCESS_MESSAGES.PDF_READ_SUCCESS));
  } catch {
    return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.PDF_READ_ERROR));
  }
};

const writeAndDownloadPDF = async (req, res) => {
  try {
    const { title, content, users } = req.body;
    if (!title && !content && (!users || users.length === 0)) {
      return generalResponse(res, null, getInvalidRequestResponse(ERROR_MESSAGES.BAD_REQUEST));
    }

    const fileName = `export_${Date.now()}.pdf`;
    const filePath = await writePDF(title, content, users, fileName);

    res.download(filePath, (err) => {
      if (err) {
        return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.PDF_WRITE_ERROR));
      }
    });
  } catch {
    return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.PDF_WRITE_ERROR));
  }
};

const uploadAndReadExcel = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return generalResponse(res, null, getInvalidRequestResponse(ERROR_MESSAGES.FILE_NOT_UPLOADED));
  }

  try {
    const results = [];
    for (const file of req.files) {
      try {
        const { headers, data, currencyTotal } = await readExcel(file.filename, EXPECTED_EXCEL_HEADERS);
        results.push({ file: file.originalname, headers, data, currencyTotal, success: true });
      } catch {
        results.push({ file: file.originalname, success: false });
      }
    }

    return generalResponse(res, results, getOkResponse(SUCCESS_MESSAGES.EXCEL_READ_SUCCESS));
  } catch {
    return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.EXCEL_READ_ERROR));
  }
};

const writeAndDownloadExcel = async (req, res) => {
  try {
    const { headers, rows } = req.body;

    if (!headers || !Array.isArray(headers) || headers.length === 0) {
      return generalResponse(res, null, getInvalidRequestResponse(ERROR_MESSAGES.BAD_REQUEST));
    }

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return generalResponse(res, null, getInvalidRequestResponse(ERROR_MESSAGES.NO_EXCEL_DATA));
    }

    const fileName = `export_${Date.now()}.xlsx`;
    const filePath = await writeExcel(headers, rows, fileName);

    res.download(filePath, (err) => {
      if (err) {
        return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.EXCEL_WRITE_ERROR));
      }
    });
  } catch {
    return generalResponse(res, null, getInternalServerErrorResponse(ERROR_MESSAGES.EXCEL_WRITE_ERROR));
  }
};

module.exports = {
  uploadAndReadPDF,
  writeAndDownloadPDF,
  uploadAndReadExcel,
  writeAndDownloadExcel,
};
