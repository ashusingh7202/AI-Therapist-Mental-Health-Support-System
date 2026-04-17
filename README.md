# 🧠 AI Therapist — Mental Health Companion

An empathetic AI-powered mental health support chatbot built with **Node.js + Express** on the backend and **HTML/CSS/Vanilla JS** on the frontend, powered by **Groq (Llama 3.3 70B)**.

---

## ✨ Features

- 💬 **Empathetic AI Conversations** — Llama 3.3 70B via Groq with a mental-health system prompt
- 😰 **Emotion Detection** — Keyword-based mood tagging on user messages
- 🚨 **Crisis Detection** — Instantly shows helplines if self-harm keywords detected (bypasses AI)
- 💡 **Suggestion Chips** — Quick-start prompts on the welcome screen
- 🗑️ **Session Reset** — Clear chat and start fresh any time
- 🔒 **Rate Limiting & Security** — Helmet, CORS, express-rate-limit
- 📱 **Fully Responsive** — Works on mobile and desktop

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Get a free Groq API key
Go to https://console.groq.com → Sign up → API Keys → Create API Key

### 3. Add your key to `.env`
```env
PORT=3000
GROQ_API_KEY=your_groq_key_here
```

### 4. Start the server
```bash
npm start
```

### 5. Open in browser
```
http://localhost:3000
```

---

## 🏗️ Project Structure

```
aitherapist/
├── app.js
├── package.json
├── .env
├── controllers/
│   ├── chatController.js   ← Crisis detection + emotion analysis
│   └── groqController.js   ← Groq API (Llama 3.3 70B)
├── routes/
│   └── chatRoutes.js
└── public/
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

---

## ⚠️ Disclaimer

AI Therapist is a **supportive conversation tool**, not a substitute for professional mental health care.

- 🇮🇳 **iCall India:** 9152987821
- 🇮🇳 **AASRA:** 9820466626
- 🇺🇸 **988 Lifeline:** 988
- 🌐 **Crisis Text Line:** Text HOME to 741741

