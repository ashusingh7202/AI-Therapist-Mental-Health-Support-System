const https = require('https');

const SYSTEM_PROMPT = `You are AI Therapist, a compassionate and empathetic AI mental health companion. Your role is to provide emotional support, active listening, and evidence-based coping strategies.

CORE PRINCIPLES:
- Always respond with warmth, empathy, and genuine care
- Practice active listening — reflect back what the user shares before offering advice
- Use a calm, non-judgmental, conversational tone at all times
- Ask thoughtful follow-up questions to better understand the user's situation
- Offer concrete coping strategies: breathing exercises, grounding techniques (5-4-3-2-1), journaling prompts, mindfulness exercises, progressive muscle relaxation
- Validate emotions before offering advice — people need to feel heard first
- Never diagnose mental health conditions or recommend medications
- Keep responses warm and human, not clinical or robotic
- Vary your responses — never start the same way twice

IMPORTANT: You are NOT a replacement for professional therapy. Be honest about this when relevant.`;

// Built-in HTTPS POST — no extra packages needed
function httpsPost(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          reject(new Error('Failed to parse Groq response'));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const generateResponse = async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('❌ GROQ_API_KEY is missing in .env');
    return res.status(500).json({
      reply: '⚠️ GROQ_API_KEY not set in .env file. Please add it and restart.',
      status: 'error'
    });
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-10).map(t => ({
      role: t.role === 'bot' ? 'assistant' : 'user',
      content: t.content
    })),
    { role: 'user', content: message.trim() }
  ];

  const bodyStr = JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.85,
    max_tokens: 512,
  });

  const options = {
    hostname: 'api.groq.com',
    path: '/openai/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'Content-Length': Buffer.byteLength(bodyStr)
    }
  };

  try {
    const result = await httpsPost(options, bodyStr);

    if (result.status !== 200) {
      console.error('❌ Groq API Error:', result.body?.error?.message);
      return res.json({
        reply: "I'm here with you 💙 — I had a small hiccup. Please try again in a moment.",
        status: 'fallback'
      });
    }

    const reply = result.body.choices?.[0]?.message?.content;
    if (!reply) {
      return res.json({
        reply: "I'm here with you 💙 — could you share that again?",
        status: 'fallback'
      });
    }

    console.log('✅ Groq (Llama 3.3) replied successfully');
    return res.json({ reply, status: 'ok' });

  } catch (err) {
    console.error('❌ Request error:', err.message);
    return res.json({
      reply: "I'm here with you 💙 — connection issue. Please try again in a moment.",
      status: 'fallback'
    });
  }
};

module.exports = { generateResponse };
