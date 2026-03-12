import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import chatRoutes from "./routes/chat.js";
import { connectDB } from "./config/db.js";

dotenv.config();
const app = express();

// CORS - allow all origins (configure in production)
app.use(cors({
    origin: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "2mb" }));

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

if (!process.env.GEMINI_API_KEY) {
    console.warn("⚠️  GEMINI_API_KEY not set. Please add it to .env");
}
if (!MONGO_URI) {
    console.warn("⚠️  MONGO_URI not set. Conversations won't persist.");
}

if (MONGO_URI) connectDB(MONGO_URI);

app.use("/api", chatRoutes);

app.get("/", (req, res) => res.json({
    status: "ok",
    name: "AI Girlfriend Backend",
    serverTime: new Date(),
    features: ["english", "hindi", "voice", "persistent-history"]
}));

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => console.log(`💜 Backend running on port ${PORT}`));
