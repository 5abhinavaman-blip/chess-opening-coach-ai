<<<<<<< HEAD
# ♛ Chess Opening Coach AI

A full-stack AI-powered chess opening advisor that acts as your personal grandmaster — giving opening recommendations, coach analysis, flashcards, training plans, and more.

---

## 📸 Screenshots

> Run the app and visit `http://localhost:8000` to see the interface.
> Features dark chess-academy theme with gold accents, glassmorphism cards, and animated interactions.

---

## ✨ Features

### Core Features
| Feature | Description |
|---|---|
| **Opening Recommendation** | Enter any moves (e.g. `e4`, `e4 e5`, `d4 Nf6 c4`) and get 3 tailored openings with ECO codes, difficulty ratings, and full coach analysis |
| **Playing Style Selector** | Choose Aggressive 🔥 / Balanced ⚖️ / Positional 🏰 — significantly changes recommendations |
| **Opening Coach Analysis** | Strategic ideas, typical plans, strengths, weaknesses, common mistakes, middlegame themes, endgame tendencies per opening |

### Bonus Features
| Feature | Description |
|---|---|
| **ELI5 Explanation** | "Explain Like I'm 5" — beginner-friendly analogies for any opening |
| **Common Traps** | 2–3 tactical traps per opening (Scholar's Mate, Fried Liver, etc.) |
| **Famous Players** | Players known for each opening with short notes |
| **Opening Comparison** | Side-by-side comparison table of two openings across 6 categories |
| **7-Day Training Plan** | Personalized study schedule for any opening |
| **Flashcard Generator** | 8 study flashcards per opening (click to reveal answers) |
| **Chat History** | Sidebar with previous searches — click any to re-run |

---

## 🛠 Tech Stack

- **Backend**: FastAPI (Python) + Uvicorn
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **AI**: Google Gemini 1.5 Flash API
- **Storage**: In-memory session history

---

## 📁 File Structure

```
chess-coach/
├── backend/
│   ├── main.py           # FastAPI routes + validation
│   ├── prompts.py        # All AI prompt templates (7 specialized prompts)
│   ├── gemini_service.py # Gemini API integration
│   ├── models.py         # Pydantic request/response models
│   └── requirements.txt
│
├── frontend/
│   ├── index.html        # Single-page application
│   ├── style.css         # Dark chess-academy theme
│   └── script.js         # All frontend logic
│
├── .env.example          # Environment variable template
└── README.md
```

---

## 🔑 Gemini API Setup

1. Go to **[Google AI Studio](https://aistudio.google.com/app/apikey)**
2. Click **"Create API Key"**
3. Copy the key
4. Create a `.env` file in the `backend/` folder:
   ```
   GEMINI_API_KEY=your_key_here
   ```

---

## 🚀 Installation & Running

### Prerequisites
- Python 3.10+
- pip

### Steps

```bash
# 1. Clone / download the project
cd chess-coach

# 2. Set up the backend
cd backend
pip install -r requirements.txt

# 3. Create your .env file
cp ../.env.example .env
# Edit .env and add your GEMINI_API_KEY

# 4. Run the server
python main.py
# OR
uvicorn main:app --reload --port 8000

# 5. Open your browser
# Visit: http://localhost:8000
```

The FastAPI backend serves the frontend files directly — no separate frontend server needed.

---

## 🎮 Demo Script (2-Minute Video)

```
0:00 — Open http://localhost:8000
       Show the dark chess-academy interface

0:10 — Type "e4" in the moves box
       Select "Aggressive" style
       Click Analyze

0:30 — Show the 3 opening cards (Sicilian Dragon, King's Gambit, etc.)
       Open accordion: Strategic Ideas, Traps

0:45 — Click "🧒 ELI5" on one card → show the simple explanation

0:55 — Click "📚 Flashcards" → show the click-to-reveal cards

1:05 — Click "📅 Training Plan" → show the 7-day plan

1:15 — Select two openings with "⚔ Compare" buttons
       Click "Compare Openings" → show the table

1:35 — Change moves to "d4 Nf6 c4", switch to "Positional"
       Click Analyze again → show different results

1:50 — Show History sidebar — click a previous search
       It re-runs automatically

2:00 — Done!
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/analyze` | Main opening analysis |
| POST | `/api/eli5` | ELI5 explanation |
| POST | `/api/training-plan` | 7-day training plan |
| POST | `/api/flashcards` | Study flashcards |
| POST | `/api/compare` | Compare two openings |
| GET | `/api/history` | Session history |

---

## ✅ Input Validation

| Case | Behavior |
|---|---|
| Empty input | "Please enter at least one move" |
| Invalid notation (e.g. `xyz`) | "Invalid chess notation detected: 'xyz'" |
| Too long (>500 chars) | "Input too long. Please enter a maximum of 500 characters." |

---

## 🔮 Future Improvements

- [ ] Lichess/Chess.com board integration (show position visually)
- [ ] User accounts with persistent history (PostgreSQL)
- [ ] Opening repertoire builder
- [ ] Game import (PGN files) for position analysis
- [ ] Voice narration mode
- [ ] Multiplayer study rooms
- [ ] Mobile app (React Native)

---

## 📝 Assignment Checklist

- [x] Takes user input (moves + playing style)
- [x] Sends input to LLM API (Gemini 1.5 Flash)
- [x] Displays AI responses (opening cards)
- [x] Handles empty inputs gracefully
- [x] 3+ custom AI-powered features (Opening Rec, ELI5, Training Plan, Flashcards, Compare)
- [x] Web interface (HTML/CSS/JS served by FastAPI)
- [x] Suitable for 2-minute demo video

---

*Built with ♟ and Python*
=======
# chess-opening-coach-ai
Learn the openings in the best ways .
>>>>>>> b5495aab27431ff7b4e701bca4a6898fe94a47a8
