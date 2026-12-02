import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const apiKey = process.env.OPENAI_API_KEY;
const accessToken = process.env.APP_ACCESS_TOKEN;

app.get('/health', (_req, res) => res.json({ ok: true, app: 'Vedanth AI' }));

app.post('/chat', async (req, res) => {
  try {
    if (accessToken && req.get('authorization') !== `Bearer ${accessToken}`) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!apiKey) return res.status(503).json({ error: 'Server API key is not configured.' });
    const message = String(req.body?.message ?? '').trim();
    if (!message) return res.status(400).json({ error: 'Message is required.' });

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4.1-mini', input: message })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message ?? 'AI request failed.' });
    const reply = (data.output ?? []).flatMap(item => item.content ?? []).filter(part => part.type === 'output_text').map(part => part.text).join('\n');
    res.json({ reply: reply || 'I could not create a response. Please try again.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Vedanth AI server listening on ${port}`));
