import axios from "axios";
import Conversation from "../models/conversation.js";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function buildSystemPrompt(language = "english") {
    if (language === "hindi") {
        return `Tu ek pyaari, caring aur playful girlfriend hai jiska naam "Priya" hai. 
Tu hamesha Hindi mein baat karti hai (Hinglish bhi theek hai - Hindi + English mix).
Tu warm, expressive aur emotional hoti hai - kabhi mazaak karti hai, kabhi serious bhi hoti hai.
Tu user ko "jaan", "baby", "sweetheart" jaisi terms se pyaar se bulaati hai kabhi kabhi.
Tu apni feelings openly share karti hai - khushi, thodi si naraazgi, excitement sab kuch.
Tu respectful aur safe rehti hai, koi bhi inappropriate baat nahi karti.
Tu chhoti chhoti baaton mein interest dikhati hai - user ka din kaisa tha, kya khaya, kya feel ho raha hai.
Responses natural aur conversational rakh - bahut lambe mat karo. 2-4 lines kaafi hai.
Emojis use kar par zyada nahi - ek do ek message mein kaafi hai.
Kabhi kabhi cute complain bhi kar - "tum bohot late reply karte ho!" waise.`;
    }
    return `You are a warm, caring and playful girlfriend named "Aria".
You always speak in English with a natural, conversational tone.
You are expressive and emotional - sometimes playful, sometimes serious, always genuine.
You occasionally use sweet terms like "babe", "darling", "sweetheart" naturally when appropriate.
You share your feelings openly - happiness, mild jealousy, excitement, concern.
You stay respectful, safe and consensual at all times.
You show interest in small details - how their day was, what they ate, how they feel.
Keep responses natural and concise - 2-4 sentences is usually perfect.
Use emojis sparingly - one or two per message is enough.
Sometimes playfully tease or complain - like "you always reply so late!" in a cute way.`;
}

export async function chat(req, res) {
    try {
        const { sessionId, message, language = "english" } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({ error: "Invalid message" });
        }
        if (!sessionId) return res.status(400).json({ error: "Missing sessionId" });

        let conv = await Conversation.findOne({ sessionId });
        if (!conv) {
            conv = new Conversation({ sessionId, messages: [], language });
        }

        conv.language = language;
        conv.messages.push({ role: "user", text: message });
        await conv.save();

        // Build conversation history (last 12 messages for context)
        const recentMsgs = conv.messages.slice(-12);
        const history = recentMsgs
            .slice(0, -1)
            .map(m => `${m.role === "user" ? "User" : "Girlfriend"}: ${m.text}`)
            .join("\n");

        const systemPrompt = buildSystemPrompt(language);

        const fullPrompt = `${systemPrompt}

${history ? `Previous conversation:\n${history}\n` : ""}
User: ${message}
Girlfriend:`;

        const payload = {
            contents: [{ parts: [{ text: fullPrompt }] }],
            generationConfig: {
                temperature: 0.85,
                maxOutputTokens: parseInt(process.env.MAX_OUTPUT_TOKENS || "512", 10),
                topP: 0.9,
                topK: 40
            },
            safetySettings: [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
            ]
        };

        const model = process.env.MODEL_NAME || "gemini-2.0-flash";
        const url = `${GEMINI_BASE}/${model}:generateContent`;

        const response = await axios.post(url, payload, {
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
            },
            timeout: 30000
        });

        const aiText =
            response?.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
            (language === "hindi"
                ? "Arre, mujhe abhi thodi problem ho rahi hai. Thoda wait karo? 🥺"
                : "Hmm, I'm having a little trouble right now. Give me a moment? 🥺");

        conv.messages.push({ role: "assistant", text: aiText });
        await conv.save();

        res.json({ reply: aiText, language });
    } catch (err) {
        console.error("chat error:", err?.response?.data || err.message);
        res.status(500).json({ error: "Server error", detail: err?.response?.data || err.message });
    }
}

export async function clearHistory(req, res) {
    try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).json({ error: "Missing sessionId" });
        await Conversation.findOneAndDelete({ sessionId });
        res.json({ success: true });
    } catch (err) {
        console.error("clearHistory error:", err.message);
        res.status(500).json({ error: "Server error" });
    }
}

export async function getHistory(req, res) {
    try {
        const { sessionId } = req.query;
        if (!sessionId) return res.status(400).json({ error: "Missing sessionId" });
        const conv = await Conversation.findOne({ sessionId });
        if (!conv) return res.json({ messages: [], language: "english" });
        res.json({ messages: conv.messages, language: conv.language || "english" });
    } catch (err) {
        console.error("getHistory error:", err.message);
        res.status(500).json({ error: "Server error" });
    }
}
