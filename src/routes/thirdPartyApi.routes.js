const express = require("express");
const router = express.Router();
const userController = require("../controllers/thirdPartyApi.controller");
const authMiddleware = require("../middlewares/authMiddleware");
const { getPosts, getPostById, createPost, updatePost, deletePost, sendApiRequest } = userController;

router.get("/", authMiddleware, getPosts);
router.get("/:id", authMiddleware, getPostById);
router.post("/", authMiddleware, createPost);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);

router.post("/general", sendApiRequest);

module.exports = router;