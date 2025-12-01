const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { ERROR_MESSAGES } = require("../constants/messages");

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 10 MB
});

// File filter
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if ([".pdf"].includes(ext)) cb(null, true);
  else cb(new Error(ERROR_MESSAGES.ONLY_PDF_FILES));
};

// Upload PDF middleware
const uploadPDF = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Upload Excel middleware
const uploadExcel = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if ([".xlsx", ".xls"].includes(ext)) cb(null, true);
    else cb(new Error(ERROR_MESSAGES.ONLY_EXCEL_FILES));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

module.exports = { uploadPDF, uploadExcel, upload };
