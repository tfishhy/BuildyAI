# buildy — AI Assembly Voice Assistant

> Built for the **Toronto Tech Week × Cursor Hackathon** (May 2026)

buildy is a hands-free AI voice assistant that guides you through assembling furniture and products step by step. Tell it what you're building, and it finds the instructions, reads them to you, and walks you through every step — no manual required.

---

## How it works

1. Open the app and tap the glowing orb
2. Say what you're building — *"I'm putting together an IKEA KALLAX"*
3. buildy searches the web for assembly instructions using Claude AI
4. It guides you through every step, hands-free, via voice
5. Check off parts as you find them and track your progress visually

The entire interaction is voice-driven. No typing, no scrolling through a PDF — just talk.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Voice AI | ElevenLabs Conversational AI (WebSocket) |
| Intelligence | Anthropic Claude (`claude-sonnet-4-20250514`) |
| Web search | Claude `web_search_20250305` tool |
| PDF parsing | `pdf-parse` (for manual file uploads) |

**Architecture flow:**
```
User speaks → ElevenLabs (STT + LLM) → client tool call →
  frontend → backend → Claude + web search → assembly steps →
ElevenLabs (TTS) → speaks instructions back to user
```

---

## Running locally

### Prerequisites

- Node.js 18+
- [Anthropic API key](https://console.anthropic.com)
- [ElevenLabs](https://elevenlabs.io) account + Conversational AI agent

### 1. Clone the repo

```bash
git clone https://github.com/drahcir8805/BuildyAI.git
cd BuildyAI/ikea-voice-assistant
```

### 2. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Create an ElevenLabs agent

1. Go to [elevenlabs.io/app/conversational-ai](https://elevenlabs.io/app/conversational-ai)
2. Click **Create Agent**
3. Set the first message to: `Hey! I'm your assembly assistant. What are we building today?`
4. Pick any voice
5. Save and copy the **Agent ID**

### 4. Set environment variables

**`backend/.env`**
```env
ANTHROPIC_API_KEY=sk-ant-...
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_AGENT_ID=agent_...
ELEVENLABS_VOICE_ID=          # optional — ElevenLabs voice ID
```

**`frontend/.env`**
```env
VITE_BACKEND_URL=http://localhost:3001
```

### 5. Run

```bash
# Terminal 1 — backend
cd ikea-voice-assistant/backend
npm run dev

# Terminal 2 — frontend
cd ikea-voice-assistant/frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Deploying

### Public demo (free to run)

The public site plays a recorded walkthrough: buildy talks someone through a sample shelf build, with captions, page turns and step pictures. It never calls ElevenLabs or Claude, so a visit costs nothing beyond hosting.

**Frontend → Vercel**
- Root directory: `ikea-voice-assistant/frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Leave `VITE_BACKEND_URL` **unset**. Without it the site is demo-only.

**Make the voice clips and drawings (once, on your machine)**

```bash
cd ikea-voice-assistant/backend
npm run make-tour
```

This reads the script in `frontend/src/tour/tour.json`, then:
- records buildy's lines with your agent's voice through ElevenLabs text-to-speech;
- has Claude draw a picture for each demo step;
- saves everything to `frontend/public/tour/`. Commit that folder.

It needs `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID` (or `ELEVENLABS_VOICE_ID`) and Anthropic credentials in `backend/.env`. One run costs a few cents. After you edit a line, re-running only re-records the lines that changed. Set `TOUR_USER_VOICE_ID` to also voice the "You" lines with a second voice. Without it they stay as captions.

Until you run it, the walkthrough still works with timed captions and the three hand-drawn sample pictures.

Add `?tour` to any URL to see the walkthrough on a build that has a backend.

### Live voice mode (private)

Run the backend locally (see Running locally) and use `http://localhost:5173`. Don't deploy the backend publicly without protection: anyone who finds its URL can start voice sessions and Claude calls on your keys. If you do host it:
- put a passcode check on the server;
- set spending limits in the ElevenLabs and Anthropic dashboards;
- add your site's origin to the CORS list in `backend/server.js`;
- build the frontend with `VITE_BACKEND_URL` set.

---

## Project structure

```
ikea-voice-assistant/
├── backend/
│   ├── server.js                  # Express server, port 3001
│   └── routes/
│       ├── elevenlabs.js          # Agent config + signed URL
│       ├── manual.js              # PDF upload + Claude parsing
│       └── tools.js               # Claude web search tool endpoint
└── frontend/
    └── src/
        ├── App.jsx                # 3-column layout, full UI
        ├── hooks/
        │   └── useElevenLabs.js   # ElevenLabs WebSocket hook + client tools
        └── components/            # (VoiceOrb, StepTracker, PartsList legacy)
```

---

## Hackathon

Built at the **Toronto Tech Week × Cursor Hackathon**, May 2026.

The idea came from the frustration of assembling IKEA furniture while constantly having to stop and look at the manual. buildy lets you keep your hands on the pieces and your eyes on the work — the AI reads the steps to you and answers questions in real time.

---

## License

MIT
