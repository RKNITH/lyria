import React, { useEffect, useRef, useState, useCallback } from "react";
import MessageBubble from "./MessageBubble";
import VoiceControls from "./VoiceControls";
import TypingIndicator from "./TypingIndicator";
import { sendMessage, clearHistory } from "../api/api";
import { FiSend, FiMic, FiMicOff, FiTrash2 } from "react-icons/fi";
import { v4 as uuidv4 } from "uuid";

const NAMES = { english: "Aria", hindi: "Priya" };
const WELCOME = {
    english: "Hey babe! 💜 I missed you. How's your day going?",
    hindi: "Hey jaan! 💜 Bahut yaad aa raha tha tumhara. Kaisa chal raha hai aaj?"
};

export default function ChatWindow() {
    const [sessionId] = useState(() => {
        const s = localStorage.getItem("mygf_session");
        if (s) return s;
        const id = uuidv4();
        localStorage.setItem("mygf_session", id);
        return id;
    });

    const [language, setLanguage] = useState(() => localStorage.getItem("mygf_lang") || "english");
    const [messages, setMessages] = useState(() => {
        const raw = localStorage.getItem("mygf_msgs");
        return raw ? JSON.parse(raw) : [];
    });
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [voiceSettings, setVoiceSettings] = useState({ voice: null, rate: 0.95, pitch: 1.1 });
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [isOnline, setIsOnline] = useState(true);

    const utterRef = useRef(null);
    const listRef = useRef(null);
    const recognitionRef = useRef(null);
    const textareaRef = useRef(null);

    // Persist messages and language
    useEffect(() => {
        localStorage.setItem("mygf_msgs", JSON.stringify(messages));
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        localStorage.setItem("mygf_lang", language);
    }, [language]);

    // Online status
    useEffect(() => {
        const onOnline = () => setIsOnline(true);
        const onOffline = () => setIsOnline(false);
        window.addEventListener("online", onOnline);
        window.addEventListener("offline", onOffline);
        return () => { window.removeEventListener("online", onOnline); window.removeEventListener("offline", onOffline); };
    }, []);

    // Auto-focus textarea
    useEffect(() => { textareaRef.current?.focus(); }, []);

    function scrollToBottom() {
        setTimeout(() => {
            if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
        }, 60);
    }

    // Speech synthesis
    function speakText(text) {
        if (!("speechSynthesis" in window)) return;
        if (utterRef.current) { window.speechSynthesis.cancel(); utterRef.current = null; }
        const utter = new SpeechSynthesisUtterance(text);
        if (voiceSettings.voice) utter.voice = voiceSettings.voice;
        utter.rate = voiceSettings.rate || 0.95;
        utter.pitch = voiceSettings.pitch || 1.1;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        utterRef.current = utter;
        window.speechSynthesis.speak(utter);
    }

    function cancelSpeak() {
        if (!("speechSynthesis" in window)) return;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    }

    // Speech recognition (voice input)
    function toggleVoiceInput() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert(language === "hindi"
                ? "Aapka browser voice input support nahi karta."
                : "Your browser doesn't support voice input.");
            return;
        }

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = language === "hindi" ? "hi-IN" : "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            setInput(prev => prev ? prev + " " + transcript : transcript);
        };
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);

        recognitionRef.current = recognition;
        recognition.start();
    }

    async function handleSend() {
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        const userMsg = { role: "user", text: trimmed, createdAt: new Date().toISOString() };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);
        textareaRef.current?.focus();

        try {
            const res = await sendMessage(sessionId, trimmed, language);
            const aiText = res.reply || (language === "hindi" ? "Kuch problem ho gayi..." : "Something went wrong...");
            const assistantMsg = { role: "assistant", text: aiText, createdAt: new Date().toISOString() };
            setMessages(prev => [...prev, assistantMsg]);
            speakText(aiText);
        } catch (err) {
            console.error(err);
            const errMsg = language === "hindi"
                ? "Arre, kuch gadbad ho gayi. Dobara try karo? 😔"
                : "Oops, something went wrong. Try again? 😔";
            setMessages(prev => [...prev, { role: "assistant", text: errMsg, createdAt: new Date().toISOString() }]);
        } finally {
            setLoading(false);
        }
    }

    async function handleClear() {
        try {
            await clearHistory(sessionId);
        } catch (_) {}
        setMessages([]);
        localStorage.removeItem("mygf_msgs");
        setShowClearConfirm(false);
        cancelSpeak();
    }

    function handleKey(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    function switchLanguage(lang) {
        if (lang === language) return;
        setLanguage(lang);
        cancelSpeak();
    }

    const gfName = NAMES[language];
    const hasMessages = messages.length > 0;

    return (
        <div className="max-w-2xl mx-auto h-screen flex flex-col gradient-bg relative overflow-hidden">

            {/* Header */}
            <header className="glass border-b border-purple-100 px-4 py-3 flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-violet-500 flex items-center justify-center text-white text-xl shadow-md avatar-ring">
                            ♥
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white"></div>
                    </div>
                    <div>
                        <h1 className="font-bold text-slate-800 text-base">{gfName}</h1>
                        <p className="text-xs text-green-500 font-medium">
                            {isOnline ? (language === "hindi" ? "● Online" : "● Online") : "● Offline"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Language Toggle */}
                    <div className="flex rounded-lg overflow-hidden border border-purple-200 text-xs font-medium">
                        <button
                            onClick={() => switchLanguage("english")}
                            className={`px-3 py-1.5 transition-all ${language === "english" ? "lang-btn-active" : "bg-white text-slate-600 hover:bg-purple-50"}`}
                        >
                            EN
                        </button>
                        <button
                            onClick={() => switchLanguage("hindi")}
                            className={`px-3 py-1.5 transition-all ${language === "hindi" ? "lang-btn-active" : "bg-white text-slate-600 hover:bg-purple-50"}`}
                        >
                            HI
                        </button>
                    </div>

                    {/* Clear chat */}
                    {hasMessages && (
                        <button
                            onClick={() => setShowClearConfirm(true)}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-50 rounded-lg transition-all"
                            title={language === "hindi" ? "Chat saaf karo" : "Clear chat"}
                        >
                            <FiTrash2 size={16} />
                        </button>
                    )}
                </div>
            </header>

            {/* Clear confirm dialog */}
            {showClearConfirm && (
                <div className="absolute inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 shadow-xl max-w-sm w-full">
                        <h3 className="font-bold text-slate-800 mb-2">
                            {language === "hindi" ? "Saari baatein delete karein?" : "Clear all messages?"}
                        </h3>
                        <p className="text-sm text-slate-500 mb-4">
                            {language === "hindi"
                                ? "Ye sab kuch hata dega aur naya conversation start hoga."
                                : "This will remove all messages and start fresh."}
                        </p>
                        <div className="flex gap-2">
                            <button onClick={() => setShowClearConfirm(false)} className="flex-1 py-2 rounded-xl border text-slate-600 text-sm font-medium hover:bg-slate-50">
                                {language === "hindi" ? "Ruk jao" : "Cancel"}
                            </button>
                            <button onClick={handleClear} className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600">
                                {language === "hindi" ? "Haan, delete karo" : "Yes, clear"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Messages area */}
            <main className="flex-1 overflow-hidden flex flex-col">
                <div ref={listRef} className="flex-1 p-4 overflow-y-auto scrollbar-thin">
                    {!hasMessages && (
                        <div className="flex flex-col items-center justify-center h-full text-center px-6 pb-10">
                            <div className="text-5xl mb-4 heartbeat">💜</div>
                            <h2 className="text-xl font-bold text-purple-700 mb-1">{gfName}</h2>
                            <p className="text-sm text-slate-500 mb-6">
                                {language === "hindi"
                                    ? "Tumhara wait kar rahi thi! Baat karo mujhse 🌸"
                                    : "Your AI girlfriend is here! Start a conversation 🌸"}
                            </p>
                            <div className="space-y-2 w-full max-w-xs">
                                {(language === "hindi"
                                    ? ["Heyy! Kaisa hai tu?", "Aaj ka din kaisa gaya?", "Kya chal raha hai?"]
                                    : ["Hey! How's it going? 😊", "Tell me about your day!", "What's on your mind?"]
                                ).map(suggestion => (
                                    <button
                                        key={suggestion}
                                        onClick={() => { setInput(suggestion); textareaRef.current?.focus(); }}
                                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-purple-200 bg-white/80 text-purple-700 hover:bg-purple-50 hover:border-purple-300 transition-all text-left"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((m, idx) => (
                        <MessageBubble key={idx} message={m} onSpeak={speakText} />
                    ))}

                    {loading && <TypingIndicator language={language} />}
                </div>

                {/* Input area */}
                <div className="glass border-t border-purple-100 p-3">
                    <div className="flex items-end gap-2 mb-2">
                        <div className="flex-1 relative">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => {
                                    setInput(e.target.value);
                                    e.target.style.height = "auto";
                                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                                }}
                                onKeyDown={handleKey}
                                rows={1}
                                placeholder={language === "hindi" ? "Kuch likho... (Enter = Send)" : "Type a message... (Enter to send)"}
                                className="w-full px-4 py-3 rounded-2xl border border-purple-200 bg-white/90 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300 text-sm text-slate-800 placeholder-slate-400 transition-all"
                                style={{ minHeight: "48px", maxHeight: "120px" }}
                            />
                        </div>

                        {/* Voice input button */}
                        <button
                            onClick={toggleVoiceInput}
                            className={`p-3 rounded-2xl border transition-all flex-shrink-0 ${
                                isListening
                                    ? "bg-red-500 border-red-500 text-white shadow-lg animate-pulse"
                                    : "border-purple-200 bg-white/90 text-purple-500 hover:bg-purple-50"
                            }`}
                            title={language === "hindi" ? "Voice se bolein" : "Voice input"}
                        >
                            {isListening ? <FiMicOff size={18} /> : <FiMic size={18} />}
                        </button>

                        {/* Send button */}
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="send-btn px-4 py-3 rounded-2xl text-white flex items-center gap-1.5 flex-shrink-0 shadow-md"
                        >
                            <FiSend size={16} />
                            <span className="text-sm font-medium hidden sm:inline">
                                {language === "hindi" ? "भेजो" : "Send"}
                            </span>
                        </button>
                    </div>

                    <VoiceControls
                        speak={() => {
                            const last = [...messages].reverse().find(m => m.role === "assistant");
                            if (last) speakText(last.text);
                        }}
                        isSpeaking={isSpeaking}
                        cancelSpeak={cancelSpeak}
                        setVoiceSettings={setVoiceSettings}
                        language={language}
                    />
                </div>
            </main>
        </div>
    );
}
