const express = require("express");
const { getFileUrlFromAws, uploadFileToAws, deleteFileFromAws,
} = require("../controllers/s3.controller");
const { upload } = require("../middlewares/uploadMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/:fileName", authMiddleware, getFileUrlFromAws);
router.post("/upload", authMiddleware, upload.array("files", 5), uploadFileToAws);
router.delete("/", authMiddleware, deleteFileFromAws);

module.exports = router;
