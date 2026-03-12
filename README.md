# AI Girlfriend 💜 — Upgraded

A bilingual (English 🇬🇧 + Hindi 🇮🇳) AI girlfriend chat app powered by Google Gemini.

## ✨ New Features

- **🌐 Hindi Support** — Switch between English (Aria) and Hindi (Priya) with one click
- **🎙️ Voice Input** — Speak your message using your microphone (browser Speech Recognition)
- **🔊 Voice Output** — AI replies spoken aloud with adjustable speed/pitch
- **💅 Beautiful UI** — Gradient background, glass-morphism, smooth animations
- **💬 Typing Indicator** — Animated dots while AI is thinking
- **🗑️ Clear Chat** — Delete conversation history with confirmation
- **💡 Suggestions** — Starter messages shown when chat is empty
- **📱 Mobile Friendly** — Works on phone and desktop
- **🔄 Persistent Sessions** — Conversation saved to MongoDB + localStorage

## 🚀 Setup

### Backend
```bash
cd backend
npm install
# Edit .env with your keys
npm run dev
```

### Frontend
```bash
cd frontend
npm install
# Edit ..env → rename to .env and set VITE_BACKEND_URL=http://localhost:4000
npm run dev
```

## ⚙️ Environment Variables

**backend/.env**
```
PORT=4000
GEMINI_API_KEY=your_gemini_api_key
MODEL_NAME=gemini-2.0-flash
MAX_OUTPUT_TOKENS=512
MONGO_URI=your_mongodb_uri
```

**frontend/.env**
```
VITE_BACKEND_URL=http://localhost:4000
```

## 🗣️ Language Modes

| Language | Name | Style |
|----------|------|-------|
| English  | Aria | Warm, playful, uses babe/darling |
| Hindi    | Priya | Hinglish mix, uses jaan/baby |

## 📡 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/chat | Send message + get reply |
| GET | /api/history | Fetch chat history |
| POST | /api/clear | Clear conversation |
