import React from "react";

function formatTime(dateStr) {
    const d = new Date(dateStr || Date.now());
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageBubble({ message, onSpeak }) {
    const isUser = message.role === "user";

    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3 msg-enter`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 flex-shrink-0 shadow-sm">
                    ♥
                </div>
            )}
            <div className={`max-w-[78%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div
                    className={`px-4 py-3 rounded-2xl shadow-sm ${
                        isUser
                            ? "msg-bubble-user text-white rounded-tr-sm"
                            : "msg-bubble-ai text-slate-800 rounded-tl-sm"
                    }`}
                >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                </div>
                <div className={`flex items-center gap-2 mt-1 ${isUser ? "flex-row-reverse" : ""}`}>
                    <span className="text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
                    {!isUser && onSpeak && (
                        <button
                            onClick={() => onSpeak(message.text)}
                            className="text-[10px] text-purple-400 hover:text-purple-600 transition-colors"
                            title="Read aloud"
                        >
                            🔊
                        </button>
                    )}
                </div>
            </div>
            {isUser && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-xs font-bold ml-2 mt-1 flex-shrink-0 shadow-sm">
                    You
                </div>
            )}
        </div>
    );
}
