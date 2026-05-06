AI Cover Letter Generator

A vanilla HTML / CSS / JavaScript landing page that turns a short form into a tailored
cover letter using the Google Gemini API. A tiny Node proxy keeps your API key off the
browser.

Stack

- Frontend: plain HTML, CSS, and JS (no frameworks). Uses [jsPDF](https://github.com/parallax/jsPDF) from a CDN for PDF download.
- Backend: a single `server.js` (Express + dotenv) that serves the static files and exposes `POST /api/generate`, which calls Gemini's `generateContent` REST endpoint.

Quick start

```bash
npm install
cp .env.example .env
npm start
```

Edit `.env` and set `GEMINI_API_KEY`. Open the URL printed in the terminal (default `http://localhost:3001`).

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

Environment variables

| Name             | Required | Default            | Notes                                                  |
|------------------|----------|--------------------|--------------------------------------------------------|
| `GEMINI_API_KEY` | Yes      | —                  | Your Google Gemini API key.                            |
| `GEMINI_MODEL`   | No       | `gemini-2.0-flash` | Any current Gemini model id (e.g. `gemini-2.5-flash`). |
| `PORT`           | No       | `3001`             | HTTP port for the local server.                        |

Files

- `index.html`, `styles.css`, `app.js` — the UI.
- `server.js` — Express app + Gemini proxy.
- `.env.example` — template for local environment variables.
