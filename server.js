// server.js
// Backend Express para generar pistas (fácil y difícil) con OpenAI

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fetch = require('node-fetch');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

app.use(cors());
app.use(express.json());

if (!OPENAI_API_KEY) {
  console.warn(
    '[WARN] OPENAI_API_KEY no está definido. La API fallará hasta que lo configures en .env'
  );
}

const SYSTEM_PROMPT = `
You generate hints for a social deduction game similar to "Impostor".
Given a secret word in Spanish, return two hints:
1 easy hint ("facil") and 1 hard hint ("dificil").

Rules:
* Each hint must be ONE WORD only.
* The hints must be related to the word.
* Do not reveal the word.
* Do not use the same word.
* Do not use synonyms of the word.
* Answer ONLY valid JSON of the form:
  {"facil":"...","dificil":"..."}
`;

app.post('/generar-pistas', async (req, res) => {
  try {
    const { palabra } = req.body;

    if (!palabra || typeof palabra !== 'string') {
      return res
        .status(400)
        .json({ error: 'El campo "palabra" es obligatorio y debe ser un string.' });
    }

    if (!OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'OPENAI_API_KEY no configurada',
        detail: 'Crea un archivo .env con tu clave de OpenAI.',
      });
    }

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Palabra secreta: "${palabra}". Devuélveme solo el JSON {"facil":"...","dificil":"..."}.`,
          },
        ],
        temperature: 0.5,
        max_tokens: 128,
      }),
    });

    if (!openaiRes.ok) {
      const text = await openaiRes.text();
      console.error('[OpenAI error]', openaiRes.status, text);
      return res.status(502).json({
        error: 'Error llamando a OpenAI',
        status: openaiRes.status,
        detail: text,
      });
    }

    const data = await openaiRes.json();
    const content = data.choices && data.choices[0] && data.choices[0].message
      ? (data.choices[0].message.content || '').trim()
      : '';

    if (!content) {
      return res
        .status(502)
        .json({ error: 'Respuesta vacía de OpenAI', raw: data });
    }

    let hints;
    try {
      const match = content.match(/\{[\s\S]*\}/);
      hints = JSON.parse(match ? match[0] : content);
    } catch (e) {
      console.error('[Parse error]', e, 'content:', content);
      return res.status(502).json({
        error: 'No se pudo interpretar la respuesta de OpenAI como JSON',
        raw: content,
      });
    }

    if (
      !hints ||
      typeof hints.facil !== 'string' ||
      typeof hints.dificil !== 'string'
    ) {
      return res.status(502).json({
        error: 'La respuesta de OpenAI no tiene el formato esperado',
        raw: hints,
      });
    }

    return res.json({
      facil: hints.facil,
      dificil: hints.dificil,
    });
  } catch (err) {
    console.error('[Server error]', err);
    return res.status(500).json({
      error: 'Error interno del servidor',
      detail: err.message || String(err),
    });
  }
});

app.listen(PORT, () => {
  console.log(`Impostor API running on port ${PORT}`);
});

