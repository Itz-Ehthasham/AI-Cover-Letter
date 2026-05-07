AI Cover Letter Generator

A vanilla HTML / CSS / JavaScript landing page that turns a short form into a tailored
cover letter using the Groq API (OpenAI-compatible chat). A tiny Node proxy keeps your API key off the
browser.

Stack

- Frontend: plain HTML, CSS, and JS (no frameworks). Uses [jsPDF](https://github.com/parallax/jsPDF) from a CDN for PDF download.
- Backend: a single `server.js` (Express + dotenv) that serves the static files and exposes `POST /api/generate`, which calls Groq `POST https://api.groq.com/openai/v1/chat/completions`.

Quick start

```bash
npm install
cp .env.example .env
npm start
```

Edit `.env` and set `GROQ_API_KEY`. Open the URL printed in the terminal (default `http://localhost:3001`).

Get a Groq API key from [Groq Console](https://console.groq.com/keys).

Environment variables

| Name             | Required | Default                      | Notes                                                         |
|------------------|----------|------------------------------|---------------------------------------------------------------|
| `GROQ_API_KEY`   | Yes      | —                            | Your Groq API key.                                            |
| `GROQ_MODEL`     | No       | `llama-3.3-70b-versatile`    | Any model id Groq lists for chat (e.g. `llama-3.1-8b-instant`). |
| `PORT`           | No       | `3001`                       | HTTP port for the local server.                               |

Files

- `index.html`, `styles.css`, `app.js` — the UI.
- `server.js` — Express app + Groq proxy.
- `.env.example` — template for local environment variables.
