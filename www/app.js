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
const APP_VERSION = '1.5.6';
const DOWNLOAD_LINK = 'https://github.com/noelerick7/whatching-app/releases/tag/v1.5.6';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('whatching_' + k);
    return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('whatching_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('whatching_' + k); } catch {} },
};

/* Dekoneksyon otomatik apre 30 jou san itilizasyon (vèsyon 1.5.5) */
const INACTIVITY_MS = 30 * 24 * 60 * 60 * 1000;
let lastActivityWrite = 0;
function touchActivity() {
  const now = Date.now();
  if (now - lastActivityWrite < 60 * 1000) return; // maksimòm 1 fwa/minit
  lastActivityWrite = now;
  store.set('lastActiveAt', now);
}
document.addEventListener('pointerdown', touchActivity);
document.addEventListener('keydown', touchActivity);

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
  me: store.get('me', null),            // { name, phone, avatar }
  contacts: [],                          // [{ phone, name, avatar, online, lastSeen }]
  conversations: [],                     // [{ phone, name, avatar, online, lastSeen, lastMessage, unread }]
  chatsQuery: '',
  activeTab: 'diskisyon',
  statuses: [],                          // [{ id, phone, name, avatar, type, content, createdAt }]
  currentPeer: null,                     // kontak konvèsasyon ki louvri a
  messages: [],                          // mesaj konvèsasyon ki louvri a
  ws: null,
  wsRetryMs: 1000,
  typingTimer: null,
  peerTypingTimer: null,
  call: null,                            // eta apèl la (gade seksyon Apèl)
  myContacts: store.get('myContacts', []),      // [{ name, phone }] ajoute manyèlman
  phoneMatches: store.get('phoneMatches', []),  // [{ name, phone }] kontak telefòn ki gen Whatching
  contactsQuery: '',
  settings: {
    ringtone: store.get('ringtone', true),
    vibrate: store.get('vibrate', true),
    syncContacts: store.get('syncContacts', false),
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
const TAB_SCREENS = {
  diskisyon: 'contacts', estati: 'status', kontak: 'kontak', apel: 'apel',
};
function showScreen(name) {
  for (const s of ['auth', 'contacts', 'kontak', 'apel', 'chat', 'settings', 'status']) {
    $('screen-' + s).classList.toggle('hidden', s !== name);
  }
  const tab = Object.keys(TAB_SCREENS).find((t) => TAB_SCREENS[t] === name);
  $('bottom-nav').classList.toggle('hidden', !tab);
  if (tab) {
    state.activeTab = tab;
    for (const btn of document.querySelectorAll('.nav-tab')) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    }
  }
  $('overflow-menu').classList.add('hidden');
}
function switchTab(tab) {
  showScreen(TAB_SCREENS[tab]);
  if (tab === 'diskisyon') { loadConversations().catch(() => {}); if (typeof checkUpdate === 'function') checkUpdate(false); }
  else if (tab === 'estati') {
    $('status-loading').classList.remove('hidden');
    loadStatuses().catch((e) => toast(e.message))
      .finally(() => $('status-loading').classList.add('hidden'));
  } else if (tab === 'kontak') {
    loadContacts().catch(() => {});
  } else if (tab === 'apel') {
    renderApel();
    loadContacts().catch(() => {});
  }
}
for (const btn of document.querySelectorAll('.nav-tab')) {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
}
/* Meni ⋮ anlè a + bouton kamera a (estati foto) */
$('btn-overflow').addEventListener('click', (e) => {
  e.stopPropagation();
  $('overflow-menu').classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!$('overflow-menu').contains(e.target)) {
    $('overflow-menu').classList.add('hidden');
  }
});
$('menu-status').addEventListener('click', () => switchTab('estati'));
$('menu-contacts').addEventListener('click', () => switchTab('kontak'));
$('menu-profile').addEventListener('click', () => openSettings('contacts'));
$('menu-settings').addEventListener('click', () => openSettings('contacts'));
$('btn-top-camera').addEventListener('click', () => {
  switchTab('estati');
  $('status-photo-input').click();
});
$('btn-add-contact-main').addEventListener('click', openAddContact);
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
/* Foto profil la si moun nan genyen, sinon inisyal non li */
function avatarInner(person) {
  if (person && person.avatar) {
    return '<img alt="" src="' + person.avatar + '">';
  }
  return escapeHtml(initials(person ? person.name : '?'));
}
function setAvatarEl(el, person) {
  el.innerHTML = avatarInner(person);
}
/* « gen 5 minit », « gen 2 èdtan » … */
function fmtTimeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60 * 1000) return 'kounye a';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return 'gen ' + minutes + ' minit';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return 'gen ' + hours + ' èdtan';
  return fmtLastSeen(ts).replace('Dènye fwa li te la : ', '');
}

/* Lè dènye mesaj la : jodi a HH:MM, yè « Yè », sinon DD/MM/YYYY */
function fmtChatTime(ts) {
  const d = new Date(ts), now = new Date();
  if (d.toDateString() === now.toDateString()) return fmtTime(ts);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yè';
  return String(d.getDate()).padStart(2, '0') + '/' +
    String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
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
  if (!res.ok) {
    const err = new Error(data.error || ('Erè sèvè (' + res.status + ')'));
    err.status = res.status;
    // Sesyon an ekspire (egzanp sèvè a redemare epi kont la efase) :
    // retounen nan ekran enskripsyon an otomatikman, yon sèl fwa.
    if (res.status === 401 && state.token &&
        path !== '/register' && path !== '/verify') {
      sessionExpired(data.error && data.error.includes('30 jou')
        ? data.error : undefined);
    }
    throw err;
  }
  return data;
}

/* Sesyon ekspire : netwaye token an epi retounen enskri ankò */
let sessionExpiryHandled = false;
function sessionExpired(message) {
  if (sessionExpiryHandled) return;
  sessionExpiryHandled = true;
  endCall(false);
  if (state.ws) { state.ws.onclose = null; try { state.ws.close(); } catch {} state.ws = null; }
  state.token = null; state.me = null; state.contacts = [];
  state.conversations = []; state.statuses = []; state.currentPeer = null;
  store.del('token'); store.del('me'); store.del('lastActiveAt');
  $('auth-step-code').classList.add('hidden');
  $('auth-step-register').classList.remove('hidden');
  showScreen('auth');
  const text = message || 'Sesyon w ekspire. Enskri ankò pou kontinye.';
  authError(text);
  toast(text);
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
  const email = $('auth-email').value.trim();
  authError('');
  if (!name || !phone) return authError('Ekri non ou ak nimewo telefòn ou.');
  if (!email) return authError('Ekri email ou — se la kòd konfimasyon an ap rive.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return authError('Email la pa valab. Verifye l epi eseye ankò (egzanp : non@egzanp.com).');
  }
  const btn = $('btn-register');
  btn.disabled = true; btn.textContent = 'Ap voye kòd la…';
  try {
    const data = await api('/register', { method: 'POST', body: { name, phone, email } });
    pendingPhone = phone;
    $('auth-step-register').classList.add('hidden');
    $('auth-step-code').classList.remove('hidden');
    $('auth-code').focus();
    if (data.channel === 'email') {
      $('auth-code-note').textContent =
        'Nou voye kòd la nan email ou a (' + email + '). ' +
        'Tcheke bwat resepsyon w (ak Spam), epi antre kòd 6 chif la isit la :';
      toast('Kòd la voye nan email ou a 📧');
    } else {
      // Sèvè a poko branche email la : kòd manyèl (mòd tès).
      $('auth-code-note').textContent =
        'Antre kòd 6 chif la isit la. Si w poko resevwa l, ' +
        'mande administratè a ba w kòd la.';
      toast('Kòd la voye sou ' + phone);
    }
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
    sessionExpiryHandled = false;
    state.token = data.token;
    state.me = { name: data.name, phone: data.phone, avatar: data.avatar || null };
    store.set('token', state.token);
    store.set('me', state.me);
    lastActivityWrite = 0; touchActivity();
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
  renderApel();
}
/* Lis diskisyon yo (ekran prensipal) */
async function loadConversations() {
  try {
    const data = await api('/conversations');
    state.conversations = data.conversations || [];
  } catch (e) {
    if (e.status === 401) throw e; // sessionExpired() deja okipe l
    // Ansyen sèvè san /conversations : sèvi ak lis kontak yo
    state.conversations = state.contacts.map((c) => ({
      ...c, lastMessage: null, unread: 0,
    }));
  }
  renderChats();
}
const PREVIEW_LABEL = { image: '📷 Foto', voice: '🎤 Vwa', document: '📄 Dokiman' };
function chatRow(conv) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = conv.lastMessage;
  let previewHtml, timeHtml = '';
  if (last) {
    const ticks = last.mine
      ? '<span class="ticks' + (last.read ? ' read' : '') + '">✓✓</span>'
      : '';
    const preview = last.type === 'text'
      ? escapeHtml(last.preview || '')
      : escapeHtml(PREVIEW_LABEL[last.type] || last.type);
    previewHtml = '<div class="contact-status chat-preview' +
      (conv.unread ? ' unread' : '') + '">' + ticks + preview + '</div>';
    timeHtml = '<span class="chat-row-time' + (conv.unread ? ' unread' : '') +
      '">' + escapeHtml(fmtChatTime(last.createdAt)) + '</span>';
  } else {
    previewHtml = '<div class="contact-status' + (conv.online ? ' online' : '') + '">' +
      (conv.online ? 'An liy' : escapeHtml(fmtLastSeen(conv.lastSeen))) + '</div>';
  }
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' + avatarInner(conv) +
    '</span><span class="presence-dot' + (conv.online ? ' online' : '') + '"></span></span>' +
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(conv.name) +
    '</span>' + previewHtml + '</span>' +
    '<span class="chat-row-side">' + timeHtml +
    (conv.unread ? '<span class="unread-badge">' + conv.unread + '</span>' : '') +
    '</span>';
  row.addEventListener('click', () => openChat(conv));
  return row;
}
function renderChats() {
  const list = $('chats-list');
  if (!list) return;
  list.innerHTML = '';
  const q = state.chatsQuery;
  const shown = state.conversations.filter((c) => matchesQuery(c, q));
  const withMessages = shown.filter((c) => c.lastMessage);
  const others = shown.filter((c) => !c.lastMessage);
  for (const c of withMessages) list.appendChild(chatRow(c));
  if (others.length) {
    list.appendChild(sectionTitle('Kontak'));
    for (const c of others) list.appendChild(chatRow(c));
  }
  const empty = $('chats-empty');
  empty.classList.toggle('hidden', shown.length > 0);
  if (!shown.length) {
    empty.textContent = q
      ? 'Pa gen diskisyon ki koresponn ak rechèch la.'
      : 'Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ' +
        'yon nouvo mesaj, oswa envite zanmi w yo enstale Whatching.';
  }
  const totalUnread = state.conversations.reduce((n, c) => n + (c.unread || 0), 0);
  const badge = $('nav-unread-badge');
  badge.textContent = totalUnread;
  badge.classList.toggle('hidden', totalUnread === 0);
}
$('chats-search').addEventListener('input', (e) => {
  state.chatsQuery = e.target.value;
  renderChats();
});
/* Ekran Apèl : kontak yo ak bouton apèl vwa / videyo */
function renderApel() {
  const list = $('apel-list');
  if (!list) return;
  list.innerHTML = '';
  for (const c of state.contacts) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(c) +
      '</span><span class="presence-dot' + (c.online ? ' online' : '') + '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(c.name) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>';
    row.addEventListener('click', () => openChat(c));
    const voiceBtn = document.createElement('button');
    voiceBtn.className = 'apel-btn';
    voiceBtn.textContent = '📞';
    voiceBtn.title = 'Apèl vwa ak ' + c.name;
    voiceBtn.setAttribute('aria-label', 'Apèl vwa ak ' + c.name);
    voiceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentPeer = c;
      startCall(false);
    });
    const videoBtn = document.createElement('button');
    videoBtn.className = 'apel-btn';
    videoBtn.textContent = '📹';
    videoBtn.title = 'Apèl videyo ak ' + c.name;
    videoBtn.setAttribute('aria-label', 'Apèl videyo ak ' + c.name);
    videoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentPeer = c;
      startCall(true);
    });
    row.appendChild(voiceBtn);
    row.appendChild(videoBtn);
    list.appendChild(row);
  }
  $('apel-empty').classList.toggle('hidden', state.contacts.length > 0);
}
/* Nimewo telefòn : konpare dènye 8 chif yo (pou +509 elatriye) */
function digitsOnly(phone) { return String(phone || '').replace(/\D/g, ''); }
function phoneKey(phone) { return digitsOnly(phone).slice(-8); }
function samePhone(a, b) {
  const ka = phoneKey(a), kb = phoneKey(b);
  return ka.length >= 8 && ka === kb;
}
function findAccountByPhone(phone) {
  return state.contacts.find((c) => samePhone(c.phone, phone)) || null;
}
function matchesQuery(contact, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  if ((contact.name || '').toLowerCase().includes(q)) return true;
  const qd = digitsOnly(q);
  return qd.length > 0 && digitsOnly(contact.phone).includes(qd);
}
/* Kontak pou montre : non lokal la + enfòmasyon kont la (an liy, dènye fwa) */
function resolveContact(saved) {
  const account = findAccountByPhone(saved.phone);
  return account
    ? { ...account, name: saved.name || account.name }
    : { phone: saved.phone, name: saved.name, online: false, lastSeen: null };
}
function contactRow(contact, options = {}) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' + avatarInner(contact) +
    '</span><span class="presence-dot' + (contact.online ? ' online' : '') + '"></span></span>' +
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(contact.name) +
    '</span><div class="contact-status' + (contact.online ? ' online' : '') + '">' +
    (contact.online ? 'An liy' : escapeHtml(fmtLastSeen(contact.lastSeen))) +
    ' · ' + escapeHtml(contact.phone) + '</div></span>';
  row.addEventListener('click', () => {
    if (options.onPick) options.onPick(contact);
    else openChat(contact);
  });
  if (options.onRemove) {
    const btn = document.createElement('button');
    btn.className = 'contact-remove';
    btn.textContent = '✕';
    btn.title = 'Retire kontak la';
    btn.setAttribute('aria-label', 'Retire ' + contact.name);
    btn.addEventListener('click', (e) => { e.stopPropagation(); options.onRemove(contact); });
    row.appendChild(btn);
  }
  return row;
}
function sectionTitle(text) {
  const h = document.createElement('div');
  h.className = 'contacts-section-title';
  h.textContent = text;
  return h;
}
function renderContacts() {
  const list = $('contacts-list');
  list.innerHTML = '';
  const q = state.contactsQuery;
  const mine = state.myContacts.map(resolveContact).filter((c) => matchesQuery(c, q));
  const phone = (state.settings.syncContacts ? state.phoneMatches : [])
    .map(resolveContact).filter((c) => matchesQuery(c, q));
  const all = state.contacts.filter((c) => matchesQuery(c, q));

  if (mine.length) {
    list.appendChild(sectionTitle('Kontak mwen yo'));
    for (const c of mine) {
      list.appendChild(contactRow(c, { onRemove: removeMyContact }));
    }
  }
  if (phone.length) {
    list.appendChild(sectionTitle('Kontak telefòn mwen'));
    for (const c of phone) list.appendChild(contactRow(c));
  }
  if (all.length) {
    list.appendChild(sectionTitle('Tout itilizatè Whatching'));
    for (const c of all) list.appendChild(contactRow(c));
  }
  const nothing = !mine.length && !phone.length && !all.length;
  const empty = $('contacts-empty');
  empty.classList.toggle('hidden', !nothing);
  if (nothing) {
    empty.textContent = q
      ? 'Pa gen kontak ki koresponn ak rechèch la.'
      : 'Poko gen lòt moun enskri. Envite zanmi w yo enstale Whatching epi ' +
        'enskri ak nimewo telefòn yo — y ap parèt isit la otomatikman.';
  }
  if (state.currentPeer) {
    const fresh = state.contacts.find((c) => c.phone === state.currentPeer.phone);
    if (fresh) {
      state.currentPeer = { ...fresh, name: state.currentPeer.name };
      renderChatHeader();
    }
  }
}
$('contacts-search').addEventListener('input', (e) => {
  state.contactsQuery = e.target.value;
  renderContacts();
});

/* ---------------- Nouvo mesaj (chwazi kontak) ---------------- */
function renderPicker() {
  const q = $('picker-search').value;
  const list = $('picker-list');
  list.innerHTML = '';
  const seen = new Set();
  const entries = [];
  for (const saved of [...state.myContacts,
      ...(state.settings.syncContacts ? state.phoneMatches : [])]) {
    const c = resolveContact(saved);
    if (!seen.has(phoneKey(c.phone))) { seen.add(phoneKey(c.phone)); entries.push(c); }
  }
  for (const c of state.contacts) {
    if (!seen.has(phoneKey(c.phone))) { seen.add(phoneKey(c.phone)); entries.push(c); }
  }
  const shown = entries.filter((c) => matchesQuery(c, q));
  for (const c of shown) {
    list.appendChild(contactRow(c, {
      onPick: (contact) => { closePicker(); openChat(contact); },
    }));
  }
  $('picker-empty').classList.toggle('hidden', shown.length > 0);
}
function openPicker() {
  $('picker-search').value = '';
  renderPicker();
  $('picker-overlay').classList.remove('hidden');
}
function closePicker() { $('picker-overlay').classList.add('hidden'); }
$('btn-new-message').addEventListener('click', openPicker);
$('btn-close-picker').addEventListener('click', closePicker);
$('picker-search').addEventListener('input', renderPicker);
$('picker-overlay').addEventListener('click', (e) => {
  if (e.target === $('picker-overlay')) closePicker();
});

/* ---------------- Ajoute kontak ---------------- */
function openAddContact() {
  $('add-contact-msg').classList.add('hidden');
  $('btn-share-app').classList.add('hidden');
  $('add-contact-overlay').classList.remove('hidden');
}
function closeAddContact() { $('add-contact-overlay').classList.add('hidden'); }
$('btn-open-add-contact').addEventListener('click', () => {
  closePicker();
  openAddContact();
});
$('btn-close-add-contact').addEventListener('click', closeAddContact);
$('add-contact-overlay').addEventListener('click', (e) => {
  if (e.target === $('add-contact-overlay')) closeAddContact();
});
function removeMyContact(contact) {
  state.myContacts = state.myContacts.filter((c) => !samePhone(c.phone, contact.phone));
  store.set('myContacts', state.myContacts);
  renderContacts();
  toast(contact.name + ' retire nan kontak ou yo.');
}
$('btn-add-contact').addEventListener('click', async () => {
  const name = $('add-contact-name').value.trim();
  const phone = $('add-contact-phone').value.trim();
  const msg = $('add-contact-msg');
  msg.classList.add('hidden');
  $('btn-share-app').classList.add('hidden');
  if (!name || digitsOnly(phone).length < 8) {
    msg.textContent = 'Ekri non moun nan ak yon nimewo telefòn ki valab.';
    msg.classList.remove('hidden');
    return;
  }
  if (state.me && samePhone(phone, state.me.phone)) {
    msg.textContent = 'Se nimewo pa w sa a — ou pa bezwen ajoute tèt ou.';
    msg.classList.remove('hidden');
    return;
  }
  const btn = $('btn-add-contact');
  btn.disabled = true; btn.textContent = 'Ap verifye…';
  try { await loadContacts(); } catch {}
  btn.disabled = false; btn.textContent = 'Ajoute kontak la';
  const account = findAccountByPhone(phone);
  if (!account) {
    msg.textContent = name + ' poko gen kont Whatching ak nimewo sa a. ' +
      'Voye lyen telechajman an ba li pou l enstale app la epi enskri : ' + DOWNLOAD_LINK;
    msg.classList.remove('hidden');
    $('btn-share-app').classList.remove('hidden');
    return;
  }
  if (!state.myContacts.some((c) => samePhone(c.phone, account.phone))) {
    state.myContacts.push({ name, phone: account.phone });
    store.set('myContacts', state.myContacts);
  }
  $('add-contact-name').value = '';
  $('add-contact-phone').value = '';
  closeAddContact();
  renderContacts();
  toast(name + ' ajoute nan kontak ou yo ✅');
  openChat({ ...account, name });
});
$('btn-share-app').addEventListener('click', async () => {
  const text = 'Enstale Whatching pou nou ka pale an tan reyèl : ' + DOWNLOAD_LINK;
  if (navigator.share) {
    try { await navigator.share({ title: 'Whatching', text, url: DOWNLOAD_LINK }); return; }
    catch {}
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('Lyen an kopye — kole l nan yon mesaj pou voye l.');
  } catch {
    toast('Lyen telechajman an : ' + DOWNLOAD_LINK);
  }
});

/* ---------------- Sinkronizasyon kontak telefòn ---------------- */
function contactsPlugin() {
  const cap = window.Capacitor;
  return (cap && cap.Plugins && cap.Plugins.Contacts) || null;
}
async function syncPhoneContacts(options = {}) {
  const plugin = contactsPlugin();
  if (!plugin) {
    if (!options.silent) {
      toast('Sinkronizasyon kontak la mache sèlman nan app Android la, ' +
        'pa nan navigatè a. Enstale APK Whatching la pou w itilize l.');
    }
    return false;
  }
  try {
    let perm = await plugin.checkPermissions();
    if (perm.contacts !== 'granted') perm = await plugin.requestPermissions();
    if (perm.contacts !== 'granted') {
      if (!options.silent) {
        toast('Ou refize pèmisyon kontak yo. Pou sinkronize, bay Whatching ' +
          'pèmisyon li kontak telefòn ou yo lè l mande w.');
      }
      return false;
    }
    try { await loadContacts(); } catch {}
    const result = await plugin.getContacts({
      projection: { name: true, phones: true },
    });
    const matches = [];
    const seen = new Set();
    for (const entry of result.contacts || []) {
      const displayName = (entry.name && (entry.name.display ||
        [entry.name.given, entry.name.family].filter(Boolean).join(' '))) || '';
      for (const ph of entry.phones || []) {
        const number = ph && ph.number;
        if (!number) continue;
        const account = findAccountByPhone(number);
        if (account && !seen.has(phoneKey(account.phone))) {
          seen.add(phoneKey(account.phone));
          matches.push({ name: displayName || account.name, phone: account.phone });
        }
      }
    }
    state.phoneMatches = matches;
    store.set('phoneMatches', matches);
    renderContacts();
    const status = $('sync-status');
    if (status) {
      status.textContent = matches.length
        ? matches.length + ' kontak telefòn ou gen kont Whatching deja — ' +
          'yo nan seksyon « Kontak telefòn mwen » an.'
        : 'Okenn kontak telefòn ou poko gen kont Whatching. ' +
          'Envite yo enstale app la !';
    }
    if (!options.silent) {
      toast(matches.length
        ? 'Sinkronizasyon fini : ' + matches.length + ' kontak jwenn sou Whatching.'
        : 'Sinkronizasyon fini : okenn kontak ou poko sou Whatching.');
    }
    return true;
  } catch (e) {
    if (!options.silent) {
      toast('Sinkronizasyon an pa mache : ' + (e.message || e));
    }
    return false;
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
    markRead().then(() => loadConversations().catch(() => {}));
  } catch (e) { toast(e.message); }
}
function renderChatHeader() {
  const c = state.currentPeer;
  if (!c) return;
  setAvatarEl($('chat-avatar'), c);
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
    loadConversations().catch(() => {});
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
  switchTab('diskisyon');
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
    loadConversations().catch(() => {});
  };
  ws.onmessage = (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.kind === 'presence') {
      const c = state.contacts.find((x) => x.phone === msg.phone);
      if (c) { c.online = msg.online; c.lastSeen = msg.lastSeen; }
      else { loadContacts().catch(() => {}); return; }
      renderContacts();
      const conv = state.conversations.find((x) => x.phone === msg.phone);
      if (conv) { conv.online = msg.online; conv.lastSeen = msg.lastSeen; renderChats(); }
      renderApel();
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
      loadConversations().catch(() => {});
    } else if (msg.kind === 'read') {
      if (state.currentPeer && msg.by === state.currentPeer.phone) {
        for (const m of state.messages) {
          if (m.from === state.me.phone && !m.readAt) m.readAt = msg.at;
        }
        renderMessages();
      }
      loadConversations().catch(() => {});
    } else if (msg.kind === 'profile') {
      // Yon kontak chanje foto profil li : rafrechi lis yo
      loadContacts().catch(() => {});
      loadConversations().catch(() => {});
    } else if (msg.kind === 'status') {
      // Nouvo estati (oswa estati efase) : rafrechi + pwen vèt la
      loadStatuses().catch(() => {});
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

/* ---------------- Profil mwen (foto profil) ---------------- */
function renderProfile() {
  setAvatarEl($('profile-avatar'), state.me);
  $('profile-name').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('btn-remove-avatar').classList.toggle('hidden', !(state.me && state.me.avatar));
}
async function saveAvatar(avatar) {
  const data = await api('/profile/avatar', { method: 'POST', body: { avatar } });
  if (state.me) {
    state.me.avatar = data.avatar || null;
    store.set('me', state.me);
  }
  renderProfile();
  renderContacts();
  renderChats();
}
$('btn-change-avatar').addEventListener('click', () => {
  if (!state.token) return toast('Konekte anvan pou w chanje foto profil ou.');
  $('avatar-input').click();
});
$('avatar-input').addEventListener('change', () => {
  const file = $('avatar-input').files[0];
  $('avatar-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    return toast('Chwazi yon foto (imaj) pou foto profil la.');
  }
  // Redwi foto a : kare 256x256 maksimòm, JPEG, anvan n voye l
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    URL.revokeObjectURL(url);
    try {
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const side = Math.min(256, size);
      const canvas = document.createElement('canvas');
      canvas.width = side; canvas.height = side;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img,
        (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2,
        size, size, 0, 0, side, side);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const btn = $('btn-change-avatar');
      btn.disabled = true; btn.textContent = 'Ap anrejistre foto a…';
      await saveAvatar(dataUrl);
      btn.disabled = false; btn.textContent = '📷 Chanje foto profil';
      toast('Foto profil ou chanje ✅ Tout kontak ou yo ap wè l.');
    } catch (e) {
      $('btn-change-avatar').disabled = false;
      $('btn-change-avatar').textContent = '📷 Chanje foto profil';
      toast(e.message);
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-remove-avatar').addEventListener('click', async () => {
  try {
    await saveAvatar(null);
    toast('Foto profil la retire.');
  } catch (e) { toast(e.message); }
});

/* ---------------- Estati (tèks / foto / audio / videyo, 24 èdtan) ---------------- */
async function loadStatuses() {
  const data = await api('/statuses');
  state.statuses = data.statuses || [];
  renderStatuses();
  const othersHave = state.me &&
    state.statuses.some((s) => s.phone !== state.me.phone);
  $('nav-status-dot').classList.toggle('hidden', !othersHave);
}
function openStatusScreen() {
  showScreen('status');
  $('status-loading').classList.remove('hidden');
  loadStatuses()
    .catch((e) => toast(e.message))
    .finally(() => $('status-loading').classList.add('hidden'));
}
$('btn-back-status').addEventListener('click', () => switchTab('diskisyon'));

/* Gwoupe estati yo pa moun : pa m yo anvan, apre sa moun ki gen
   estati ki pi resan an anvan. */
function groupedStatuses() {
  const groups = new Map();
  for (const s of state.statuses) { // sèvè a voye yo nouvo anvan
    if (!groups.has(s.phone)) {
      groups.set(s.phone, {
        phone: s.phone, name: s.name, avatar: s.avatar,
        latest: s.createdAt, items: [],
      });
    }
    groups.get(s.phone).items.push(s);
  }
  const list = [...groups.values()];
  for (const g of list) g.items.sort((a, b) => a.createdAt - b.createdAt);
  list.sort((a, b) => {
    const aMine = state.me && a.phone === state.me.phone;
    const bMine = state.me && b.phone === state.me.phone;
    if (aMine !== bMine) return aMine ? -1 : 1;
    return b.latest - a.latest;
  });
  return list;
}
const STATUS_TYPE_LABEL = { text: '✏️ Tèks', photo: '📷 Foto', audio: '🎤 Audio', video: '🎬 Videyo' };
function renderStatuses() {
  const list = $('status-list');
  list.innerHTML = '';
  const groups = groupedStatuses();
  for (const g of groups) {
    const mine = state.me && g.phone === state.me.phone;
    const types = [...new Set(g.items.map((s) => STATUS_TYPE_LABEL[s.type]))].join(' · ');
    const row = document.createElement('button');
    row.className = 'status-row';
    row.innerHTML =
      '<span class="status-ring"><span class="avatar">' + avatarInner(g) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(mine ? 'Estati mwen' : g.name) + '</span>' +
      '<div class="contact-status">' + g.items.length + ' estati · ' +
      escapeHtml(types) + ' · ' + escapeHtml(fmtTimeAgo(g.latest)) + '</div></span>' +
      '<span class="status-entry-arrow">›</span>';
    row.addEventListener('click', () => openStatusViewer(g));
    list.appendChild(row);
  }
  $('status-empty').classList.toggle('hidden', groups.length > 0);
}
async function publishStatus(type, content, btn, btnLabel) {
  if (btn) { btn.disabled = true; btn.textContent = 'Ap pibliye…'; }
  try {
    await api('/status', { method: 'POST', body: { type, content } });
    toast('Estati ou a pibliye ✅ Li ap disparèt apre 24 èdtan.');
    await loadStatuses();
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
  }
}

/* Estati tèks */
function closeStatusText() { $('status-text-overlay').classList.add('hidden'); }
$('btn-status-text').addEventListener('click', () => {
  $('status-text-input').value = '';
  $('status-text-count').textContent = '0 / 500';
  $('status-text-overlay').classList.remove('hidden');
  $('status-text-input').focus();
});
$('status-text-input').addEventListener('input', (e) => {
  $('status-text-count').textContent = e.target.value.length + ' / 500';
});
$('btn-close-status-text').addEventListener('click', closeStatusText);
$('status-text-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-text-overlay')) closeStatusText();
});
$('btn-publish-status-text').addEventListener('click', async () => {
  const text = $('status-text-input').value.trim();
  if (!text) return toast('Ekri yon tèks pou estati a anvan.');
  const ok = await publishStatus('text', text,
    $('btn-publish-status-text'), 'Pibliye estati a');
  if (ok) closeStatusText();
});

/* Estati audio (anrejistre ak mikwo a, menm jan ak mesaj vokal) */
let statusRecorder = null, statusRecChunks = [], statusRecStartedAt = 0;
let statusRecTimer = null, statusAudioData = null;
function resetStatusAudio() {
  clearInterval(statusRecTimer);
  if (statusRecorder && statusRecorder.state !== 'inactive') {
    statusRecorder.onstop = () => {
      statusRecorder.stream.getTracks().forEach((t) => t.stop());
    };
    try { statusRecorder.stop(); } catch {}
  }
  statusRecorder = null;
  statusAudioData = null;
  $('status-rec-bar').classList.add('hidden');
  $('status-audio-preview').classList.add('hidden');
  $('status-audio-preview').removeAttribute('src');
  $('btn-publish-status-audio').classList.add('hidden');
  $('btn-status-rec').classList.remove('hidden');
  $('btn-status-rec').textContent = '🔴 Kòmanse anrejistre';
  $('status-audio-note').textContent =
    'Peze bouton an pou w anrejistre vwa w. Ou ka koute l anvan w pibliye l.';
}
function closeStatusAudio() {
  resetStatusAudio();
  $('status-audio-overlay').classList.add('hidden');
}
$('btn-status-audio').addEventListener('click', () => {
  resetStatusAudio();
  $('status-audio-overlay').classList.remove('hidden');
});
$('btn-close-status-audio').addEventListener('click', closeStatusAudio);
$('btn-cancel-status-audio').addEventListener('click', closeStatusAudio);
$('status-audio-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-audio-overlay')) closeStatusAudio();
});
$('btn-status-rec').addEventListener('click', async () => {
  if (statusRecorder) { // ap anrejistre : sispann
    clearInterval(statusRecTimer);
    $('status-rec-bar').classList.add('hidden');
    const rec = statusRecorder; statusRecorder = null;
    rec.onstop = () => {
      rec.stream.getTracks().forEach((t) => t.stop());
      if (!statusRecChunks.length) {
        resetStatusAudio();
        return toast('Anrejistreman an vid. Eseye ankò.');
      }
      const blob = new Blob(statusRecChunks, { type: rec.mimeType || 'audio/webm' });
      if (blob.size > 2 * 1024 * 1024) {
        resetStatusAudio();
        return toast('Estati audio a twò long (limit ~2 Mo). Anrejistre yon pi kout.');
      }
      const reader = new FileReader();
      reader.onload = () => {
        statusAudioData = reader.result;
        const preview = $('status-audio-preview');
        preview.src = statusAudioData;
        preview.classList.remove('hidden');
        $('btn-status-rec').classList.add('hidden');
        $('btn-publish-status-audio').classList.remove('hidden');
        $('status-audio-note').textContent =
          'Koute anrejistreman an, epi peze « Pibliye estati a » si l bon.';
      };
      reader.readAsDataURL(blob);
    };
    rec.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    statusRecChunks = [];
    statusRecorder = new MediaRecorder(stream);
    statusRecorder.ondataavailable = (e) => {
      if (e.data.size) statusRecChunks.push(e.data);
    };
    statusRecorder.start();
    statusRecStartedAt = Date.now();
    $('status-rec-bar').classList.remove('hidden');
    $('btn-status-rec').textContent = '⏹️ Sispann anrejistreman an';
    statusRecTimer = setInterval(() => {
      const s = Math.floor((Date.now() - statusRecStartedAt) / 1000);
      $('status-rec-time').textContent =
        Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      if (s >= 120) $('btn-status-rec').click(); // 2 minit maksimòm
    }, 250);
  } catch {
    $('status-audio-note').textContent =
      'Mikwo a pa disponib. Bay app la pèmisyon mikwo a nan paramèt telefòn ou, epi eseye ankò.';
    toast('Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
});
$('btn-publish-status-audio').addEventListener('click', async () => {
  if (!statusAudioData) return toast('Anrejistre vwa w anvan.');
  const ok = await publishStatus('audio', statusAudioData,
    $('btn-publish-status-audio'), 'Pibliye estati a');
  if (ok) closeStatusAudio();
});

/* Estati foto (chwazi nan galri a, redwi a 1080px maksimòm) */
let statusPhotoData = null;
function closeStatusPhoto() {
  statusPhotoData = null;
  $('status-photo-preview').removeAttribute('src');
  $('status-photo-overlay').classList.add('hidden');
}
$('btn-status-photo').addEventListener('click', () => {
  $('status-photo-input').click();
});
$('status-photo-input').addEventListener('change', () => {
  const file = $('status-photo-input').files[0];
  $('status-photo-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    return toast('Chwazi yon foto (imaj) nan galri a.');
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    statusPhotoData = canvas.toDataURL('image/jpeg', 0.85);
    $('status-photo-preview').src = statusPhotoData;
    $('status-photo-overlay').classList.remove('hidden');
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-close-status-photo').addEventListener('click', closeStatusPhoto);
$('btn-cancel-status-photo').addEventListener('click', closeStatusPhoto);
$('status-photo-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-photo-overlay')) closeStatusPhoto();
});
$('btn-publish-status-photo').addEventListener('click', async () => {
  if (!statusPhotoData) return toast('Chwazi yon foto anvan.');
  const ok = await publishStatus('photo', statusPhotoData,
    $('btn-publish-status-photo'), 'Pibliye estati a');
  if (ok) closeStatusPhoto();
});

/* Estati videyo (chwazi nan galri a) */
let statusVideoFile = null;
function closeStatusVideo() {
  statusVideoFile = null;
  const preview = $('status-video-preview');
  preview.pause();
  preview.removeAttribute('src');
  $('status-video-overlay').classList.add('hidden');
}
$('btn-status-video').addEventListener('click', () => {
  $('status-video-input').click();
});
$('status-video-input').addEventListener('change', () => {
  const file = $('status-video-input').files[0];
  $('status-video-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('video/')) {
    return toast('Chwazi yon fichye videyo nan galri a.');
  }
  if (file.size > 8 * 1024 * 1024) {
    return toast('Videyo a twò gwo (limit ~8 Mo). Chwazi yon pi kout.');
  }
  statusVideoFile = file;
  $('status-video-preview').src = URL.createObjectURL(file);
  $('status-video-overlay').classList.remove('hidden');
});
$('btn-close-status-video').addEventListener('click', closeStatusVideo);
$('btn-cancel-status-video').addEventListener('click', closeStatusVideo);
$('status-video-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-video-overlay')) closeStatusVideo();
});
$('btn-publish-status-video').addEventListener('click', () => {
  if (!statusVideoFile) return toast('Chwazi yon videyo anvan.');
  const reader = new FileReader();
  reader.onload = async () => {
    const ok = await publishStatus('video', reader.result,
      $('btn-publish-status-video'), 'Pibliye estati a');
    if (ok) closeStatusVideo();
  };
  reader.onerror = () => toast('Videyo a pa ka li. Chwazi yon lòt videyo.');
  reader.readAsDataURL(statusVideoFile);
});

/* Gade estati yon moun */
let viewerGroup = null, viewerIndex = 0;
function openStatusViewer(group) {
  viewerGroup = group;
  viewerIndex = 0;
  renderStatusViewer();
  $('status-viewer').classList.remove('hidden');
}
function closeStatusViewer() {
  $('viewer-content').innerHTML = ''; // sispann audio/videyo a
  $('status-viewer').classList.add('hidden');
  viewerGroup = null;
}
function renderStatusViewer() {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  const mine = state.me && s.phone === state.me.phone;
  setAvatarEl($('viewer-avatar'), viewerGroup);
  $('viewer-name').textContent = mine ? 'Estati mwen' : s.name;
  $('viewer-time').textContent =
    STATUS_TYPE_LABEL[s.type] + ' · ' + fmtTimeAgo(s.createdAt);
  $('viewer-count').textContent =
    (viewerIndex + 1) + ' / ' + viewerGroup.items.length;
  $('btn-viewer-delete').classList.toggle('hidden', !mine);
  $('btn-viewer-prev').disabled = viewerIndex === 0;
  $('btn-viewer-next').disabled = viewerIndex >= viewerGroup.items.length - 1;
  const box = $('viewer-content');
  box.innerHTML = '';
  if (s.type === 'text') {
    const card = document.createElement('div');
    card.className = 'status-text-card';
    card.textContent = s.content;
    box.appendChild(card);
  } else if (s.type === 'photo') {
    const img = document.createElement('img');
    img.alt = 'Foto estati a';
    img.src = s.content;
    box.appendChild(img);
  } else if (s.type === 'audio') {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = s.content;
    box.appendChild(audio);
  } else {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.src = s.content;
    box.appendChild(video);
  }
}
$('btn-viewer-close').addEventListener('click', closeStatusViewer);
$('btn-viewer-prev').addEventListener('click', () => {
  if (viewerIndex > 0) { viewerIndex--; renderStatusViewer(); }
});
$('btn-viewer-next').addEventListener('click', () => {
  if (viewerGroup && viewerIndex < viewerGroup.items.length - 1) {
    viewerIndex++; renderStatusViewer();
  }
});
$('btn-viewer-delete').addEventListener('click', async () => {
  if (!viewerGroup) return;
  const s = viewerGroup.items[viewerIndex];
  try {
    await api('/status/' + s.id, { method: 'DELETE' });
    toast('Estati a efase.');
    await loadStatuses();
    const fresh = groupedStatuses().find((g) => g.phone === s.phone);
    if (!fresh) return closeStatusViewer();
    viewerGroup = fresh;
    viewerIndex = Math.min(viewerIndex, fresh.items.length - 1);
    renderStatusViewer();
  } catch (e) { toast(e.message); }
});

/* ---------------- Anviwònman ---------------- */
let settingsReturnTo = 'contacts';
function openSettings(returnTo) {
  settingsReturnTo = returnTo || (state.token ? 'contacts' : 'auth');
  $('settings-me').textContent = state.me
    ? state.me.name + ' · ' + state.me.phone
    : 'Ou poko konekte.';
  $('set-sync-contacts').checked = state.settings.syncContacts;
  $('sync-status').textContent = state.settings.syncContacts
    ? state.phoneMatches.length + ' kontak telefòn ou sou Whatching.'
    : '';
  $('set-ringtone').checked = state.settings.ringtone;
  $('set-vibrate').checked = state.settings.vibrate;
  $('set-server-url').value = store.get('serverUrl', '') || DEFAULT_SERVER_URL;
  renderProfile();
  showScreen('settings');
  if (state.token) {
    api('/settings')
      .then((d) => {
        $('set-autodelete').checked = d.autoDelete24h;
        if (state.me && 'avatar' in d) {
          state.me.avatar = d.avatar || null;
          store.set('me', state.me);
          renderProfile();
        }
      })
      .catch(() => {});
  }
  checkUpdate();
}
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
$('set-sync-contacts').addEventListener('change', async (e) => {
  if (!e.target.checked) {
    state.settings.syncContacts = false;
    store.set('syncContacts', false);
    $('sync-status').textContent = '';
    renderContacts();
    toast('Sinkronizasyon kontak la dezaktive.');
    return;
  }
  e.target.disabled = true;
  const ok = await syncPhoneContacts();
  e.target.disabled = false;
  state.settings.syncContacts = ok;
  store.set('syncContacts', ok);
  e.target.checked = ok;
  renderContacts();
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
  state.statuses = []; state.conversations = [];
  sessionExpiryHandled = false;
  store.del('token'); store.del('me'); store.del('lastActiveAt');
  showScreen('auth');
  toast('Ou dekonekte.');
});

/* Aktalizasyon : konpare vèsyon app la ak /app-info sou sèvè a.
   Lè gen yon nouvo vèsyon, itilizatè a telechaje nouvo APK a epi
   li enstale l sou ansyen an : kont li ak done li rete. */
function compareVersions(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}
function apkDownloadUrl(version) {
  return 'https://github.com/noelerick7/whatching-app/releases/download/v' +
    version + '/Whatching.apk';
}
let updateDismissed = false;   // « Pita » : kache dyalòg la, men banyè a rete
let latestVersion = null;
let updateAvailable = false;
let lastUpdateCheckAt = 0;
function openUpdateDownload() {
  const url = apkDownloadUrl(latestVersion || APP_VERSION);
  toast('Telechajman nouvo vèsyon an ap kòmanse…');
  // _system : louvri nan navigatè telefòn nan pou telechajman an fèt
  const win = window.open(url, '_system');
  if (!win) location.href = url;
}
/* Banyè pèmanan anlè Diskisyon + gwo bouton nan Anviwònman + pwen wouj
   sou meni ⋮ la : bouton aktyalizasyon an dwe enposib pou rate. */
function renderUpdateUI() {
  const show = updateAvailable && !!latestVersion;
  $('update-banner').classList.toggle('hidden', !show);
  $('btn-settings-update').classList.toggle('hidden', !show);
  $('settings-update-help').classList.toggle('hidden', !show);
  $('overflow-update-dot').classList.toggle('hidden', !show);
  if (show) {
    $('update-banner-title').textContent =
      '🆕 Nouvo vèsyon ' + latestVersion + ' disponib';
    $('btn-settings-update').textContent =
      '⬇️ Mete ajou kounye a (vèsyon ' + latestVersion + ')';
  }
}
function showUpdateDialog(data) {
  latestVersion = data.version;
  $('update-dialog-title').textContent =
    '🆕 Nouvo vèsyon ' + data.version + ' disponib';
  const list = $('update-dialog-changelog');
  list.innerHTML = '';
  for (const line of data.changelog || []) {
    const li = document.createElement('li');
    li.textContent = line;
    list.appendChild(li);
  }
  $('update-overlay').classList.remove('hidden');
}
$('btn-update-now').addEventListener('click', openUpdateDownload);
$('btn-banner-update').addEventListener('click', (e) => {
  e.stopPropagation();
  openUpdateDownload();
});
$('update-banner').addEventListener('click', openUpdateDownload);
$('btn-settings-update').addEventListener('click', openUpdateDownload);
$('btn-update-later').addEventListener('click', () => {
  updateDismissed = true;   // banyè a rete parèt jiskaske yo mete ajou
  $('update-overlay').classList.add('hidden');
  renderUpdateUI();
});
async function checkUpdate(manual) {
  // Limit rezo a : maksimòm 1 verifikasyon chak 5 minit (sof manyèl),
  // men banyè a toujou parèt si nou deja konnen gen nouvo vèsyon.
  if (!manual && Date.now() - lastUpdateCheckAt < 5 * 60 * 1000) {
    renderUpdateUI();
    return null;
  }
  lastUpdateCheckAt = Date.now();
  const info = $('update-info');
  const list = $('update-changelog');
  if (manual) { info.textContent = 'Ap verifye…'; list.innerHTML = ''; }
  try {
    const data = await api('/app-info');
    const newer = compareVersions(APP_VERSION, data.version) < 0;
    updateAvailable = newer;
    if (newer) latestVersion = data.version;
    renderUpdateUI();
    info.innerHTML = 'Vèsyon ou genyen an : <strong>' + APP_VERSION + '</strong>' +
      '<br>Dènye vèsyon an : <strong>' + escapeHtml(data.version) + '</strong>' +
      ' · Dènye modifikasyon : ' + escapeHtml(data.updatedAt) +
      (newer
        ? '<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la.'
        : '<br>Ou gen dènye vèsyon an ✅');
    list.innerHTML = '';
    for (const line of data.changelog || []) {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    }
    if (newer && (manual || !updateDismissed)) showUpdateDialog(data);
    else if (manual && !newer) toast('Ou gen dènye vèsyon an (' + APP_VERSION + ') ✅');
    return data;
  } catch (e) {
    if (manual) {
      info.textContent = 'Pa ka verifye aktyalizasyon an : ' + e.message;
      toast('Pa ka verifye aktyalizasyon an : ' + e.message);
    }
    return null;
  }
}
$('btn-check-update').addEventListener('click', () => checkUpdate(true));
/* Verifye ankò lè app la retounen devan (limite 5 minit nan checkUpdate) */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.token) checkUpdate(false);
});

/* ---------------- Demaraj ---------------- */
async function enterApp() {
  sessionExpiryHandled = false;
  touchActivity();
  $('me-label').textContent = state.me.name + ' · ' + state.me.phone;
  showScreen('contacts');
  connectWs();
  try { await loadContacts(); }
  catch (e) { if (e.status !== 401) toast(e.message); }
  loadConversations().catch(() => {});
  loadStatuses().catch(() => {}); // pou pwen vèt Estati a
  // Senkronize foto profil mwen an ak sa sèvè a genyen an
  api('/settings').then((d) => {
    if (state.me && 'avatar' in d) {
      state.me.avatar = d.avatar || null;
      store.set('me', state.me);
    }
  }).catch(() => {});
  if (state.settings.syncContacts) syncPhoneContacts({ silent: true });
  checkUpdate(false);   // verifye nouvo vèsyon an san bloke app la
}
(async function boot() {
  if (state.token && state.me) {
    const lastActiveAt = store.get('lastActiveAt', null);
    if (lastActiveAt && Date.now() - lastActiveAt > INACTIVITY_MS) {
      state.token = null; state.me = null;
      store.del('token'); store.del('me'); store.del('lastActiveAt');
      showScreen('auth');
      const text = 'Ou pa t itilize Whatching depi 30 jou. Enskri ankò pou kontinye.';
      authError(text); toast(text);
      return;
    }
    if (!lastActiveAt) touchActivity(); // ansyen vèsyon : kontè a kòmanse kounye a
    // Verifye token an toujou valab anvan n antre
    try {
      await api('/contacts');
      await enterApp();
      return;
    } catch (e) {
      // 401 : sessionExpired() deja montre mesaj la epi retounen enskri
      if (e.status !== 401) {
        state.token = null; state.me = null;
        store.del('token'); store.del('me');
      }
      return;
    }
  }
  showScreen('auth');
})();
