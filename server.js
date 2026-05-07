require('dotenv').config();

const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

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
  if (!GROQ_API_KEY) {
    return res.status(500).json({
      error: 'Server is missing GROQ_API_KEY. Copy .env.example to .env and add your key.',
    });
  }

  const form = req.body || {};
  if (!form.fullName || !form.role || !form.company) {
    return res.status(400).json({
      error: 'Missing required fields: fullName, role, and company are required.',
    });
  }

  const body = {
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(form) },
    ],
    temperature: 0.7,
    max_tokens: 1024,
  };

  try {
    const apiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!apiResponse.ok) {
      const errText = await apiResponse.text();
      console.error('[groq] error', apiResponse.status, errText);
      return res.status(502).json({
        error: `Groq request failed (${apiResponse.status}). Check your API key, model name, and rate limits.`,
      });
    }

    const data = await apiResponse.json();
    const coverLetter = (data?.choices?.[0]?.message?.content || '').trim();

    if (!coverLetter) {
      const finish = data?.choices?.[0]?.finish_reason;
      return res.status(502).json({
        error: `Groq returned no text${finish ? ` (finish_reason: ${finish})` : ''}.`,
      });
    }

    return res.json({ coverLetter });
  } catch (err) {
    console.error('[groq] network error', err);
    return res.status(500).json({ error: 'Network error contacting Groq.' });
  }
});

app.listen(PORT, () => {
  console.log(`AI Cover Letter app running at http://localhost:${PORT}`);
  if (!GROQ_API_KEY) {
    console.warn('Warning: GROQ_API_KEY is not set. Generation requests will fail.');
  }
});
