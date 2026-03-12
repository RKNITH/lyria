import axios from "axios";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export async function sendMessage(sessionId, message, language = "english") {
    const res = await axios.post(`${BACKEND}/api/chat`, { sessionId, message, language }, { timeout: 60000 });
    return res.data;
}

export async function clearHistory(sessionId) {
    const res = await axios.post(`${BACKEND}/api/clear`, { sessionId });
    return res.data;
}

export async function getHistory(sessionId) {
    const res = await axios.get(`${BACKEND}/api/history`, { params: { sessionId } });
    return res.data;
}
