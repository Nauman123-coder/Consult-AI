# Scholar — AI University Consultant

A complete end-to-end AI-powered consultant that helps high school graduates find the best matching universities.

---

## Features

- **AI Chat Consultant** — Streaming chat powered by Claude claude-sonnet-4-20250514 with your full profile as context
- **Document Intelligence** — Upload transcripts, test scores, essays, awards, certificates (PDF, DOCX, TXT, images); AI extracts and auto-fills your profile
- **Smart Matching** — AI analyzes your profile against 200+ universities worldwide and gives ranked matches (Dream / Target / Safety)
- **Deep Profile Analysis** — Detailed strengths, weaknesses, improvement roadmap, and next steps
- **Custom Filters** — Filter by country, field, budget, scholarship availability
- **Local Storage** — Everything stored in `~/.consultant_agent/profile.db` (SQLite), no cloud required
- **Beautiful UI** — Dark, premium design with smooth animations

---

## Requirements

| Tool | Version |
|------|---------|
| Python | 3.9+ |
| Node.js | 18+ |
| npm | 9+ |
| Anthropic API Key | Required |

---

## Setup & Run

### Step 1 — Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Backend runs at: **http://localhost:8000**

### Step 2 — Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### Step 3 — Open App

Visit **http://localhost:5173** and enter your Anthropic API key.

---

## Or use the shell scripts:

```bash
chmod +x start_backend.sh start_frontend.sh
./start_backend.sh   # Terminal 1
./start_frontend.sh  # Terminal 2
```

---

## Project Structure

```
consultant-agent/
├── backend/
│   ├── main.py              # FastAPI server, all endpoints
│   ├── university_db.py     # 200+ university database
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Root + onboarding gate
│   │   ├── store/index.js   # Zustand global state
│   │   ├── utils/api.js     # API client + streaming
│   │   ├── components/
│   │   │   ├── Sidebar.jsx  # Navigation + profile completeness
│   │   │   └── TopBar.jsx   # Header bar
│   │   └── pages/
│   │       ├── Onboarding.jsx     # API key entry
│   │       ├── Dashboard.jsx      # Page router
│   │       ├── DashboardHome.jsx  # Overview + stats
│   │       ├── ChatPage.jsx       # AI consultant chat
│   │       ├── DocumentsPage.jsx  # Upload & manage
│   │       ├── ProfilePage.jsx    # Academic profile builder
│   │       ├── MatchesPage.jsx    # University matches
│   │       └── AnalysisPage.jsx   # Profile analysis
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── start_backend.sh
├── start_frontend.sh
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| GET | `/profile` | Get profile + documents |
| POST | `/profile/update-bulk` | Save profile fields |
| POST | `/documents/upload` | Upload + AI analyze document |
| DELETE | `/documents/{id}` | Remove document |
| GET | `/chat/history` | Get chat history |
| POST | `/chat/message` | Stream chat (SSE) |
| POST | `/match/universities` | Run AI university matching |
| GET | `/match/saved` | Get saved matches |
| POST | `/profile/analyze` | Run deep profile analysis |

---

## Data Storage

All data stored locally at `~/.consultant_agent/`:
- `profile.db` — SQLite database (profile, docs, chat, matches)
- `uploads/` — Uploaded document files

---

## Getting Your API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account or log in
3. Navigate to API Keys
4. Create a new key and paste it into Scholar

---

## Tips for Best Results

1. **Upload your transcript first** — the AI auto-extracts your GPA
2. **Be specific in your profile** — the more detail, the better the matches
3. **Upload all test scores** — SAT, ACT, IELTS, TOEFL all matter
4. **Chat with the consultant** — ask for specific advice, essay feedback, deadlines
5. **Run re-analysis** after adding new documents for updated insights
