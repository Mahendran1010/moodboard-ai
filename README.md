# 🧠 MoodBoard AI — Emotion-Aware Meeting Debrief Tool

An AI-powered web application that analyzes meeting transcripts to provide emotional intelligence insights, speaker breakdowns, and actionable follow-ups.

## 🚀 Features
- Paste any meeting transcript and get instant AI analysis
- Emotion breakdown per speaker with radar charts
- Emotional arc of the meeting over time
- Decisions and tensions panel
- Kanban-style follow-up board (High / Medium / Low)
- Meeting history with MongoDB persistence
- Export results as JSON

## 🛠️ Tech Stack
- **Frontend**: React (Vite)
- **Backend**: Node.js + Express
- **Database**: MongoDB + Mongoose
- **AI**: Groq API (LLaMA 3.3 70B)
- **Charts**: Recharts

## ⚙️ Setup Instructions

### 1. Clone the repository
git clone https://github.com/Mahendran1010/moodboard-ai.git
cd moodboard-ai

### 2. Setup the server
cd server
npm install

Create a .env file:
MONGO_URI=your_mongodb_atlas_uri
GROQ_API_KEY=your_groq_api_key

Start the server:
npm run dev

### 3. Setup the client
cd ../client
npm install
npm run dev

### 4. Open the app
http://localhost:5173

## 🔑 Environment Variables
| Variable | Description |
|---|---|
| MONGO_URI | MongoDB Atlas connection string |
| GROQ_API_KEY | Groq API key from console.groq.com |

## 🧠 AI & Prompt Engineering
The app uses LLaMA 3.3 70B via Groq API.

The prompt is carefully engineered to:
- Return strict JSON with no markdown or extra text
- Analyze emotions per speaker with percentage breakdowns
- Generate an emotional arc across meeting segments
- Flag tensions and prioritize follow-ups by urgency

## 📐 Design Decisions

### Why Groq instead of OpenAI/Anthropic?
Groq provides free API access with very fast inference using LLaMA 3.3 70B — ideal for development and testing without upfront costs.

### Why raw API calls instead of LangChain?
The exercise specifically required raw API calls to demonstrate understanding of LLM integration without abstraction layers.

### Why MongoDB?
Meeting analysis results are document-shaped (nested JSON) — MongoDB is a natural fit for storing and retrieving this kind of data efficiently.

## 🌟 What I Would Improve With More Time
- Add real-time streaming of AI response using SSE
- Add speaker comparison across multiple meetings
- Add user authentication
- Add better mobile responsiveness
- Add unit tests for API endpoints
