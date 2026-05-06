require('dotenv').config();

const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname)));

const SYSTEM_PROMPT = [
  'You are an expert career writer who crafts concise, persuasive cover letters.',
  'Write a single-page cover letter (around 250-350 words) tailored to the role and company.',
  'Use a clear structure: greeting, opening hook, 1-2 paragraphs of relevant experience and achievements, a paragraph on motivation for the company, and a confident closing with a call to action.',
  'Do not invent employers, dates, or credentials that were not provided. If a detail is missing, write naturally without placeholders like [Your Name] or [Company].',
  'Return plain prose only. No markdown, no headings, no bullet points.',
].join(' ');

function buildUserPrompt(form) {
  const lines = [
    `Full name: ${form.fullName || 'Not provided'}`,
    `Target role: ${form.role || 'Not provided'}`,
    `Company: ${form.company || 'Not provided'}`,
    `Years of experience and domain: ${form.experience || 'Not provided'}`,
    `Top skills: ${form.skills || 'Not provided'}`,
    `Key achievements: ${form.achievements || 'Not provided'}`,
    `Why this role / company: ${form.motivation || 'Not provided'}`,
    `Preferred tone: ${form.tone || 'Professional'}`,
  ];

  if (form.jobDescription && form.jobDescription.trim()) {
    lines.push('', 'Job description for tailoring:', form.jobDescription.trim());
  }

  lines.push('', 'Write the cover letter now.');
  return lines.join('\n');
}

app.post('/api/generate', async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      error: 'Server is missing GEMINI_API_KEY. Copy .env.example to .env and add your key.',
    });
  }

  const form = req.body || {};
  if (!form.fullName || !form.role || !form.company) {
    return res.status(400).json({
      error: 'Missing required fields: fullName, role, and company are required.',
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL,
  )}:generateContent`;

  const body = {
    systemInstruction: {
      role: 'system',
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: buildUserPrompt(form) }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
  };

  try {
    const apiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify(body),
    });

    if (!apiResponse.ok) {
      const errText = await apiResponse.text();
      console.error('[gemini] error', apiResponse.status, errText);
      return res.status(502).json({
        error: `Gemini request failed (${apiResponse.status}). Check your API key, model name, and quota.`,
      });
    }

    const data = await apiResponse.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const coverLetter = parts.map((p) => p?.text || '').join('').trim();

    if (!coverLetter) {
      const finishReason = data?.candidates?.[0]?.finishReason;
      return res.status(502).json({
        error: `Gemini returned no text${finishReason ? ` (finishReason: ${finishReason})` : ''}.`,
      });
    }

    return res.json({ coverLetter });
  } catch (err) {
    console.error('[gemini] network error', err);
    return res.status(500).json({ error: 'Network error contacting Gemini.' });
  }
});

app.listen(PORT, () => {
  console.log(`AI Cover Letter app running at http://localhost:${PORT}`);
  if (!GEMINI_API_KEY) {
    console.warn('Warning: GEMINI_API_KEY is not set. Generation requests will fail.');
  }
});
