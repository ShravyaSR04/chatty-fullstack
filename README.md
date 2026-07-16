# Chatty — A Claude-Inspired AI Chatbot

A full-stack chat app with a React + Tailwind frontend and a FastAPI backend.
The UI is modeled after Claude.ai: a sidebar for chat history, rounded
message bubbles, Markdown rendering, and a clean light/dark theme.

```
├── frontend/                # React + Tailwind (Vite)
│   └── src/
│       ├── components/      # Sidebar, MessageBubble, InputBox, etc.
│       ├── pages/           # ChatPage (main screen)
│       └── services/        # api.js — talks to the backend
└── backend/                 # FastAPI
    ├── app.py                # /chat endpoint + LLM integration
    ├── requirements.txt
    └── .env                  # your API key goes here
```

## Features

- Clean, responsive, mobile-friendly UI
- New chat / switch between chats / delete a chat
- Conversations kept in memory for the session
- User & AI chat bubbles with timestamps
- Typing animation + loading spinner while the AI responds
- Full Markdown support: headings, lists, tables, fenced code blocks
  with syntax highlighting
- Copy button on AI responses
- Regenerate response / Clear chat buttons
- Message & approximate token counter
- Auto-scroll to the newest message
- Light and dark mode (persisted in the browser)
- Press Enter to send, Shift+Enter for a new line
- Graceful error handling if the backend or LLM API fails

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # then edit .env and add your API key
uvicorn app:app --reload
```

The API will run at **http://localhost:8000**. Visit `http://localhost:8000/docs`
for interactive API docs.

### Configuring your LLM (`backend/.env`)

```env
LLM_API_KEY=sk-your-api-key-here
LLM_MODEL=gpt-4o-mini
LLM_BASE_URL=
```

This backend talks to any **OpenAI-compatible** Chat Completions API, so you
can point it at different providers just by changing these values:

| Provider | LLM_BASE_URL | Example LLM_MODEL |
|---|---|---|
| OpenAI | *(leave blank)* | `gpt-4o-mini` |
| Groq | `https://api.groq.com/openai/v1` | `llama-3.1-70b-versatile` |
| Ollama (local) | `http://localhost:11434/v1` | `llama3.1` |
| Google Gemini | via an OpenAI-compatible proxy/base URL | `gemini-1.5-flash` |

## 2. Frontend setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env    # defaults to http://localhost:8000, adjust if needed
npm start
```

The app will open at **http://localhost:3000**.

## 3. Use it

Open the frontend in your browser, type a message, and press Enter. Make
sure the backend terminal is running too — the frontend calls it at the
`VITE_API_URL` you configured.

## How conversation context works

The frontend keeps each conversation's full message list in React state.
On every send, it sends the **entire conversation so far** to `POST /chat`.
The backend prepends a system prompt and forwards everything to the LLM,
so the model always has full context — no server-side session storage
needed for this demo.

## Troubleshooting

- **"Couldn't reach the backend"** — make sure `uvicorn app:app --reload`
  is running and `VITE_API_URL` in `frontend/.env` matches its address.
- **401 error** — your `LLM_API_KEY` in `backend/.env` is missing or invalid.
- **CORS errors** — the backend allows all origins by default for local
  dev; if you changed `allow_origins` in `app.py`, add your frontend's URL.

## Notes

- This is a learning/demo project: conversations reset on page refresh
  (they aren't persisted to a database). To persist them, add a database
  (e.g. SQLite via SQLAlchemy) and a `conversation_id` to the API.
- Every file is commented to make it easy to follow and extend.
