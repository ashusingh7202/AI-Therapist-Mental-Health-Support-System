/**
 * AI Therapist — app.js (frontend)
 */

let chatHistory = [];
let isTyping    = false;

const messagesEl  = document.getElementById('messages');
const inputEl     = document.getElementById('user-input');
const sendBtn     = document.getElementById('send-btn');
const moodDisplay = document.getElementById('mood-display');
const moodText    = document.getElementById('mood-text');
const clearBtn    = document.getElementById('clear-btn');

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/\n/g,            '<br>');
}

function clearWelcome() {
  const w = document.getElementById('welcome');
  if (w) w.remove();
}

function updateMood(emotion) {
  moodDisplay.className = 'mood-pill';
  if (!emotion) { moodText.textContent = 'Listening…'; return; }
  moodDisplay.classList.add('active', emotion.cls);
  moodText.textContent = emotion.label;
}

function appendMessage(role, content, emotion) {
  clearWelcome();
  const msg = document.createElement('div');
  msg.className = `msg ${role}`;

  const emotionHTML = (role === 'user' && emotion)
    ? `<div class="emotion-tag ${emotion.cls}">${emotion.label}</div>` : '';

  msg.innerHTML = `
    <div class="avatar ${role}">${role === 'bot' ? '🧠' : '🙂'}</div>
    <div class="bubble-wrap">
      <div class="bubble">${formatText(content)}</div>
      ${emotionHTML}
      <span class="msg-time">${getTime()}</span>
    </div>`;

  messagesEl.appendChild(msg);
  messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' });
}

function appendCrisisBanner() {
  clearWelcome();
  const div = document.createElement('div');
  div.className = 'crisis-banner';
  div.innerHTML = `
    <div class="crisis-header">💙 I hear you, and your safety matters more than anything right now.</div>
    What you're feeling is real — you don't have to face this alone. Please reach out to a crisis counsellor:
    <ul class="crisis-resources">
      <li>🇮🇳 <strong>iCall India:</strong> 9152987821</li>
      <li>🇮🇳 <strong>AASRA:</strong> 9820466626</li>
      <li>🇺🇸 <strong>988 Lifeline:</strong> Call or text 988</li>
      <li>🌐 <strong>Crisis Text Line:</strong> Text HOME to 741741</li>
    </ul>
    <div class="crisis-follow">I'm still here with you. Can you tell me more about what's happening right now?</div>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' });
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.id = 'typing-indicator';
  div.innerHTML = `
    <div class="avatar bot">🧠</div>
    <div class="typing-dots"><span></span><span></span><span></span></div>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' });
}

function hideTyping() {
  const t = document.getElementById('typing-indicator');
  if (t) t.remove();
}

async function sendMessage(text) {
  text = text.trim();
  if (!text || isTyping) return;

  isTyping = true;
  sendBtn.disabled = true;
  inputEl.value = '';
  inputEl.style.height = 'auto';

  appendMessage('user', text);
  chatHistory.push({ role: 'user', content: text });
  showTyping();

  try {
    const response = await fetch('/api/chat/message', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message: text, history: chatHistory.slice(-12) }),
    });

    const data = await response.json();
    hideTyping();

    if (data.emotion) updateMood(data.emotion);

    if (data.isCrisis) {
      appendCrisisBanner();
    } else {
      appendMessage('bot', data.reply);
      chatHistory.push({ role: 'bot', content: data.reply });
    }

  } catch (err) {
    hideTyping();
    appendMessage('bot', '💙 Connection issue — please try again in a moment.');
  }

  isTyping = false;
  sendBtn.disabled = false;
  inputEl.focus();
}

function resetConversation() {
  chatHistory = [];
  updateMood(null);
  messagesEl.innerHTML = '';

  const welcome = document.createElement('div');
  welcome.className = 'welcome-state';
  welcome.id = 'welcome';
  welcome.innerHTML = `
    <div class="welcome-glow"></div>
    <div class="welcome-icon">💙</div>
    <h2>How are you feeling today?</h2>
    <p>I'm here to listen, support, and help you navigate whatever you're going through. Everything you share is private and judgment-free.</p>
    <div class="suggestion-chips">
      <button class="chip" data-msg="I've been feeling really anxious lately and I don't know why">I feel anxious</button>
      <button class="chip" data-msg="I'm struggling to sleep and it's affecting my daily life">Trouble sleeping</button>
      <button class="chip" data-msg="I feel completely overwhelmed with work and responsibilities">Feeling overwhelmed</button>
      <button class="chip" data-msg="Can you share some techniques to help me manage stress?">Stress relief tips</button>
      <button class="chip" data-msg="I've been feeling very lonely and disconnected from people">Feeling lonely</button>
      <button class="chip" data-msg="I've been feeling really down and sad for a while">Feeling low</button>
      <button class="chip" data-msg="I just want to talk about how my day went">Talk about my day</button>
      <button class="chip" data-msg="Can you guide me through a breathing exercise?">Breathing exercise</button>
    </div>`;
  messagesEl.appendChild(welcome);
  attachChips();
}

function attachChips() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => sendMessage(chip.dataset.msg));
  });
}

// Events
sendBtn.addEventListener('click', () => sendMessage(inputEl.value));

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(inputEl.value);
  }
});

inputEl.addEventListener('input', function () {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 130) + 'px';
});

clearBtn.addEventListener('click', () => {
  if (chatHistory.length === 0) return;
  if (confirm('Clear the conversation and start fresh?')) resetConversation();
});

attachChips();
window.addEventListener('load', () => inputEl.focus());
