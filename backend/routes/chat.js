import express from "express";
import { chat, clearHistory, getHistory } from "../controllers/chatController.js";

const router = express.Router();

router.post("/chat", chat);
router.post("/clear", clearHistory);
router.get("/history", getHistory);

export default router;
