const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/authMiddleware");
const { createUser, getUsers, getUserById, updateUser, deleteUser, paginatedUsers, upsertUser, bulkUpsertUsers, } = userController;

router.put("/bulk-upsert", authMiddleware, bulkUpsertUsers);

router.get("/", authMiddleware, getUsers);
router.post("/", authMiddleware, createUser);

router.put("/upsert", authMiddleware, upsertUser);
router.post("/filter", authMiddleware, paginatedUsers);

router.put("/:id", authMiddleware, updateUser);
router.get("/:id", authMiddleware, getUserById);
router.delete("/:id", authMiddleware, deleteUser);

module.exports = router;
