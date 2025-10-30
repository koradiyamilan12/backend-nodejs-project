const express = require("express");
const { uploadPDF, uploadExcel } = require("../middlewares/uploadMiddleware");
const {
  uploadAndReadPDF,
  writeAndDownloadPDF,
  uploadAndReadExcel,
  writeAndDownloadExcel,
} = require("../controllers/file.controller");

const router = express.Router();

router.post("/pdf/upload", uploadPDF.array("files", 2), uploadAndReadPDF);
router.post("/pdf/download", writeAndDownloadPDF);

router.post("/excel/upload", uploadExcel.array("files", 2), uploadAndReadExcel);
router.post("/excel/download", writeAndDownloadExcel);

module.exports = router;
