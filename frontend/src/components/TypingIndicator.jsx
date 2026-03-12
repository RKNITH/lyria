import React from "react";

export default function TypingIndicator({ language }) {
    return (
        <div className="flex justify-start mb-3 msg-enter">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 flex-shrink-0 shadow-sm">
                ♥
            </div>
            <div className="msg-bubble-ai px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                <div className="flex items-center gap-1 h-4">
                    <div className="w-2 h-2 rounded-full bg-purple-400 typing-dot"></div>
                    <div className="w-2 h-2 rounded-full bg-pink-400 typing-dot"></div>
                    <div className="w-2 h-2 rounded-full bg-purple-400 typing-dot"></div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                    {language === "hindi" ? "likh rahi hoon..." : "typing..."}
                </p>
            </div>
        </div>
    );
}
