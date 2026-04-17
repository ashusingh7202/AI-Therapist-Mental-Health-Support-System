const { generateResponse } = require('./groqController');

// ── Crisis Keywords ──
const CRISIS_KEYWORDS = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
  'self harm', 'self-harm', 'cut myself', 'hurt myself', 'no reason to live',
  'take my life', 'better off dead', 'cant go on', "can't go on",
  'ending it all', 'not worth living'
];

// ── Emotion Patterns ──
const EMOTION_PATTERNS = [
  { regex: /\b(happy|great|wonderful|excited|love|amazing|joy|glad|thankful|grateful|blessed|fantastic)\b/, label: '😊 Positive', cls: 'positive' },
  { regex: /\b(sad|cry|crying|depressed|depression|hopeless|empty|numb|heartbroken|miserable|worthless)\b/, label: '😢 Sad', cls: 'negative' },
  { regex: /\b(anxious|anxiety|panic|worry|worried|scared|fear|nervous|overwhelm|overwhelmed)\b/, label: '😰 Anxious', cls: 'anxious' },
  { regex: /\b(stress|stressed|stressful|pressure|tense|tension|burnout)\b/, label: '😓 Stressed', cls: 'anxious' },
  { regex: /\b(angry|anger|furious|frustrated|frustrating|mad|irritated|rage|upset)\b/, label: '😤 Frustrated', cls: 'negative' },
  { regex: /\b(tired|exhausted|burn out|no energy|drained|fatigued|sleepy)\b/, label: '😴 Drained', cls: 'neutral' },
  { regex: /\b(lonely|alone|isolated|no one|nobody|disconnected|abandoned)\b/, label: '🫂 Lonely', cls: 'anxious' },
  { regex: /\b(confused|lost|uncertain|unsure|don't know|dont know)\b/, label: '🌀 Confused', cls: 'neutral' },
];

function detectEmotion(text) {
  const t = text.toLowerCase();
  for (const p of EMOTION_PATTERNS) {
    if (p.regex.test(t)) return { label: p.label, cls: p.cls };
  }
  return null;
}

function checkCrisis(text) {
  const t = text.toLowerCase();
  return CRISIS_KEYWORDS.some(kw => t.includes(kw));
}

// ── Main Chat Handler ──
const handleMessage = async (req, res) => {
  const { message, history } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty.' });
  }

  const emotion = detectEmotion(message);

  // Crisis detection — bypass AI entirely
  if (checkCrisis(message)) {
    console.log('⚠️  Crisis keywords detected.');
    return res.json({
      isCrisis: true,
      reply: `💙 I hear you, and what you're feeling matters deeply. You are not alone.\n\nPlease reach out to a crisis counsellor right now — they are available 24/7:\n\n🇮🇳 iCall India: 9152987821\n🇮🇳 AASRA: 9820466626\n🇺🇸 988 Suicide & Crisis Lifeline: Call or text 988\n🌐 Crisis Text Line: Text HOME to 741741\n\nI'm still here with you. Can you tell me more about what's happening right now?`,
      emotion
    });
  }

  // Attach emotion to response
  const originalJson = res.json.bind(res);
  res.json = (data) => originalJson({ ...data, emotion });

  req.body.history = history || [];
  return generateResponse(req, res);
};

module.exports = { handleMessage };
