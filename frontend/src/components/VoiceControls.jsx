import React, { useEffect, useState } from "react";

export default function VoiceControls({ speak, isSpeaking, cancelSpeak, setVoiceSettings, language }) {
    const [voices, setVoices] = useState([]);
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [rate, setRate] = useState(0.95);
    const [pitch, setPitch] = useState(1.1);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        function loadVoices() {
            const v = window.speechSynthesis.getVoices();
            setVoices(v);

            // Prefer Hindi voice if language is hindi, else prefer female English voice
            if (language === "hindi") {
                const hiIdx = v.findIndex(vx => vx.lang?.startsWith("hi"));
                setSelectedIdx(hiIdx >= 0 ? hiIdx : 0);
            } else {
                const femIdx = v.findIndex(vx => /female|woman|girl|zira|samantha|victoria|karen|moira/i.test(vx.name));
                setSelectedIdx(femIdx >= 0 ? femIdx : 0);
            }
        }
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }, [language]);

    useEffect(() => {
        setVoiceSettings({ voice: voices[selectedIdx], rate, pitch });
    }, [voices, selectedIdx, rate, pitch]);

    const filteredVoices = voices.length > 0 ? voices : [];

    return (
        <div className="mt-2">
            <button
                onClick={() => setIsOpen(o => !o)}
                className="text-xs text-purple-500 hover:text-purple-700 flex items-center gap-1 transition-colors"
            >
                🎵 Voice Settings {isOpen ? "▲" : "▼"}
            </button>

            {isOpen && (
                <div className="mt-2 p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-3">
                    <div className="flex items-center gap-2">
                        <select
                            className="flex-1 text-xs p-2 rounded-lg border border-purple-200 bg-white focus:outline-none focus:ring-1 focus:ring-purple-400"
                            value={selectedIdx}
                            onChange={(e) => setSelectedIdx(Number(e.target.value))}
                        >
                            {filteredVoices.map((v, i) => (
                                <option key={v.name + i} value={i}>
                                    {v.name} {v.lang ? `(${v.lang})` : ""}
                                </option>
                            ))}
                            {filteredVoices.length === 0 && <option>Loading voices...</option>}
                        </select>

                        <button
                            onClick={() => isSpeaking ? cancelSpeak() : speak()}
                            className={`px-3 py-2 rounded-lg text-xs font-medium text-white transition-all ${
                                isSpeaking
                                    ? "bg-red-500 hover:bg-red-600"
                                    : "bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90"
                            }`}
                        >
                            {isSpeaking ? "⏹ Stop" : "▶ Play"}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-[10px] text-purple-600 font-medium">Speed: {rate}x</label>
                            <input
                                type="range" min="0.6" max="1.6" step="0.05" value={rate}
                                onChange={(e) => setRate(Number(e.target.value))}
                                className="w-full accent-purple-500"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-purple-600 font-medium">Pitch: {pitch}</label>
                            <input
                                type="range" min="0.6" max="2.0" step="0.1" value={pitch}
                                onChange={(e) => setPitch(Number(e.target.value))}
                                className="w-full accent-pink-500"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
