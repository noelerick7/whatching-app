'use strict';
/* ============================================================
   WHATCHING — kliyan mobil (client) pou vèsyon sèvè a
   ------------------------------------------------------------
   ⚙️ KONFIGIRASYON : mete adrès sèvè Whatching la isit la.
   Lè sèvè a fin ebèje (hosted), ranplase liy anba a ak
   vrè adrès HTTPS la, pa egzanp :
     const DEFAULT_SERVER_URL = 'https://whatching.onrender.com';
   Itilizatè a ka chanje l tou nan Anviwònman > Sèvè a
   (li sere nan localStorage epi li pase anvan valè sa a).
   ============================================================ */
const DEFAULT_SERVER_URL = 'https://whatching-server.onrender.com';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('whatching_' + k);
    return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('whatching_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('whatching_' + k); } catch {} },
};

function serverUrl() {
  const saved = store.get('serverUrl', '');
  return (saved || DEFAULT_SERVER_URL).replace(/\/+$/, '');
}
function wsUrl() {
  return serverUrl().replace(/^http/, 'ws') + '/ws?token=' +
    encodeURIComponent(state.token || '');
}

const state = {
  token: store.get('token', null),
  me: store.get('me', null),            // { name, phone }
  contacts: [],                          // [{ phone, name, online, lastSeen }]
  currentPeer: null,                     // kontak konvèsasyon ki louvri a
  messages: [],                          // mesaj konvèsasyon ki louvri a
  ws: null,
  wsRetryMs: 1000,
  typingTimer: null,
  peerTypingTimer: null,
  call: null,                            // eta apèl la (gade seksyon Apèl)
  settings: {
    ringtone: store.get('ringtone', true),
    vibrate: store.get('vibrate', true),
  },
};

/* ---------------- Ti zouti ---------------- */
let toastTimer = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
}
function showScreen(name) {
  for (const s of ['auth', 'contacts', 'chat', 'settings']) {
    $('screen-' + s).classList.toggle('hidden', s !== name);
  }
}
function initials(name) {
  return (name || '?').trim().split(/\s+/).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join('') || '?';
}
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function fmtLastSeen(ts) {
  if (!ts) return 'Dènye fwa li te la : —';
  const d = new Date(ts), now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return 'Dènye fwa li te la : ' + (sameDay
    ? 'jodi a ' + fmtTime(ts)
    : d.toLocaleDateString() + ' ' + fmtTime(ts));
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------- API sèvè a ---------------- */
async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(serverUrl() + path, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(state.token ? { Authorization: 'Bearer ' + state.token } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('Pa ka jwenn sèvè a (' + serverUrl() + '). ' +
      'Verifye koneksyon entènèt ou ak adrès sèvè a nan Anviwònman.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('Erè sèvè (' + res.status + ')'));
  return data;
}

/* ---------------- Enskripsyon ---------------- */
let pendingPhone = null;

function authError(text) {
  const el = $('auth-error');
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
}

$('btn-register').addEventListener('click', async () => {
  const name = $('auth-name').value.trim();
  const phone = $('auth-phone').value.trim();
  authError('');
  if (!name || !phone) return authError('Ekri non ou ak nimewo telefòn ou.');
  const btn = $('btn-register');
  btn.disabled = true; btn.textContent = 'Ap voye kòd la…';
  try {
    await api('/register', { method: 'POST', body: { name, phone } });
    pendingPhone = phone;
    $('auth-step-register').classList.add('hidden');
    $('auth-step-code').classList.remove('hidden');
    $('auth-code').focus();
    toast('Kòd la voye sou ' + phone);
  } catch (e) { authError(e.message); }
  btn.disabled = false; btn.textContent = 'Voye kòd konfimasyon an';
});

$('btn-back-register').addEventListener('click', () => {
  $('auth-step-code').classList.add('hidden');
  $('auth-step-register').classList.remove('hidden');
  authError('');
});

$('btn-verify').addEventListener('click', async () => {
  const code = $('auth-code').value.trim();
  authError('');
  if (!/^\d{6}$/.test(code)) return authError('Kòd la dwe gen 6 chif.');
  const btn = $('btn-verify');
  btn.disabled = true; btn.textContent = 'Ap konfime…';
  try {
    const data = await api('/verify', {
      method: 'POST', body: { phone: pendingPhone, code },
    });
    state.token = data.token;
    state.me = { name: data.name, phone: data.phone };
    store.set('token', state.token);
    store.set('me', state.me);
    toast('Byenveni sou Whatching, ' + data.name + ' !');
    await enterApp();
  } catch (e) { authError(e.message); }
  btn.disabled = false; btn.textContent = 'Konfime epi kreye kont mwen';
});

$('btn-auth-settings').addEventListener('click', () => {
  openSettings('auth');
});

/* ---------------- Kontak ---------------- */
async function loadContacts() {
  const data = await api('/contacts');
  state.contacts = data.contacts;
  renderContacts();
}
function renderContacts() {
  const list = $('contacts-list');
  list.innerHTML = '';
  $('contacts-empty').classList.toggle('hidden', state.contacts.length > 0);
  for (const c of state.contacts) {
    const row = document.createElement('button');
    row.className = 'contact-row';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + escapeHtml(initials(c.name)) +
      '</span><span class="presence-dot' + (c.online ? ' online' : '') + '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(c.name) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>';
    row.addEventListener('click', () => openChat(c));
    list.appendChild(row);
  }
  if (state.currentPeer) {
    const fresh = state.contacts.find((c) => c.phone === state.currentPeer.phone);
    if (fresh) { state.currentPeer = fresh; renderChatHeader(); }
  }
}

/* ---------------- Konvèsasyon ---------------- */
async function openChat(contact) {
  state.currentPeer = contact;
  state.messages = [];
  renderChatHeader();
  renderMessages();
  showScreen('chat');
  try {
    const data = await api('/messages/' + encodeURIComponent(contact.phone));
    state.messages = data.messages;
    renderMessages(true);
    markRead();
  } catch (e) { toast(e.message); }
}
function renderChatHeader() {
  const c = state.currentPeer;
  if (!c) return;
  $('chat-avatar').textContent = initials(c.name);
  $('chat-name').textContent = c.name;
  $('chat-presence-dot').className = 'presence-dot' + (c.online ? ' online' : '');
  if (!$('typing-bubble').classList.contains('hidden')) return; // « ap ekri… » rete
  $('chat-status').textContent = c.online ? 'An liy' : fmtLastSeen(c.lastSeen);
}
async function markRead() {
  if (!state.currentPeer) return;
  try {
    await api('/messages/read', {
      method: 'POST', body: { with: state.currentPeer.phone },
    });
  } catch {}
}
function ticksHtml(m) {
  if (m.from !== state.me.phone) return '';
  if (m.readAt) return '<span class="ticks read" title="Li">✓✓</span>';
  if (m.delivered) return '<span class="ticks" title="Rive">✓✓</span>';
  return '<span class="ticks" title="Voye">✓</span>';
}
function messageBodyHtml(m) {
  if (m.type === 'image') {
    return '<img class="msg-img" alt="Foto" src="' + m.body + '">';
  }
  if (m.type === 'voice') {
    return '<audio controls preload="metadata" src="' + m.body + '"></audio>';
  }
  if (m.type === 'document') {
    let name = 'Dokiman', data = m.body;
    try { const parsed = JSON.parse(m.body); name = parsed.name || name; data = parsed.data; }
    catch {}
    return '<a class="doc-link" download="' + escapeHtml(name) + '" href="' + data +
      '">📄 ' + escapeHtml(name) + '</a>';
  }
  return escapeHtml(m.body).replace(/\n/g, '<br>');
}
function renderMessages(scrollBottom) {
  const box = $('chat-messages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  box.innerHTML = '';
  for (const m of state.messages) {
    const div = document.createElement('div');
    div.className = 'bubble ' + (m.from === state.me.phone ? 'mine' : 'theirs');
    div.innerHTML = messageBodyHtml(m) +
      '<div class="bubble-meta">' + fmtTime(m.createdAt) + ticksHtml(m) + '</div>';
    box.appendChild(div);
  }
  if (scrollBottom || nearBottom) box.scrollTop = box.scrollHeight;
}
async function sendMessage(type, body) {
  const peer = state.currentPeer;
  if (!peer) return;
  // Mesaj optimis : 1 tchèk gri (voye) touswit
  const temp = {
    id: 'tmp-' + Date.now(), from: state.me.phone, to: peer.phone,
    type, body, createdAt: Date.now(), readAt: null, delivered: false,
  };
  state.messages.push(temp);
  renderMessages(true);
  try {
    const data = await api('/messages', {
      method: 'POST', body: { to: peer.phone, type, body },
    });
    const idx = state.messages.indexOf(temp);
    if (idx >= 0) state.messages[idx] = { ...data.message, delivered: true };
    renderMessages();
  } catch (e) {
    toast(e.message);
    state.messages = state.messages.filter((m) => m !== temp);
    renderMessages();
  }
}

/* Konpozitè mesaj la */
const composer = $('composer-text');
composer.addEventListener('input', () => {
  composer.style.height = 'auto';
  composer.style.height = Math.min(composer.scrollHeight, 110) + 'px';
  const hasText = composer.value.trim().length > 0;
  $('btn-send').classList.toggle('hidden', !hasText);
  $('btn-voice').classList.toggle('hidden', hasText);
  sendTyping(true);
  clearTimeout(state.typingTimer);
  state.typingTimer = setTimeout(() => sendTyping(false), 1800);
});
function sendTyping(typing) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN && state.currentPeer) {
    state.ws.send(JSON.stringify({
      kind: 'typing', to: state.currentPeer.phone, typing,
    }));
  }
}
$('btn-send').addEventListener('click', () => {
  const text = composer.value.trim();
  if (!text) return;
  composer.value = '';
  composer.dispatchEvent(new Event('input'));
  sendTyping(false);
  sendMessage('text', text);
});
composer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('btn-send').click(); }
});
$('btn-back-contacts').addEventListener('click', () => {
  state.currentPeer = null;
  showScreen('contacts');
  loadContacts().catch(() => {});
});

/* Foto / dokiman */
$('btn-attach').addEventListener('click', () => $('file-input').click());
$('file-input').addEventListener('change', () => {
  const file = $('file-input').files[0];
  $('file-input').value = '';
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) {
    return toast('Fichye a twò gwo (limit 8 Mo).');
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (file.type.startsWith('image/')) {
      sendMessage('image', reader.result);
    } else {
      sendMessage('document', JSON.stringify({ name: file.name, data: reader.result }));
    }
  };
  reader.readAsDataURL(file);
});

/* Mesaj vokal (MediaRecorder) */
let recorder = null, recChunks = [], recStartedAt = 0, recTimer = null;
$('btn-voice').addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) recChunks.push(e.data); };
    recorder.onstop = () => stream.getTracks().forEach((t) => t.stop());
    recorder.start();
    recStartedAt = Date.now();
    $('recording-bar').classList.remove('hidden');
    recTimer = setInterval(() => {
      const s = Math.floor((Date.now() - recStartedAt) / 1000);
      $('rec-time').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 250);
  } catch {
    toast('Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
});
function stopRecording(send) {
  if (!recorder) return;
  clearInterval(recTimer);
  $('recording-bar').classList.add('hidden');
  const rec = recorder; recorder = null;
  rec.onstop = () => {
    rec.stream.getTracks().forEach((t) => t.stop());
    if (!send || !recChunks.length) return;
    const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' });
    if (blob.size > 8 * 1024 * 1024) return toast('Mesaj vokal la twò long.');
    const reader = new FileReader();
    reader.onload = () => sendMessage('voice', reader.result);
    reader.readAsDataURL(blob);
  };
  rec.stop();
}
$('btn-rec-send').addEventListener('click', () => stopRecording(true));
$('btn-rec-cancel').addEventListener('click', () => stopRecording(false));

/* ---------------- WebSocket (tan reyèl) ---------------- */
function connectWs() {
  if (!state.token) return;
  const ws = new WebSocket(wsUrl());
  state.ws = ws;
  ws.onopen = () => {
    state.wsRetryMs = 1000;
    loadContacts().catch(() => {});
  };
  ws.onmessage = (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.kind === 'presence') {
      const c = state.contacts.find((x) => x.phone === msg.phone);
      if (c) { c.online = msg.online; c.lastSeen = msg.lastSeen; }
      else { loadContacts().catch(() => {}); return; }
      renderContacts();
    } else if (msg.kind === 'typing') {
      if (state.currentPeer && msg.from === state.currentPeer.phone) {
        $('typing-bubble').classList.toggle('hidden', !msg.typing);
        $('chat-status').textContent = msg.typing
          ? 'ap ekri…'
          : (state.currentPeer.online ? 'An liy' : fmtLastSeen(state.currentPeer.lastSeen));
        clearTimeout(state.peerTypingTimer);
        if (msg.typing) {
          state.peerTypingTimer = setTimeout(() => {
            $('typing-bubble').classList.add('hidden');
            renderChatHeader();
          }, 4000);
        }
      }
    } else if (msg.kind === 'message') {
      const m = msg.message;
      if (state.currentPeer && m.from === state.currentPeer.phone) {
        state.messages.push({ ...m, delivered: true });
        renderMessages(true);
        markRead();
      } else {
        const c = state.contacts.find((x) => x.phone === m.from);
        toast('Nouvo mesaj' + (c ? ' de ' + c.name : ''));
        loadContacts().catch(() => {});
      }
    } else if (msg.kind === 'read') {
      if (state.currentPeer && msg.by === state.currentPeer.phone) {
        for (const m of state.messages) {
          if (m.from === state.me.phone && !m.readAt) m.readAt = msg.at;
        }
        renderMessages();
      }
    } else if (msg.kind === 'signal') {
      handleSignal(msg.from, msg.data);
    }
  };
  ws.onclose = () => {
    if (!state.token) return;
    setTimeout(connectWs, state.wsRetryMs);
    state.wsRetryMs = Math.min(state.wsRetryMs * 2, 30000);
  };
  // Kenbe koneksyon an vivan
  const ping = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ kind: 'ping' }));
    else clearInterval(ping);
  }, 25000);
}
function sendSignal(to, data) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify({ kind: 'signal', to, data }));
  }
}

/* ---------------- Soneri (WebAudio) ---------------- */
let audioCtx = null, ringNodes = null, vibrateTimer = null;
function startRingtone() {
  stopRingtone();
  if (state.settings.vibrate && navigator.vibrate) {
    navigator.vibrate([600, 400, 600, 400]);
    vibrateTimer = setInterval(() => navigator.vibrate([600, 400, 600, 400]), 2000);
  }
  if (!state.settings.ringtone) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const gain = audioCtx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(audioCtx.destination);
    const osc1 = audioCtx.createOscillator(); osc1.frequency.value = 440;
    const osc2 = audioCtx.createOscillator(); osc2.frequency.value = 480;
    osc1.connect(gain); osc2.connect(gain);
    osc1.start(); osc2.start();
    // Son klasik : 2 segonn son, 4 segonn silans (bouk)
    const cycle = () => {
      if (!ringNodes) return;
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
      gain.gain.setValueAtTime(0.12, t + 1.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
      ringNodes.timer = setTimeout(cycle, 6000);
    };
    ringNodes = { gain, osc1, osc2, timer: null };
    cycle();
  } catch {}
}
function stopRingtone() {
  if (vibrateTimer) { clearInterval(vibrateTimer); vibrateTimer = null; }
  if (navigator.vibrate) navigator.vibrate(0);
  if (ringNodes) {
    clearTimeout(ringNodes.timer);
    try { ringNodes.osc1.stop(); ringNodes.osc2.stop(); ringNodes.gain.disconnect(); }
    catch {}
    ringNodes = null;
  }
}

/* ---------------- Apèl vwa / videyo (WebRTC) ---------------- */
const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    // NÒT : pou apèl yo pase sou tout rezo (4G, NAT strik), ajoute
    // yon sèvè TURN isit la pita (pa egzanp coturn oswa yon sèvis TURN).
  ],
};
function contactName(phone) {
  const c = state.contacts.find((x) => x.phone === phone);
  return c ? c.name : phone;
}
async function getLocalStream(video) {
  return navigator.mediaDevices.getUserMedia({ audio: true, video });
}
function newPeerConnection(peerPhone) {
  const pc = new RTCPeerConnection(RTC_CONFIG);
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendSignal(peerPhone, { type: 'ice', candidate: e.candidate.toJSON() });
    }
  };
  pc.ontrack = (e) => {
    $('remote-video').srcObject = e.streams[0];
  };
  pc.onconnectionstatechange = () => {
    if (!state.call || state.call.pc !== pc) return;
    if (pc.connectionState === 'connected') {
      stopRingtone();
      $('call-status').textContent = 'Konekte';
    } else if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) {
      endCall(false);
      toast('Apèl la koupe.');
    }
  };
  return pc;
}
function showCallScreen(peerPhone, status) {
  $('call-peer-name').textContent = contactName(peerPhone);
  $('call-status').textContent = status;
  $('call-screen').classList.remove('hidden');
}
async function startCall(video) {
  const peer = state.currentPeer;
  if (!peer || state.call) return;
  let stream;
  try { stream = await getLocalStream(video); }
  catch { return toast(video
    ? 'Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.'
    : 'Mikwo a pa disponib. Bay app la pèmisyon mikwo a.'); }
  const pc = newPeerConnection(peer.phone);
  stream.getTracks().forEach((t) => pc.addTrack(t, stream));
  $('local-video').srcObject = stream;
  $('local-video').classList.toggle('hidden', !video);
  state.call = { peer: peer.phone, pc, stream, video, outgoing: true, iceQueue: [] };
  showCallScreen(peer.phone, 'Ap sone…');
  startRingtone();
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  sendSignal(peer.phone, { type: 'offer', sdp: pc.localDescription, video });
}
async function handleSignal(from, data) {
  if (!data || !data.type) return;
  if (data.type === 'offer') {
    if (state.call) { // deja nan yon apèl : refize otomatikman
      sendSignal(from, { type: 'hangup', reason: 'busy' });
      return;
    }
    state.call = {
      peer: from, pc: null, stream: null, video: !!data.video,
      outgoing: false, pendingOffer: data.sdp, iceQueue: [],
    };
    $('incoming-name').textContent = contactName(from);
    $('incoming-type').textContent = data.video ? 'Apèl videyo ap antre…' : 'Apèl vwa ap antre…';
    $('incoming-call').classList.remove('hidden');
    startRingtone();
  } else if (data.type === 'answer') {
    if (state.call && state.call.pc) {
      await state.call.pc.setRemoteDescription(data.sdp);
      flushIceQueue();
    }
  } else if (data.type === 'ice') {
    if (state.call && state.call.pc && state.call.pc.remoteDescription) {
      try { await state.call.pc.addIceCandidate(data.candidate); } catch {}
    } else if (state.call) {
      state.call.iceQueue.push(data.candidate);
    }
  } else if (data.type === 'hangup') {
    if (state.call && state.call.peer === from) {
      const wasRinging = !state.call.pc;
      endCall(false);
      toast(wasRinging ? 'Apèl la anile.' : 'Apèl la fini.');
    }
  }
}
async function flushIceQueue() {
  if (!state.call || !state.call.pc) return;
  for (const candidate of state.call.iceQueue) {
    try { await state.call.pc.addIceCandidate(candidate); } catch {}
  }
  state.call.iceQueue = [];
}
$('btn-accept').addEventListener('click', async () => {
  const call = state.call;
  if (!call || call.outgoing) return;
  stopRingtone();
  $('incoming-call').classList.add('hidden');
  let stream;
  try { stream = await getLocalStream(call.video); }
  catch {
    toast('Kamera/mikwo a pa disponib.');
    sendSignal(call.peer, { type: 'hangup', reason: 'no-media' });
    state.call = null;
    return;
  }
  const pc = newPeerConnection(call.peer);
  call.pc = pc; call.stream = stream;
  stream.getTracks().forEach((t) => pc.addTrack(t, stream));
  $('local-video').srcObject = stream;
  $('local-video').classList.toggle('hidden', !call.video);
  showCallScreen(call.peer, 'Ap konekte…');
  await pc.setRemoteDescription(call.pendingOffer);
  await flushIceQueue();
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  sendSignal(call.peer, { type: 'answer', sdp: pc.localDescription });
});
$('btn-decline').addEventListener('click', () => {
  if (state.call) sendSignal(state.call.peer, { type: 'hangup', reason: 'declined' });
  endCall(false);
});
function endCall(notifyPeer = true) {
  stopRingtone();
  $('incoming-call').classList.add('hidden');
  $('call-screen').classList.add('hidden');
  if (state.call) {
    if (notifyPeer) sendSignal(state.call.peer, { type: 'hangup' });
    if (state.call.stream) state.call.stream.getTracks().forEach((t) => t.stop());
    if (state.call.pc) state.call.pc.close();
    state.call = null;
  }
  $('remote-video').srcObject = null;
  $('local-video').srcObject = null;
  $('btn-mute').classList.remove('off');
  $('btn-camera').classList.remove('off');
}
$('btn-hangup').addEventListener('click', () => endCall(true));
$('btn-mute').addEventListener('click', () => {
  if (!state.call || !state.call.stream) return;
  const track = state.call.stream.getAudioTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-mute').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Mikwo a louvri.' : 'Mikwo a koupe.');
  }
});
$('btn-camera').addEventListener('click', () => {
  if (!state.call || !state.call.stream) return;
  const track = state.call.stream.getVideoTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-camera').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Kamera a louvri.' : 'Kamera a koupe.');
  }
});
$('btn-call-voice').addEventListener('click', () => startCall(false));
$('btn-call-video').addEventListener('click', () => startCall(true));

/* ---------------- Anviwònman ---------------- */
let settingsReturnTo = 'contacts';
function openSettings(returnTo) {
  settingsReturnTo = returnTo || (state.token ? 'contacts' : 'auth');
  $('settings-me').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('set-ringtone').checked = state.settings.ringtone;
  $('set-vibrate').checked = state.settings.vibrate;
  $('set-server-url').value = store.get('serverUrl', '') || DEFAULT_SERVER_URL;
  showScreen('settings');
  if (state.token) {
    api('/settings')
      .then((d) => { $('set-autodelete').checked = d.autoDelete24h; })
      .catch(() => {});
  }
  checkUpdate();
}
$('btn-open-settings').addEventListener('click', () => openSettings('contacts'));
$('btn-back-settings').addEventListener('click', () => showScreen(settingsReturnTo));

$('set-autodelete').addEventListener('change', async (e) => {
  if (!state.token) { e.target.checked = false; return toast('Konekte anvan.'); }
  try {
    await api('/settings', {
      method: 'POST', body: { autoDelete24h: e.target.checked },
    });
    toast(e.target.checked
      ? 'Aktive : mesaj yo ap efase apre 24 èdtan.'
      : 'Dezaktive : mesaj yo ap rete.');
  } catch (err) {
    e.target.checked = !e.target.checked;
    toast(err.message);
  }
});
$('set-ringtone').addEventListener('change', (e) => {
  state.settings.ringtone = e.target.checked;
  store.set('ringtone', e.target.checked);
});
$('set-vibrate').addEventListener('change', (e) => {
  state.settings.vibrate = e.target.checked;
  store.set('vibrate', e.target.checked);
});
let testRingTimer = null;
$('btn-test-ringtone').addEventListener('click', () => {
  if (ringNodes || vibrateTimer) {
    stopRingtone();
    clearTimeout(testRingTimer);
    $('btn-test-ringtone').textContent = 'Teste son an';
    return;
  }
  startRingtone();
  $('btn-test-ringtone').textContent = 'Sispann tès la';
  testRingTimer = setTimeout(() => {
    stopRingtone();
    $('btn-test-ringtone').textContent = 'Teste son an';
  }, 4500);
});
$('btn-save-server').addEventListener('click', () => {
  const url = $('set-server-url').value.trim().replace(/\/+$/, '');
  if (!/^https?:\/\/.+/.test(url)) {
    return toast('Adrès la dwe kòmanse ak https://');
  }
  store.set('serverUrl', url);
  toast('Adrès sèvè a anrejistre. App la ap rekòmanse…');
  setTimeout(() => location.reload(), 900);
});
$('btn-logout').addEventListener('click', () => {
  endCall(false);
  if (state.ws) { state.ws.onclose = null; state.ws.close(); }
  state.token = null; state.me = null; state.contacts = []; state.currentPeer = null;
  store.del('token'); store.del('me');
  showScreen('auth');
  toast('Ou dekonekte.');
});

/* Aktalizasyon : li /app-info sou sèvè a */
async function checkUpdate() {
  const info = $('update-info');
  const list = $('update-changelog');
  info.textContent = 'Ap verifye…';
  list.innerHTML = '';
  try {
    const data = await api('/app-info');
    info.innerHTML = 'Vèsyon <strong>' + escapeHtml(data.version) + '</strong>' +
      ' · Dènye modifikasyon : ' + escapeHtml(data.updatedAt) +
      '<br>Ou gen dènye vèsyon an.';
    for (const line of data.changelog || []) {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    }
  } catch (e) {
    info.textContent = 'Pa ka verifye aktyalizasyon an : ' + e.message;
  }
}
$('btn-check-update').addEventListener('click', checkUpdate);

/* ---------------- Demaraj ---------------- */
async function enterApp() {
  $('me-label').textContent = state.me.name + ' · ' + state.me.phone;
  showScreen('contacts');
  connectWs();
  try { await loadContacts(); }
  catch (e) { toast(e.message); }
}
(async function boot() {
  if (state.token && state.me) {
    // Verifye token an toujou valab anvan n antre
    try {
      await api('/contacts');
      await enterApp();
      return;
    } catch {
      state.token = null; state.me = null;
      store.del('token'); store.del('me');
    }
  }
  showScreen('auth');
})();
