const express = require("express");
const userRoutes = require("./user.routes");
const menuRoutes = require("./menu.routes");
const sessionRoutes = require("./session.routes");
const authRoutes = require("./auth.routes");
const configRoutes = require("./config.routes");
const fileRoutes = require("./file.routes");
const thirdPartyApiRoutes = require("./thirdPartyApi.routes");
const eventsRoutes = require("./events.routes");
const conversationRoutes = require("./conversation.routes");
const MessageRoutes = require("./message.routes");
const s3Routes = require("./s3.routes");

const router = express.Router();

router.use("/file", fileRoutes);
router.use("/users", userRoutes);
router.use("/menu", menuRoutes);
router.use("/sessions", sessionRoutes);
router.use("/auth", authRoutes);
router.use("/config", configRoutes);
router.use("/third-party-api", thirdPartyApiRoutes);
router.use("/events", eventsRoutes);
router.use("/conversations", conversationRoutes);
router.use("/messages", MessageRoutes);
router.use("/aws", s3Routes);

module.exports = router;