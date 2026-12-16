'use strict';
/* ============================================================
   NEVIATALK — kliyan mobil (client) pou vèsyon sèvè a
   ------------------------------------------------------------
   ⚙️ KONFIGIRASYON : mete adrès sèvè NEVIATALK la isit la.
   Lè sèvè a fin ebèje (hosted), ranplase liy anba a ak
   vrè adrès HTTPS la, pa egzanp :
     const DEFAULT_SERVER_URL = 'https://whatching.onrender.com';
   Itilizatè a ka chanje l tou nan Anviwònman > Sèvè a
   (li sere nan localStorage epi li pase anvan valè sa a).
   ============================================================ */
const DEFAULT_SERVER_URL = 'https://whatching-server.onrender.com';
const APP_VERSION = '1.7.1';
const DOWNLOAD_LINK = 'https://github.com/noelerick7/whatching-app/releases/tag/v1.7.1';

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
  groups: [],                            // [{ id, name, avatar, memberCount, lastMessage, unread }]
  currentGroup: null,                    // gwoup ki louvri a (oswa null)
  groupMembers: [],                      // manm gwoup ki louvri a
  channels: [],                          // [{ id, name, description, avatar, followerCount, following, mine }]
  currentChannel: null,                  // chèn ki louvri a (oswa null)
  channelPosts: [],                      // piblikasyon chèn ki louvri a
  ws: null,
  wsRetryMs: 1000,
  typingTimer: null,
  peerTypingTimer: null,
  call: null,                            // eta apèl la (gade seksyon Apèl)
  myContacts: store.get('myContacts', []),      // [{ name, phone }] ajoute manyèlman
  phoneMatches: store.get('phoneMatches', []),  // [{ name, phone }] kontak telefòn ki gen NEVIATALK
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
  for (const s of ['auth', 'contacts', 'kontak', 'apel', 'chat', 'settings', 'status', 'group-info', 'channels', 'channel', 'user-profile', 'follow-list', 'live', 'locked']) {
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
  if (tab === 'diskisyon') { loadConversations().catch(() => {}); }
  else if (tab === 'estati') {
    $('status-loading').classList.remove('hidden');
    loadChannels().catch(() => {});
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
/* 1.7.1 : selman non moun nan ki paret — nimewo telefon lot moun
   pa janm afiche nan entefas la. Si non an manke, libele jenerik. */
const FALLBACK_NAME = 'Itilizatè NEVIATALK';
function personName(person) {
  const name = typeof person === 'string' ? person : (person && person.name);
  const clean = typeof name === 'string' ? name.trim() : '';
  return clean || FALLBACK_NAME;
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
  return escapeHtml(initials(personName(person)));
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
  endGroupCall(false);
  endLiveSession(false);
  relockChats();
  if (state.ws) { state.ws.onclose = null; try { state.ws.close(); } catch {} state.ws = null; }
  state.token = null; state.me = null; state.contacts = [];
  state.conversations = []; state.statuses = []; state.currentPeer = null;
  state.groups = []; state.channels = []; state.currentGroup = null; state.currentChannel = null;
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
      toast('Kòd konfimasyon an voye.');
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
    toast('Byenveni sou NEVIATALK, ' + data.name + ' !');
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
  loadGroups().catch(() => {});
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
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(conv)) +
    '</span>' + previewHtml + '</span>' +
    '<span class="chat-row-side">' + timeHtml +
    (conv.unread ? '<span class="unread-badge">' + conv.unread + '</span>' : '') +
    '</span>';
  row.addEventListener('click', () => openChat(conv));
  return row;
}
function groupRow(group) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = group.lastMessage;
  let previewHtml, timeHtml = '';
  if (last) {
    const ticks = last.mine ? '<span class="ticks">✓✓</span>' : '';
    const sender = !last.mine
      ? escapeHtml(personName(last.fromName)) + ' : ' : '';
    const preview = last.type === 'text'
      ? escapeHtml(last.preview || '')
      : escapeHtml(PREVIEW_LABEL[last.type] || last.type);
    previewHtml = '<div class="contact-status chat-preview' +
      (group.unread ? ' unread' : '') + '">' + ticks + sender + preview + '</div>';
    timeHtml = '<span class="chat-row-time' + (group.unread ? ' unread' : '') +
      '">' + escapeHtml(fmtChatTime(last.createdAt)) + '</span>';
  } else {
    previewHtml = '<div class="contact-status">👥 ' +
      (group.memberCount || 0) + ' manm</div>';
  }
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' +
    entityAvatarInner(group, '👥') + '</span></span>' +
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(group.name) + '</span>' + previewHtml + '</span>' +
    '<span class="chat-row-side">' + timeHtml +
    (group.unread ? '<span class="unread-badge">' + group.unread + '</span>' : '') +
    '</span>';
  row.addEventListener('click', () => openGroupChat(group));
  return row;
}
function renderChats() {
  const list = $('chats-list');
  if (!list) return;
  list.innerHTML = '';
  const q = state.chatsQuery;
  // Konvèsasyon verouye yo pa parèt nan lis la (ni nan rechèch la) :
  // yon sèl ran « 🔒 Konvèsasyon verouye (N) » ki mande PIN lan.
  const lockedCount = lockedChatCount();
  if (lockedCount > 0 && !q) {
    const row = document.createElement('div');
    row.className = 'contact-row locked-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">🔒</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      'Konvèsasyon verouye (' + lockedCount + ')</span>' +
      '<div class="contact-status">' +
      (lockedSessionUnlocked ? 'Deverouye pou sesyon sa a — peze pou w wè yo'
        : 'Peze epi antre PIN ou pou w wè yo') + '</div></span>' +
      '<span class="status-entry-arrow">›</span>';
    row.addEventListener('click', openLockedChats);
    list.appendChild(row);
  }
  const shown = state.conversations.filter((c) =>
    matchesQuery(c, q) && !isLockedKey('c:' + c.phone));
  const shownGroups = (state.groups || []).filter((g) =>
    !isLockedKey('g:' + g.id) &&
    (!q || (g.name || '').toLowerCase().includes(q.trim().toLowerCase())));
  // Diskisyon 1-1 ak gwoup melanje, pi resan anvan
  const items = [
    ...shown.filter((c) => c.lastMessage)
      .map((c) => ({ at: c.lastMessage.createdAt, row: () => chatRow(c) })),
    ...shownGroups.map((g) => ({
      at: g.lastMessage ? g.lastMessage.createdAt : (g.createdAt || 0),
      row: () => groupRow(g),
    })),
  ].sort((a, b) => b.at - a.at);
  for (const item of items) list.appendChild(item.row());
  const others = shown.filter((c) => !c.lastMessage);
  if (others.length) {
    list.appendChild(sectionTitle('Kontak'));
    for (const c of others) list.appendChild(chatRow(c));
  }
  const empty = $('chats-empty');
  const nothing = !items.length && !others.length && !(lockedCount > 0 && !q);
  empty.classList.toggle('hidden', !nothing);
  if (nothing) {
    empty.textContent = q
      ? 'Pa gen diskisyon ki koresponn ak rechèch la.'
      : 'Poko gen diskisyon. Peze bouton vèt la anba a dwat pou w kòmanse ' +
        'yon nouvo mesaj, oswa envite zanmi w yo enstale NEVIATALK.';
  }
  // Badj la pa konte mesaj konvèsasyon verouye yo (apèsi kache)
  const totalUnread =
    state.conversations.filter((c) => !isLockedKey('c:' + c.phone))
      .reduce((n, c) => n + (c.unread || 0), 0) +
    (state.groups || []).filter((g) => !isLockedKey('g:' + g.id))
      .reduce((n, g) => n + (g.unread || 0), 0);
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
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(c)) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>';
    row.addEventListener('click', () => openChat(c));
    const voiceBtn = document.createElement('button');
    voiceBtn.className = 'apel-btn';
    voiceBtn.textContent = '📞';
    voiceBtn.title = 'Apèl vwa ak ' + personName(c);
    voiceBtn.setAttribute('aria-label', 'Apèl vwa ak ' + personName(c));
    voiceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentPeer = c;
      startCall(false);
    });
    const videoBtn = document.createElement('button');
    videoBtn.className = 'apel-btn';
    videoBtn.textContent = '📹';
    videoBtn.title = 'Apèl videyo ak ' + personName(c);
    videoBtn.setAttribute('aria-label', 'Apèl videyo ak ' + personName(c));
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
    '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(contact)) +
    '</span><div class="contact-status' + (contact.online ? ' online' : '') + '">' +
    (contact.online ? 'An liy' : escapeHtml(fmtLastSeen(contact.lastSeen))) +
    '</div></span>';
  row.addEventListener('click', () => {
    if (options.onPick) options.onPick(contact);
    else openChat(contact);
  });
  const avatarEl = row.querySelector('.avatar-wrap');
  if (avatarEl && contact.phone && !options.onPick) {
    avatarEl.title = 'Wè profil ' + personName(contact);
    avatarEl.addEventListener('click', (e) => {
      e.stopPropagation();
      openUserProfile(contact.phone);
    });
  }
  if (options.onRemove) {
    const btn = document.createElement('button');
    btn.className = 'contact-remove';
    btn.textContent = '✕';
    btn.title = 'Retire kontak la';
    btn.setAttribute('aria-label', 'Retire ' + personName(contact));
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
    list.appendChild(sectionTitle('Tout itilizatè NEVIATALK'));
    for (const c of all) list.appendChild(contactRow(c));
  }
  const nothing = !mine.length && !phone.length && !all.length;
  const empty = $('contacts-empty');
  empty.classList.toggle('hidden', !nothing);
  if (nothing) {
    empty.textContent = q
      ? 'Pa gen kontak ki koresponn ak rechèch la.'
      : 'Poko gen lòt moun enskri. Envite zanmi w yo enstale NEVIATALK epi ' +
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
  toast(personName(contact) + ' retire nan kontak ou yo.');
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
    msg.textContent = name + ' poko gen kont NEVIATALK ak nimewo sa a. ' +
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
  const text = 'Enstale NEVIATALK pou nou ka pale an tan reyèl : ' + DOWNLOAD_LINK;
  if (navigator.share) {
    try { await navigator.share({ title: 'NEVIATALK', text, url: DOWNLOAD_LINK }); return; }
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
        'pa nan navigatè a. Enstale APK NEVIATALK la pou w itilize l.');
    }
    return false;
  }
  try {
    let perm = await plugin.checkPermissions();
    if (perm.contacts !== 'granted') perm = await plugin.requestPermissions();
    if (perm.contacts !== 'granted') {
      if (!options.silent) {
        toast('Ou refize pèmisyon kontak yo. Pou sinkronize, bay NEVIATALK ' +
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
        ? matches.length + ' kontak telefòn ou gen kont NEVIATALK deja — ' +
          'yo nan seksyon « Kontak telefòn mwen » an.'
        : 'Okenn kontak telefòn ou poko gen kont NEVIATALK. ' +
          'Envite yo enstale app la !';
    }
    if (!options.silent) {
      toast(matches.length
        ? 'Sinkronizasyon fini : ' + matches.length + ' kontak jwenn sou NEVIATALK.'
        : 'Sinkronizasyon fini : okenn kontak ou poko sou NEVIATALK.');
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
  state.currentGroup = null;
  state.currentPeer = contact;
  $('btn-call-voice').classList.remove('hidden');
  $('btn-call-video').classList.remove('hidden');
  $('btn-call-voice').title = 'Apèl vwa';
  $('btn-call-video').title = 'Apèl videyo';
  $('chat-presence-dot').classList.remove('hidden');
  closeEmojiPanel();
  applyWallpaper();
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
  if (state.currentGroup) {
    const g = state.currentGroup;
    $('chat-avatar').innerHTML = entityAvatarInner(g, '👥');
    $('chat-name').textContent = g.name;
    if ($('typing-bubble').classList.contains('hidden')) {
      $('chat-status').textContent = (g.memberCount || state.groupMembers.length || 0) + ' manm';
    }
    return;
  }
  const c = state.currentPeer;
  if (!c) return;
  setAvatarEl($('chat-avatar'), c);
  $('chat-name').textContent = personName(c);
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
    return '<img class="msg-img" alt="Foto" src="' + m.body + '">' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje foto a">⬇️</button>';
  }
  if (m.type === 'voice') {
    return '<audio controls preload="metadata" src="' + m.body + '"></audio>' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje vwa a">⬇️</button>';
  }
  if (m.type === 'document') {
    let name = 'Dokiman', data = m.body;
    try { const parsed = JSON.parse(m.body); name = parsed.name || name; data = parsed.data; }
    catch {}
    return '<a class="doc-link" download="' + escapeHtml(name) + '" href="' + data +
      '">📄 ' + escapeHtml(name) + '</a>' +
      '<button class="msg-download" title="Telechaje" aria-label="Telechaje dokiman an">⬇️</button>';
  }
  return escapeHtml(m.body).replace(/\n/g, '<br>');
}
function renderMessages(scrollBottom) {
  const box = $('chat-messages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  box.innerHTML = '';
  for (const m of state.messages) {
    const mine = state.me && m.from === state.me.phone;
    const div = document.createElement('div');
    div.className = 'bubble ' + (mine ? 'mine' : 'theirs');
    let meta = fmtTime(m.createdAt);
    if (state.currentGroup) {
      if (mine) {
        meta += (m.readCount > 0)
          ? ' <span class="ticks read">✓✓</span> Li pa ' + m.readCount
          : ' <span class="ticks">✓</span>';
      }
    } else {
      meta += ticksHtml(m);
    }
    const senderHtml = (state.currentGroup && !mine)
      ? '<div class="bubble-sender">' + escapeHtml(personName(m.fromName)) + '</div>' : '';
    div.innerHTML = senderHtml + messageBodyHtml(m) +
      '<div class="bubble-meta">' + meta + '</div>';
    const dl = div.querySelector('.msg-download');
    if (dl) {
      dl.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadMessage(m);
      });
    }
    attachLongPress(div, () => openMessageMenu(m));
    box.appendChild(div);
  }
  if (scrollBottom || nearBottom) box.scrollTop = box.scrollHeight;
}
async function sendMessage(type, body) {
  if (state.currentGroup) return sendGroupMessage(type, body);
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
  if (state.ws && state.ws.readyState === WebSocket.OPEN && state.currentGroup) {
    state.ws.send(JSON.stringify({
      kind: 'group-typing', groupId: state.currentGroup.id, typing,
    }));
    return;
  }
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
  closeEmojiPanel();
  sendTyping(false);
  sendMessage('text', text);
});
composer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('btn-send').click(); }
});
$('btn-back-contacts').addEventListener('click', () => {
  state.currentPeer = null;
  state.currentGroup = null;
  closeEmojiPanel();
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
    loadChannels().catch(() => {});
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
        const lockedHidden = isLockedKey('c:' + m.from) && !lockedSessionUnlocked;
        toast(lockedHidden ? 'Nouvo mesaj 🔒'
          : 'Nouvo mesaj de ' + (c ? personName(c) : contactName(m.from)));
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
    } else if (msg.kind === 'group-message') {
      const m = msg.message;
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        if (!state.messages.some((x) => String(x.id) === String(m.id))) {
          state.messages.push(m);
          renderMessages(true);
        }
        markGroupRead(msg.groupId);
      } else {
        const g = (state.groups || []).find((x) => String(x.id) === String(msg.groupId));
        const lockedHidden = isLockedKey('g:' + msg.groupId) && !lockedSessionUnlocked;
        toast(lockedHidden ? 'Nouvo mesaj 🔒'
          : 'Nouvo mesaj' + (g ? ' nan gwoup ' + g.name : ' nan yon gwoup'));
      }
      loadGroups().catch(() => {});
    } else if (msg.kind === 'group-typing') {
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        const member = state.groupMembers.find((x) => x.phone === msg.from);
        const who = member ? personName(member) : contactName(msg.from);
        $('typing-bubble').classList.toggle('hidden', !msg.typing);
        $('chat-status').textContent = msg.typing
          ? who + ' ap ekri…'
          : (state.currentGroup.memberCount || 0) + ' manm';
        clearTimeout(state.peerTypingTimer);
        if (msg.typing) {
          state.peerTypingTimer = setTimeout(() => {
            $('typing-bubble').classList.add('hidden');
            renderChatHeader();
          }, 4000);
        }
      }
    } else if (msg.kind === 'group') {
      loadGroups().catch(() => {});
      if (state.currentGroup && String(state.currentGroup.id) === String(msg.groupId)) {
        refreshOpenGroup().catch(() => {});
      }
    } else if (msg.kind === 'channel-post') {
      loadChannels().catch(() => {});
      if (state.currentChannel && String(state.currentChannel.id) === String(msg.channelId)) {
        if (msg.post && !state.channelPosts.some((x) => String(x.id) === String(msg.post.id))) {
          state.channelPosts.push(msg.post);
          renderChannelPosts(true);
        } else {
          openChannel(state.currentChannel, true).catch(() => {});
        }
      }
    } else if (msg.kind === 'message-deleted') {
      const before = state.messages.length;
      state.messages = state.messages.filter((x) => String(x.id) !== String(msg.id));
      if (state.messages.length !== before) renderMessages();
      loadConversations().catch(() => {});
      loadGroups().catch(() => {});
    } else if (msg.kind === 'new-follower') {
      handleNewFollower(msg);
    } else if (msg.kind === 'live-started') {
      handleLiveStarted(msg);
    } else if (msg.kind === 'live-ended') {
      handleLiveEnded(msg);
    } else if (msg.kind === 'group-call-invite') {
      handleGroupCallInvite(msg);
    } else if (msg.kind === 'group-call-join') {
      handleGroupCallJoin(msg);
    } else if (msg.kind === 'group-call-leave') {
      handleGroupCallLeave(msg);
    } else if (msg.kind === 'group-call-signal') {
      handleGroupCallSignal(msg);
    } else if (msg.kind === 'group-call-full') {
      handleGroupCallFull(msg);
    } else if (msg.kind === 'live-signal') {
      handleLiveSignal(msg);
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

/* ---------------- Soneri (WebAudio) ----------------
   1.7.0 : sonri pa kontak + sonri pa defo. Ton entegre yo se ti
   melodi osiyatè WebAudio ; yon fichye audio pèsonèl (≤1 Mo) sere
   kòm dataURL nan localStorage sou telefòn sa a sèlman.
   Kle : whatching_ringtone_<nimewo>, whatching_ringtone_default. */
const RINGTONE_TONES = [
  { id: 'klasik', name: 'Klasik', pauseMs: 2400,
    notes: [[440, 0, 1.6], [480, 0, 1.6]] },
  { id: 'melodi', name: 'Melodi dous', pauseMs: 1200,
    notes: [[659, 0, .24], [784, .26, .24], [880, .52, .34], [784, .9, .24], [659, 1.16, .4]] },
  { id: 'kloch', name: 'Klòch', pauseMs: 1400,
    notes: [[1046, 0, .3], [1318, .32, .3], [1568, .64, .5], [1318, 1.18, .3]] },
  { id: 'ritm', name: 'Ritm', pauseMs: 1100,
    notes: [[523, 0, .16], [523, .2, .16], [659, .4, .16], [523, .6, .16], [784, .82, .38]] },
  { id: 'soley', name: 'Solèy leve', pauseMs: 1300,
    notes: [[587, 0, .24], [740, .26, .24], [880, .52, .24], [1174, .78, .52]] },
  { id: 'dans', name: 'Dans', pauseMs: 1000,
    notes: [[392, 0, .2], [494, .22, .2], [587, .44, .2], [494, .66, .2], [659, .88, .2], [587, 1.1, .42]] },
];
let audioCtx = null, ringNodes = null, vibrateTimer = null;
let ringAudioEl = null, ringPreviewTimer = null;
function ringtoneToneById(id) {
  return RINGTONE_TONES.find((t) => t.id === id) || RINGTONE_TONES[0];
}
function validRingtoneChoice(choice) {
  if (!choice || typeof choice !== 'object') return null;
  if (choice.type === 'custom' && typeof choice.data === 'string' &&
      choice.data.startsWith('data:audio')) return choice;
  if (choice.type === 'builtin' && choice.id) return choice;
  return null;
}
function getRingtoneChoice(phone) {
  if (phone) {
    const perContact = validRingtoneChoice(store.get('ringtone_' + phone, null));
    if (perContact) return perContact;
  }
  return validRingtoneChoice(store.get('ringtone_default', null)) ||
    { type: 'builtin', id: 'klasik' };
}
function ringtoneChoiceLabel(choice) {
  const c = validRingtoneChoice(choice);
  if (!c) return 'Klasik (pa defo)';
  if (c.type === 'custom') return '🎵 ' + (c.name || 'Son pa m');
  return ringtoneToneById(c.id).name;
}
function ensureAudioCtx() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playToneMelody(tone, loop) {
  const ctx = ensureAudioCtx();
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  gain.connect(ctx.destination);
  const oscs = [];
  const cycle = () => {
    if (!ringNodes) return;
    const t0 = ctx.currentTime + 0.03;
    let end = 0;
    for (const [freq, at, dur] of tone.notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      g.gain.setValueAtTime(0.0001, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.9, t0 + at + 0.03);
      g.gain.setValueAtTime(0.9, t0 + at + Math.max(0.04, dur - 0.05));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      osc.connect(g); g.connect(gain);
      osc.start(t0 + at); osc.stop(t0 + at + dur + 0.05);
      oscs.push(osc);
      end = Math.max(end, at + dur);
    }
    if (loop) ringNodes.timer = setTimeout(cycle, end * 1000 + tone.pauseMs);
  };
  ringNodes = { gain, oscs, timer: null };
  cycle();
}
function playRingtoneChoice(choice, loop) {
  stopRingtoneSound();
  const c = validRingtoneChoice(choice) || { type: 'builtin', id: 'klasik' };
  try {
    if (c.type === 'custom') {
      ringAudioEl = new Audio(c.data);
      ringAudioEl.loop = !!loop;
      ringAudioEl.play().catch(() => {
        // Fichye a pa ka jwe : retounen sou ton klasik la
        ringAudioEl = null;
        playToneMelody(RINGTONE_TONES[0], loop);
      });
    } else {
      playToneMelody(ringtoneToneById(c.id), loop);
    }
  } catch {}
}
function stopRingtoneSound() {
  clearTimeout(ringPreviewTimer); ringPreviewTimer = null;
  if (ringAudioEl) {
    try { ringAudioEl.pause(); ringAudioEl.src = ''; } catch {}
    ringAudioEl = null;
  }
  if (ringNodes) {
    clearTimeout(ringNodes.timer);
    for (const osc of ringNodes.oscs || []) { try { osc.stop(); } catch {} }
    try { ringNodes.gain.disconnect(); } catch {}
    ringNodes = null;
  }
}
/* Teste yon ton yon sèl fwa (bouton ▶ nan chwa sonri a) */
function previewRingtone(choice) {
  stopRingtone();
  playRingtoneChoice(choice, false);
  ringPreviewTimer = setTimeout(stopRingtoneSound, 6000);
}
/* phone = kontak k ap rele a (sonri pa li) ; san phone = sonri pa defo a */
function startRingtone(phone) {
  stopRingtone();
  if (state.settings.vibrate && navigator.vibrate) {
    navigator.vibrate([600, 400, 600, 400]);
    vibrateTimer = setInterval(() => navigator.vibrate([600, 400, 600, 400]), 2000);
  }
  if (!state.settings.ringtone) return;
  playRingtoneChoice(getRingtoneChoice(phone || null), true);
}
function stopRingtone() {
  if (vibrateTimer) { clearInterval(vibrateTimer); vibrateTimer = null; }
  if (navigator.vibrate) navigator.vibrate(0);
  stopRingtoneSound();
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
  if (!phone) return FALLBACK_NAME;
  if (state.me && samePhone(phone, state.me.phone)) return personName(state.me);
  const pools = [state.contacts, state.conversations, state.groupMembers,
    state.statuses, state.myContacts,
    state.settings && state.settings.syncContacts ? state.phoneMatches : []];
  for (const pool of pools) {
    const found = (pool || []).find((x) => x && samePhone(x.phone, phone));
    if (found && found.name && found.name.trim()) return found.name.trim();
  }
  if (typeof currentProfile !== 'undefined' && currentProfile &&
      samePhone(currentProfile.phone, phone)) return personName(currentProfile);
  return FALLBACK_NAME;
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
  if (!peer || groupCallBusy()) return;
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
    if (state.call || groupCall || liveSession) { // deja nan yon apèl/live : refize otomatikman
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
    startRingtone(from);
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
$('btn-call-voice').addEventListener('click', () =>
  state.currentGroup ? startGroupCall(false) : startCall(false));
$('btn-call-video').addEventListener('click', () =>
  state.currentGroup ? startGroupCall(true) : startCall(true));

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
      escapeHtml(mine ? 'Estati mwen' : personName(g)) + '</span>' +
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
  $('viewer-name').textContent = mine ? 'Estati mwen' : personName(s);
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
  updateStatusViewerExtras(s, mine);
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
    ? state.phoneMatches.length + ' kontak telefòn ou sou NEVIATALK.'
    : '';
  $('set-ringtone').checked = state.settings.ringtone;
  $('set-vibrate').checked = state.settings.vibrate;
  $('set-server-url').value = store.get('serverUrl', '') || DEFAULT_SERVER_URL;
  renderProfile();
  updateWallpaperSettingsLabel();
  updateSettings170();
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
  checkUpdate(false);   // an silans : ranpli seksyon Aktalizasyon an sèlman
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
  if (ringNodes || vibrateTimer || ringAudioEl) {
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
  endGroupCall(false);
  endLiveSession(false);
  relockChats();
  if (state.ws) { state.ws.onclose = null; state.ws.close(); }
  state.token = null; state.me = null; state.contacts = []; state.currentPeer = null;
  state.statuses = []; state.conversations = [];
  state.groups = []; state.channels = []; state.currentGroup = null; state.currentChannel = null;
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
/* Aktalizasyon MANYÈL (1.6.1) : pa gen dyalòg ni banyè ki parèt pandan
   moun nan ap chat. Verifikasyon an fèt an silans, epi sèl siy la se
   yon ti pwen wouj sou meni ⋮ la ak sou « Anviwònman », plis yon ti
   nòt + gwo bouton an nan Anviwònman → Aktalizasyon. Se itilizatè a
   ki deside kilè l mete ajou ; ansyen vèsyon an kontinye mache. */
function renderUpdateUI() {
  const show = updateAvailable && !!latestVersion;
  $('btn-settings-update').classList.toggle('hidden', !show);
  $('settings-update-help').classList.toggle('hidden', !show);
  $('settings-update-note').classList.toggle('hidden', !show);
  $('overflow-update-dot').classList.toggle('hidden', !show);
  $('menu-settings-update-dot').classList.toggle('hidden', !show);
  if (show) {
    $('settings-update-note').textContent =
      '🆕 Nouvo vèsyon ' + latestVersion + ' disponib. Ou ka mete ajou lè w pare — app la ap kontinye mache nòmalman pandan w ap tann.';
    $('btn-settings-update').textContent =
      '⬇️ Mete ajou kounye a (vèsyon ' + latestVersion + ')';
  }
}
$('btn-settings-update').addEventListener('click', openUpdateDownload);
async function checkUpdate(manual) {
  // Limit rezo a : maksimòm 1 verifikasyon chak 5 minit (sof manyèl).
  // Verifikasyon an silans : li pa janm montre dyalòg ni banyè.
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
        ? '<br>🆕 Gen yon nouvo vèsyon ! Peze gwo bouton vèt « Mete ajou kounye a » la lè w pare.'
        : '<br>Ou gen dènye vèsyon an ✅');
    list.innerHTML = '';
    for (const line of data.changelog || []) {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    }
    if (manual && newer) toast('Nouvo vèsyon ' + data.version + ' disponib — peze bouton vèt la lè w pare.');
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
  $('me-label').textContent = personName(state.me);
  showScreen('contacts');
  connectWs();
  try { await loadContacts(); }
  catch (e) { if (e.status !== 401) toast(e.message); }
  loadConversations().catch(() => {});
  loadChannels().catch(() => {});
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
      const text = 'Ou pa t itilize NEVIATALK depi 30 jou. Enskri ankò pou kontinye.';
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

/* ============================================================
   1.6.0 : GWOUP, CHÈN, TRANSFERE, EMOJI, FOND EKRAN, TELECHAJE
   ============================================================ */

/* Avatar gwoup/chèn : foto si genyen, sinon emoji a (👥 / 📢) */
function entityAvatarInner(entity, fallbackEmoji) {
  if (entity && entity.avatar) {
    return '<img alt="" src="' + entity.avatar + '">';
  }
  return escapeHtml(fallbackEmoji);
}

/* ---------------- Telechaje medya ---------------- */
function extFromDataUrl(dataUrl, fallback) {
  const m = /^data:([^;,]+)/.exec(dataUrl || '');
  if (!m) return fallback;
  const map = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
    'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm',
    'video/quicktime': 'mov', 'audio/webm': 'webm', 'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/wav': 'wav',
    'application/pdf': 'pdf',
  };
  return map[m[1]] || fallback;
}
function downloadData(dataUrl, filename) {
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Telechajman an kòmanse ⬇️ ' + filename);
  } catch {
    window.open(dataUrl, '_blank');
  }
}
/* Dokiman : body a se JSON { name, data } (fòma ki deja egziste a) */
function parseDocument(body) {
  let name = 'Dokiman', data = body;
  try {
    const parsed = JSON.parse(body);
    if (parsed && parsed.data) { name = parsed.name || name; data = parsed.data; }
  } catch {}
  return { name, data };
}
function downloadMessage(m) {
  if (!m) return;
  if (m.type === 'image' || m.type === 'photo') {
    downloadData(m.body, 'neviatalk-foto.' + extFromDataUrl(m.body, 'jpg'));
  } else if (m.type === 'voice' || m.type === 'audio') {
    downloadData(m.body, 'neviatalk-vwa.' + extFromDataUrl(m.body, 'webm'));
  } else if (m.type === 'video') {
    downloadData(m.body, 'neviatalk-videyo.' + extFromDataUrl(m.body, 'mp4'));
  } else if (m.type === 'document') {
    const doc = parseDocument(m.body);
    downloadData(doc.data, doc.name);
  }
}
function downloadStatusMedia(s) {
  if (!s) return;
  if (s.type === 'photo') {
    downloadData(s.content, 'neviatalk-estati-foto.' + extFromDataUrl(s.content, 'jpg'));
  } else if (s.type === 'audio') {
    downloadData(s.content, 'neviatalk-estati-audio.' + extFromDataUrl(s.content, 'webm'));
  } else if (s.type === 'video') {
    downloadData(s.content, 'neviatalk-estati-videyo.' + extFromDataUrl(s.content, 'mp4'));
  }
}
function downloadChannelPost(post) {
  if (!post) return;
  if (post.type === 'photo') {
    downloadData(post.content, 'neviatalk-chen-foto.' + extFromDataUrl(post.content, 'jpg'));
  } else if (post.type === 'video') {
    downloadData(post.content, 'neviatalk-chen-videyo.' + extFromDataUrl(post.content, 'mp4'));
  } else if (post.type === 'audio') {
    downloadData(post.content, 'neviatalk-chen-audio.' + extFromDataUrl(post.content, 'webm'));
  }
}

/* ---------------- Long-press (peze long) sou mesaj ----------------
   Pa dwe anpeche scroll la ni tape sou medya yo : nou anile si
   dwèt la bouje, epi apre long-press la nou bloke klik ki swiv la. */
function attachLongPress(el, handler) {
  let timer = null, startX = 0, startY = 0, fired = false;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  el.addEventListener('pointerdown', (e) => {
    fired = false;
    startX = e.clientX; startY = e.clientY;
    cancel();
    timer = setTimeout(() => {
      timer = null;
      fired = true;
      if (navigator.vibrate) navigator.vibrate(30);
      handler();
    }, 550);
  });
  el.addEventListener('pointermove', (e) => {
    if (Math.abs(e.clientX - startX) > 12 || Math.abs(e.clientY - startY) > 12) cancel();
  });
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('click', (e) => {
    if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; }
  }, true);
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    handler();
  });
}

/* ---------------- Meni mesaj : Kopye / Seleksyone / Transfere /
   Telechaje / Efase ---------------- */
let menuMessage = null; // { message, groupId|null }
function openMessageMenu(message) {
  menuMessage = {
    message,
    groupId: state.currentGroup ? state.currentGroup.id : null,
  };
  const isText = message.type === 'text';
  const mine = state.me && message.from === state.me.phone;
  const onServer = message.id && !String(message.id).startsWith('tmp-');
  $('msg-menu-copy').classList.toggle('hidden', !isText);
  $('msg-menu-select').classList.toggle('hidden', !isText);
  $('msg-menu-download').classList.toggle('hidden', isText);
  $('msg-menu-delete').classList.toggle('hidden', !(mine && onServer));
  $('msg-menu-overlay').classList.remove('hidden');
}
function closeMessageMenu() { $('msg-menu-overlay').classList.add('hidden'); }
$('btn-close-msg-menu').addEventListener('click', closeMessageMenu);
$('msg-menu-overlay').addEventListener('click', (e) => {
  if (e.target === $('msg-menu-overlay')) closeMessageMenu();
});
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Kopye');
    return;
  } catch {}
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('Kopye'); }
  catch { toast('Pa ka kopye tèks la.'); }
  ta.remove();
}
$('msg-menu-copy').addEventListener('click', () => {
  if (menuMessage) copyText(menuMessage.message.body || '');
  closeMessageMenu();
});
$('msg-menu-select').addEventListener('click', () => {
  if (!menuMessage) return;
  $('select-text-content').textContent = menuMessage.message.body || '';
  closeMessageMenu();
  $('select-text-overlay').classList.remove('hidden');
});
$('btn-close-select-text').addEventListener('click', () =>
  $('select-text-overlay').classList.add('hidden'));
$('select-text-overlay').addEventListener('click', (e) => {
  if (e.target === $('select-text-overlay')) $('select-text-overlay').classList.add('hidden');
});
$('btn-select-text-copy').addEventListener('click', () =>
  copyText($('select-text-content').textContent));
$('msg-menu-download').addEventListener('click', () => {
  if (menuMessage) downloadMessage(menuMessage.message);
  closeMessageMenu();
});
$('msg-menu-forward').addEventListener('click', () => {
  const m = menuMessage && menuMessage.message;
  closeMessageMenu();
  if (m) openForward(m);
});
$('msg-menu-delete').addEventListener('click', async () => {
  if (!menuMessage) return;
  const { message, groupId } = menuMessage;
  closeMessageMenu();
  if (!confirm('Ou sèten ou vle efase mesaj sa a ?')) return;
  try {
    if (groupId) {
      await api('/groups/' + encodeURIComponent(groupId) +
        '/messages/' + encodeURIComponent(message.id), { method: 'DELETE' });
    } else {
      await api('/messages/' + encodeURIComponent(message.id), { method: 'DELETE' });
    }
    state.messages = state.messages.filter((x) => String(x.id) !== String(message.id));
    renderMessages();
    loadConversations().catch(() => {});
    loadGroups().catch(() => {});
    toast('Mesaj la efase.');
  } catch (e) { toast(e.message); }
});

/* ---------------- Transfere (maksimòm 10) ---------------- */
let forwardMessage = null;
const forwardSelected = new Set(); // 'c:<phone>' oswa 'g:<id>'
function openForward(message) {
  forwardMessage = message;
  forwardSelected.clear();
  $('forward-search').value = '';
  renderForwardList();
  $('forward-overlay').classList.remove('hidden');
  loadGroups().then(renderForwardList).catch(() => {});
}
function closeForward() { $('forward-overlay').classList.add('hidden'); }
$('btn-close-forward').addEventListener('click', closeForward);
$('forward-overlay').addEventListener('click', (e) => {
  if (e.target === $('forward-overlay')) closeForward();
});
$('forward-search').addEventListener('input', renderForwardList);
function renderForwardList() {
  const q = $('forward-search').value;
  const list = $('forward-list');
  list.innerHTML = '';
  let shown = 0;
  const addRow = (key, avatarHtml, name, sub) => {
    shown++;
    const row = document.createElement('button');
    row.className = 'pick-row' + (forwardSelected.has(key) ? ' selected' : '');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarHtml + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(name) +
      '</span><div class="contact-status">' + escapeHtml(sub) + '</div></span>' +
      '<span class="pick-check">' + (forwardSelected.has(key) ? '✓' : '') + '</span>';
    row.addEventListener('click', () => {
      if (forwardSelected.has(key)) {
        forwardSelected.delete(key);
      } else if (forwardSelected.size >= 10) {
        toast('Ou ka transfere bay 10 moun maksimòm');
        return;
      } else {
        forwardSelected.add(key);
      }
      renderForwardList();
    });
    list.appendChild(row);
  };
  for (const g of state.groups || []) {
    if (q && !(g.name || '').toLowerCase().includes(q.trim().toLowerCase())) continue;
    addRow('g:' + g.id, entityAvatarInner(g, '👥'), g.name, '👥 Gwoup · ' + (g.memberCount || 0) + ' manm');
  }
  for (const c of state.contacts) {
    if (!matchesQuery(c, q)) continue;
    addRow('c:' + c.phone, avatarInner(c), personName(c), c.online ? 'An liy' : fmtLastSeen(c.lastSeen));
  }
  $('forward-empty').classList.toggle('hidden', shown > 0);
  $('forward-count').textContent = forwardSelected.size + ' chwazi / 10';
  $('btn-forward-send').textContent = forwardSelected.size
    ? 'Transfere bay ' + forwardSelected.size : 'Transfere';
}
$('btn-forward-send').addEventListener('click', async () => {
  if (!forwardMessage) return;
  if (!forwardSelected.size) return toast('Chwazi omwen yon moun oswa yon gwoup.');
  const btn = $('btn-forward-send');
  btn.disabled = true; btn.textContent = 'Ap transfere…';
  let ok = 0, failed = 0;
  for (const key of forwardSelected) {
    try {
      if (key.startsWith('g:')) {
        await api('/groups/' + encodeURIComponent(key.slice(2)) + '/messages', {
          method: 'POST',
          body: { type: forwardMessage.type, body: forwardMessage.body },
        });
      } else {
        await api('/messages', {
          method: 'POST',
          body: { to: key.slice(2), type: forwardMessage.type, body: forwardMessage.body },
        });
      }
      ok++;
    } catch { failed++; }
  }
  btn.disabled = false;
  closeForward();
  loadConversations().catch(() => {});
  loadGroups().catch(() => {});
  if (ok && !failed) toast('Mesaj la transfere bay ' + ok + ' moun/gwoup ✅');
  else if (ok) toast('Mesaj la transfere bay ' + ok + ', men ' + failed + ' pa pase.');
  else toast('Transfè a pa mache. Eseye ankò.');
});

/* ---------------- Emoji (panèl, san bibliyotèk ekstèn) ---------------- */
const EMOJI_CATEGORIES = [
  { label: '😀 Figi', emojis: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👹 👺 🤡 💩 👻 💀 ☠️ 👽 👾 🤖 🎃 😺 😸 😹 😻 😼 😽 🙀 😿 😾' },
  { label: '👋 Moun', emojis: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🦷 🦴 👀 👁️ 👅 👄 💋 🩸 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵️ 💂 🥷 👷 🤴 👸 👳 👲 🧕 🤵 👰 🤰 🤱 👼 🎅 🤶 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟 💆 💇 🚶 🧍 🧎 🏃 💃 🕺 🧖 🧗 🤺 🏇 ⛷️ 🏂 🏌️ 🏄 🚣 🏊 ⛹️ 🏋️ 🚴 🚵 🤸 🤼 🤽 🤾 🤹 🧘 🛀 🛌 👭 👫 👬 💏 💑 👪' },
  { label: '🐶 Bèt/Nati', emojis: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🪰 🪲 🪳 🦟 🦗 🕷️ 🕸️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐕‍🦺 🐈 🐈‍⬛ 🪶 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🍄 🐚 🪨 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌪️ 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 ☔ ☂️ 🌊 🌫️' },
  { label: '🍔 Manje', emojis: '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🦴 🌭 🍔 🍟 🍕 🫓 🥪 🥙 🧆 🌮 🌯 🫔 🥗 🥘 🫕 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 🫖 ☕ 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊 🥄 🍴 🍽️ 🥣 🥡 🥢 🧂' },
  { label: '⚽ Aktivite', emojis: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🪂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩' },
  { label: '🚗 Vwayaj', emojis: '🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🦽 🦼 🛴 🚲 🛵 🏍️ 🛺 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🪝 ⛽ 🚧 🚦 🚥 🗺️ 🗿 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🛕 🕋 🌁 🌃 🏙️ 🌄 🌅 🌆 🌇 🌉 ♨️ 🎑 🏞️ 🌅 🌠 🎇 🎆 🌇 🌆 🏙️ 🌃 🌌 🌉 🌁' },
  { label: '💡 Objè', emojis: '⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🖲️ 🕹️ 🗜️ 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯️ 🪔 🧯 🛢️ 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🪤 🧱 ⛓️ 🧲 🔫 💣 🧨 🪓 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳️ 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡️ 🧹 🪠 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪥 🪒 🧽 🪣 🧴 🛎️ 🔑 🗝️ 🚪 🪑 🛋️ 🛏️ 🛌 🧸 🪆 🖼️ 🪞 🪟 🛍️ 🛒 🎁 🎈 🎏 🎀 🪄 🪅 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷️ 🪧 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 🗒️ 🗓️ 📆 📅 🗑️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 🗂️ 🗞️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇️ 📐 📏 🧮 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓' },
  { label: '❤️ Senbòl', emojis: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☸️ ✡️ 🔯 🕎 ☯️ ☦️ 🛐 ⛎ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ 🉑 ☢️ ☣️ 📴 📳 🈶 🈚 🈸 🈺 🈷️ ✴️ 🆚 💮 🉐 ㊙️ ㊗️ 🈴 🈵 🈹 🈲 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 🈯 💹 ❇️ ✳️ ❎ 🌐 💠 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🈳 🈂️ 🛂 🛃 🛄 🛅 🚹 🚺 🚼 ⚧️ 🚻 🚮 🎦 📶 🈁 🔣 ℹ️ 🔤 🔡 🔢 🔠 🆗 🆙 🆒 🆕 🆓 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔠 🔡 🔢 🔣 🎵 🎶 ➕ ➖ ➗ ✖️ ♾️ 💲 💱 ™️ ©️ ®️ 〰️ ➰ ➿ 🔚 🔙 🔛 🔝 🔜 ✔️ ☑️ 🔘 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🔺 🔻 🔸 🔹 🔶 🔷 🔳 🔲 ▪️ ▫️ ◾ ◽ ◼️ ◻️ 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ 🟫 🔈 🔇 🔉 🔊 🔔 🔕 📣 📢 💬 💭 🗯️ ♠️ ♣️ ♥️ ♦️ 🃏 🎴 🀄 🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛' },
];
let emojiTarget = null;
let emojiCategoryIndex = 0;
function renderEmojiPanel() {
  const cats = $('emoji-cats');
  cats.innerHTML = '';
  EMOJI_CATEGORIES.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className = 'emoji-cat-btn' + (i === emojiCategoryIndex ? ' active' : '');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      emojiCategoryIndex = i;
      renderEmojiPanel();
    });
    cats.appendChild(btn);
  });
  const grid = $('emoji-grid');
  grid.innerHTML = '';
  for (const emoji of EMOJI_CATEGORIES[emojiCategoryIndex].emojis.split(' ')) {
    if (!emoji) continue;
    const btn = document.createElement('button');
    btn.className = 'emoji-btn';
    btn.textContent = emoji;
    btn.setAttribute('aria-label', 'Emoji ' + emoji);
    btn.addEventListener('click', () => insertEmoji(emoji));
    grid.appendChild(btn);
  }
}
function insertEmoji(emoji) {
  const el = emojiTarget;
  if (!el) return;
  const start = el.selectionStart == null ? el.value.length : el.selectionStart;
  const end = el.selectionEnd == null ? el.value.length : el.selectionEnd;
  el.value = el.value.slice(0, start) + emoji + el.value.slice(end);
  const pos = start + emoji.length;
  el.focus();
  try { el.setSelectionRange(pos, pos); } catch {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function toggleEmojiPanel(target) {
  const panel = $('emoji-panel');
  if (!panel.classList.contains('hidden') && emojiTarget === target) {
    closeEmojiPanel();
    return;
  }
  emojiTarget = target;
  renderEmojiPanel();
  panel.classList.remove('hidden');
}
function closeEmojiPanel() {
  const panel = $('emoji-panel');
  if (panel) panel.classList.add('hidden');
}
$('btn-emoji').addEventListener('click', () => toggleEmojiPanel(composer));
$('btn-channel-emoji').addEventListener('click', () =>
  toggleEmojiPanel($('channel-composer-text')));
$('btn-status-emoji').addEventListener('click', () =>
  toggleEmojiPanel($('status-text-input')));
$('btn-close-emoji').addEventListener('click', closeEmojiPanel);

/* ---------------- Fond ekran (wallpaper) ----------------
   Global : whatching_wallpaper. Pa konvèsasyon :
   whatching_wallpaper_<nimewo oswa groupId>. */
const WALLPAPER_PRESETS = [
  { id: 'defou', name: 'Pa defo', css: '' },
  { id: 'nwit', name: 'Nwit', css: 'linear-gradient(160deg,#0b141a,#102a33)' },
  { id: 'ble', name: 'Ble fonse', css: 'linear-gradient(160deg,#0a1f44,#123a6d)' },
  { id: 'vet', name: 'Vèt fonse', css: 'linear-gradient(160deg,#06281a,#0b4d33)' },
  { id: 'vyolet', name: 'Vyolèt', css: 'linear-gradient(160deg,#1d1033,#3b1d5e)' },
  { id: 'wouj', name: 'Wouj fonse', css: 'linear-gradient(160deg,#2b0f14,#571c26)' },
  { id: 'solèy', name: 'Solèy kouche', css: 'linear-gradient(160deg,#2b1608,#7a3b12 55%,#123a4d)' },
  { id: 'pwason', name: 'Pwason', css: 'repeating-linear-gradient(45deg,#0d2229 0 18px,#0b1a20 18px 36px)' },
  { id: 'pwen', name: 'Ti pwen', css: 'radial-gradient(circle at 8px 8px,#1f3a44 2px,transparent 2.5px) 0 0/26px 26px,#0b141a' },
];
let wallpaperScopeKey = null; // null = global, sinon kle konvèsasyon an
function currentChatWallpaperKey() {
  if (state.currentGroup) return 'wallpaper_' + state.currentGroup.id;
  if (state.currentPeer) return 'wallpaper_' + state.currentPeer.phone;
  return null;
}
function getWallpaperForChat() {
  const key = currentChatWallpaperKey();
  if (key) {
    const perChat = store.get(key, null);
    if (perChat) return perChat;
  }
  return store.get('wallpaper', null);
}
function applyWallpaper() {
  const box = $('chat-messages');
  if (!box) return;
  const wp = getWallpaperForChat();
  if (!wp || !wp.css && !wp.data) {
    box.style.background = '';
    box.style.backgroundImage = '';
    return;
  }
  if (wp.type === 'photo' && wp.data) {
    box.style.background = '';
    box.style.backgroundImage = 'url("' + wp.data + '")';
    box.style.backgroundSize = 'cover';
    box.style.backgroundPosition = 'center';
  } else {
    box.style.backgroundImage = '';
    box.style.background = wp.css || '';
  }
}
function wallpaperLabel(wp) {
  if (!wp) return 'pa defo';
  if (wp.type === 'photo') return 'foto pa w';
  const preset = WALLPAPER_PRESETS.find((x) => x.id === wp.id);
  return preset ? preset.name : 'pèsonalize';
}
function updateWallpaperSettingsLabel() {
  const el = $('wallpaper-current');
  if (el) el.textContent = 'Fond ekran (tout konvèsasyon) : ' +
    wallpaperLabel(store.get('wallpaper', null));
}
function openWallpaperPicker(scopeKey) {
  wallpaperScopeKey = scopeKey; // null = global
  $('wallpaper-scope').textContent = scopeKey
    ? 'Fond sa a pou konvèsasyon sa a sèlman.'
    : 'Fond sa a pou tout konvèsasyon yo.';
  renderWallpaperGrid();
  $('wallpaper-overlay').classList.remove('hidden');
}
function renderWallpaperGrid() {
  const grid = $('wallpaper-grid');
  grid.innerHTML = '';
  const current = wallpaperScopeKey
    ? store.get(wallpaperScopeKey, null)
    : store.get('wallpaper', null);
  for (const preset of WALLPAPER_PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'wallpaper-swatch' +
      (((current && current.id === preset.id) || (!current && preset.id === 'defou'))
        ? ' selected' : '');
    btn.style.background = preset.css || 'var(--bg)';
    btn.textContent = preset.name;
    btn.addEventListener('click', () => {
      saveWallpaper(preset.id === 'defou'
        ? null
        : { type: 'preset', id: preset.id, css: preset.css });
    });
    grid.appendChild(btn);
  }
}
function saveWallpaper(value) {
  const key = wallpaperScopeKey || 'wallpaper';
  if (value) {
    try {
      localStorage.setItem('whatching_' + key, JSON.stringify(value));
    } catch {
      toast('Foto a twò gwo pou sere kòm fond ekran. Chwazi yon pi piti.');
      return;
    }
  } else {
    store.del(key);
  }
  applyWallpaper();
  updateWallpaperSettingsLabel();
  renderWallpaperGrid();
  toast(value ? 'Fond ekran an chanje 🖼️' : 'Fond la retire.');
}
$('btn-close-wallpaper').addEventListener('click', () =>
  $('wallpaper-overlay').classList.add('hidden'));
$('wallpaper-overlay').addEventListener('click', (e) => {
  if (e.target === $('wallpaper-overlay')) $('wallpaper-overlay').classList.add('hidden');
});
$('btn-wallpaper-remove').addEventListener('click', () => saveWallpaper(null));
$('btn-wallpaper-photo').addEventListener('click', () =>
  $('wallpaper-photo-input').click());
$('wallpaper-photo-input').addEventListener('change', () => {
  const file = $('wallpaper-photo-input').files[0];
  $('wallpaper-photo-input').value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Chwazi yon foto (imaj).');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, 1080 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    saveWallpaper({ type: 'photo', data: canvas.toDataURL('image/jpeg', 0.8) });
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
});
$('btn-wallpaper-settings').addEventListener('click', () => openWallpaperPicker(null));
$('btn-wallpaper-remove-settings').addEventListener('click', () => {
  wallpaperScopeKey = null;
  saveWallpaper(null);
});

/* Meni ⋮ anndan konvèsasyon an (fond ekran / enfòmasyon gwoup) */
$('btn-chat-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  $('chat-menu-group-info').classList.toggle('hidden', !state.currentGroup);
  updateChatMenu170();
  $('chat-menu').classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!$('chat-menu').contains(e.target)) $('chat-menu').classList.add('hidden');
});
$('chat-menu-wallpaper').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  openWallpaperPicker(currentChatWallpaperKey());
});
$('chat-menu-group-info').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  openGroupInfo();
});
$('chat-peer').addEventListener('click', () => {
  if (state.currentGroup) openGroupInfo();
  else if (state.currentPeer) openUserProfile(state.currentPeer.phone, 'chat');
});

/* Redwi yon foto an kare 256x256 (foto gwoup / chèn) */
function downscaleSquarePhoto(file, onDone) {
  if (!file.type.startsWith('image/')) {
    toast('Chwazi yon foto (imaj).');
    return;
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const size = Math.min(img.naturalWidth, img.naturalHeight);
    const side = Math.min(256, size);
    const canvas = document.createElement('canvas');
    canvas.width = side; canvas.height = side;
    canvas.getContext('2d').drawImage(img,
      (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2,
      size, size, 0, 0, side, side);
    onDone(canvas.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast('Foto sa a pa ka li. Chwazi yon lòt foto.');
  };
  img.src = url;
}

/* ---------------- Gwoup ---------------- */
async function loadGroups() {
  if (!state.token) return;
  try {
    const data = await api('/groups');
    state.groups = data.groups || [];
  } catch (e) {
    if (e.status === 401) throw e;
    state.groups = state.groups || []; // ansyen sèvè san gwoup : pa kraze
  }
  renderChats();
}
async function openGroupChat(group) {
  state.currentPeer = null;
  state.currentGroup = group;
  state.groupMembers = [];
  state.messages = [];
  $('btn-call-voice').classList.remove('hidden');
  $('btn-call-video').classList.remove('hidden');
  $('btn-call-voice').title = 'Apèl gwoup vwa (maksimòm 4 moun)';
  $('btn-call-video').title = 'Apèl gwoup videyo (maksimòm 4 moun)';
  $('chat-presence-dot').classList.add('hidden');
  closeEmojiPanel();
  applyWallpaper();
  renderChatHeader();
  renderMessages();
  showScreen('chat');
  try {
    const [detail, msgs] = await Promise.all([
      api('/groups/' + encodeURIComponent(group.id)).catch(() => null),
      api('/groups/' + encodeURIComponent(group.id) + '/messages'),
    ]);
    if (detail && detail.group) {
      state.currentGroup = { ...group, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderChatHeader();
    }
    state.messages = msgs.messages || [];
    renderMessages(true);
    markGroupRead(group.id).then(() => loadGroups().catch(() => {}));
  } catch (e) { toast(e.message); }
}
async function refreshOpenGroup() {
  if (!state.currentGroup) return;
  try {
    const detail = await api('/groups/' + encodeURIComponent(state.currentGroup.id));
    if (detail.group) {
      state.currentGroup = { ...state.currentGroup, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderChatHeader();
      if (!$('screen-group-info').classList.contains('hidden')) renderGroupInfo();
    }
  } catch (e) {
    if (e.status === 403 || e.status === 404) {
      toast('Ou pa nan gwoup sa a ankò.');
      state.currentGroup = null;
      switchTab('diskisyon');
    }
  }
}
async function markGroupRead(groupId) {
  try {
    await api('/groups/' + encodeURIComponent(groupId) + '/read', { method: 'POST' });
  } catch {}
}
async function sendGroupMessage(type, body) {
  const group = state.currentGroup;
  if (!group) return;
  const temp = {
    id: 'tmp-' + Date.now(), groupId: group.id, from: state.me.phone,
    fromName: state.me.name, type, body, createdAt: Date.now(), readCount: 0,
  };
  state.messages.push(temp);
  renderMessages(true);
  try {
    const data = await api('/groups/' + encodeURIComponent(group.id) + '/messages', {
      method: 'POST', body: { type, body },
    });
    const idx = state.messages.indexOf(temp);
    if (idx >= 0 && data.message) state.messages[idx] = data.message;
    renderMessages();
    loadGroups().catch(() => {});
  } catch (e) {
    toast(e.message);
    state.messages = state.messages.filter((m) => m !== temp);
    renderMessages();
  }
}

/* Kreye gwoup */
const createGroupSelected = new Set();
function openCreateGroup() {
  createGroupSelected.clear();
  $('create-group-name').value = '';
  $('create-group-search').value = '';
  renderCreateGroupList();
  $('create-group-overlay').classList.remove('hidden');
  loadContacts().then(renderCreateGroupList).catch(() => {});
}
function closeCreateGroup() { $('create-group-overlay').classList.add('hidden'); }
$('btn-close-create-group').addEventListener('click', closeCreateGroup);
$('create-group-overlay').addEventListener('click', (e) => {
  if (e.target === $('create-group-overlay')) closeCreateGroup();
});
$('create-group-search').addEventListener('input', renderCreateGroupList);
function renderCreateGroupList() {
  const q = $('create-group-search').value;
  const list = $('create-group-list');
  list.innerHTML = '';
  let shown = 0;
  for (const c of state.contacts) {
    if (!matchesQuery(c, q)) continue;
    shown++;
    const selected = createGroupSelected.has(c.phone);
    const row = document.createElement('button');
    row.className = 'pick-row' + (selected ? ' selected' : '');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(c) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(c)) +
      '</span><div class="contact-status' + (c.online ? ' online' : '') + '">' +
      (c.online ? 'An liy' : escapeHtml(fmtLastSeen(c.lastSeen))) + '</div></span>' +
      '<span class="pick-check">' + (selected ? '✓' : '') + '</span>';
    row.addEventListener('click', () => {
      if (createGroupSelected.has(c.phone)) createGroupSelected.delete(c.phone);
      else createGroupSelected.add(c.phone);
      renderCreateGroupList();
    });
    list.appendChild(row);
  }
  $('create-group-empty').classList.toggle('hidden', shown > 0);
  $('create-group-count').textContent = createGroupSelected.size + ' manm chwazi';
}
$('btn-create-group').addEventListener('click', async () => {
  const name = $('create-group-name').value.trim();
  if (!name) return toast('Ekri non gwoup la anvan.');
  if (!createGroupSelected.size) return toast('Chwazi omwen yon manm pou gwoup la.');
  const btn = $('btn-create-group');
  btn.disabled = true; btn.textContent = 'Ap kreye gwoup la…';
  try {
    const data = await api('/groups', {
      method: 'POST',
      body: { name, members: [...createGroupSelected] },
    });
    closeCreateGroup();
    toast('Gwoup « ' + name + ' » kreye ✅');
    await loadGroups().catch(() => {});
    if (data.group) openGroupChat(data.group);
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = 'Kreye gwoup la';
});

/* Enfòmasyon gwoup */
function myGroupRole() {
  if (!state.currentGroup || !state.me) return null;
  const me = state.groupMembers.find((m) => m.phone === state.me.phone);
  if (me && me.role) return me.role;
  return state.currentGroup.createdBy === state.me.phone ? 'admin' : 'member';
}
async function openGroupInfo() {
  if (!state.currentGroup) return;
  renderGroupInfo();
  showScreen('group-info');
  try {
    const detail = await api('/groups/' + encodeURIComponent(state.currentGroup.id));
    if (detail.group) {
      state.currentGroup = { ...state.currentGroup, ...detail.group };
      state.groupMembers = detail.group.members || [];
      renderGroupInfo();
      renderChatHeader();
    }
  } catch (e) { toast(e.message); }
}
function renderGroupInfo() {
  const g = state.currentGroup;
  if (!g) return;
  $('group-info-avatar').innerHTML = entityAvatarInner(g, '👥');
  $('group-info-name').textContent = g.name;
  $('group-info-count').textContent =
    (g.memberCount || state.groupMembers.length || 0) + ' manm';
  const isAdmin = myGroupRole() === 'admin';
  $('btn-group-change-photo').classList.toggle('hidden', !isAdmin);
  $('btn-group-remove-photo').classList.toggle('hidden', !(isAdmin && g.avatar));
  const list = $('group-members-list');
  list.innerHTML = '';
  for (const m of state.groupMembers) {
    const mine = state.me && m.phone === state.me.phone;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(m) +
      '</span><span class="presence-dot' + (m.online ? ' online' : '') + '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(mine ? personName(m) + ' (ou)' : personName(m)) + '</span>' +
      '<div class="contact-status' + (m.online ? ' online' : '') + '">' +
      (m.online ? 'An liy' : escapeHtml(fmtLastSeen(m.lastSeen))) +
      '</div></span>' +
      (m.role === 'admin' ? '<span class="admin-badge">Admin</span>' : '');
    const memberAvatar = row.querySelector('.avatar-wrap');
    if (memberAvatar && !mine) {
      memberAvatar.addEventListener('click', () => openUserProfile(m.phone, 'group-info'));
    }
    if (isAdmin && !mine) {
      const btn = document.createElement('button');
      btn.className = 'contact-remove';
      btn.textContent = '✕';
      btn.title = 'Retire ' + personName(m) + ' nan gwoup la';
      btn.setAttribute('aria-label', 'Retire ' + personName(m));
      btn.addEventListener('click', async () => {
        if (!confirm('Retire ' + personName(m) + ' nan gwoup la ?')) return;
        try {
          await api('/groups/' + encodeURIComponent(g.id) + '/members/' +
            encodeURIComponent(m.phone), { method: 'DELETE' });
          toast(personName(m) + ' retire nan gwoup la.');
          openGroupInfo();
          loadGroups().catch(() => {});
        } catch (e) { toast(e.message); }
      });
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
}
$('btn-back-group-info').addEventListener('click', () => {
  if (state.currentGroup) showScreen('chat');
  else switchTab('diskisyon');
});
$('btn-group-leave').addEventListener('click', async () => {
  const g = state.currentGroup;
  if (!g || !state.me) return;
  if (!confirm('Ou sèten ou vle kite gwoup « ' + g.name + ' » la ?')) return;
  try {
    await api('/groups/' + encodeURIComponent(g.id) + '/members/' +
      encodeURIComponent(state.me.phone), { method: 'DELETE' });
    state.currentGroup = null;
    state.groupMembers = [];
    toast('Ou kite gwoup la.');
    await loadGroups().catch(() => {});
    switchTab('diskisyon');
  } catch (e) { toast(e.message); }
});
$('btn-group-change-photo').addEventListener('click', () =>
  $('group-avatar-input').click());
$('group-avatar-input').addEventListener('change', () => {
  const file = $('group-avatar-input').files[0];
  $('group-avatar-input').value = '';
  if (!file || !state.currentGroup) return;
  downscaleSquarePhoto(file, async (dataUrl) => {
    try {
      await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/avatar', {
        method: 'POST', body: { avatar: dataUrl },
      });
      state.currentGroup.avatar = dataUrl;
      renderGroupInfo();
      renderChatHeader();
      loadGroups().catch(() => {});
      toast('Foto gwoup la chanje ✅');
    } catch (e) { toast(e.message); }
  });
});
$('btn-group-remove-photo').addEventListener('click', async () => {
  if (!state.currentGroup) return;
  try {
    await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/avatar', {
      method: 'POST', body: { avatar: null },
    });
    state.currentGroup.avatar = null;
    renderGroupInfo();
    renderChatHeader();
    loadGroups().catch(() => {});
    toast('Foto gwoup la retire.');
  } catch (e) { toast(e.message); }
});

/* Ajoute manm nan gwoup la */
function openAddMember() {
  $('add-member-search').value = '';
  renderAddMemberList();
  $('add-member-overlay').classList.remove('hidden');
  loadContacts().then(renderAddMemberList).catch(() => {});
}
function closeAddMember() { $('add-member-overlay').classList.add('hidden'); }
$('btn-group-add-member').addEventListener('click', openAddMember);
$('btn-close-add-member').addEventListener('click', closeAddMember);
$('add-member-overlay').addEventListener('click', (e) => {
  if (e.target === $('add-member-overlay')) closeAddMember();
});
$('add-member-search').addEventListener('input', renderAddMemberList);
function renderAddMemberList() {
  const q = $('add-member-search').value;
  const inGroup = new Set(state.groupMembers.map((m) => m.phone));
  const list = $('add-member-list');
  list.innerHTML = '';
  let shown = 0;
  for (const c of state.contacts) {
    if (inGroup.has(c.phone) || !matchesQuery(c, q)) continue;
    shown++;
    list.appendChild(contactRow(c, {
      onPick: async (contact) => {
        try {
          await api('/groups/' + encodeURIComponent(state.currentGroup.id) + '/members', {
            method: 'POST', body: { phone: contact.phone },
          });
          toast(personName(contact) + ' ajoute nan gwoup la ✅');
          closeAddMember();
          openGroupInfo();
          loadGroups().catch(() => {});
        } catch (e) { toast(e.message); }
      },
    }));
  }
  $('add-member-empty').classList.toggle('hidden', shown > 0);
}

/* ---------------- Chèn ---------------- */
async function loadChannels() {
  if (!state.token) return;
  try {
    const data = await api('/channels');
    state.channels = data.channels || [];
  } catch (e) {
    if (e.status === 401) throw e;
    state.channels = state.channels || [];
  }
  renderChannels();
}
function channelIsMine(channel) {
  return !!(channel && (channel.mine ||
    (state.me && channel.createdBy === state.me.phone)));
}
function channelRow(channel) {
  const row = document.createElement('div');
  row.className = 'contact-row';
  row.setAttribute('role', 'button');
  const last = channel.lastPost;
  const preview = last
    ? (last.type === 'text'
      ? escapeHtml(last.preview || '')
      : escapeHtml({ photo: '📷 Foto', video: '🎬 Videyo', audio: '🎤 Audio' }[last.type] || last.type))
    : escapeHtml(channel.description || 'Chèn NEVIATALK');
  row.innerHTML =
    '<span class="avatar-wrap"><span class="avatar">' +
    entityAvatarInner(channel, '📢') + '</span></span>' +
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(channel.name) + '</span>' +
    '<div class="contact-status">' + (channel.followerCount || 0) +
    ' moun ap swiv · ' + preview + '</div></span>';
  const btn = document.createElement('button');
  const following = !!channel.following;
  btn.className = 'follow-btn-small' + (following ? ' following' : '');
  btn.textContent = channelIsMine(channel) ? 'Pa w' : (following ? 'Sispann suiv' : 'Suiv');
  btn.disabled = channelIsMine(channel);
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFollowChannel(channel);
  });
  row.appendChild(btn);
  row.addEventListener('click', () => openChannel(channel));
  return row;
}
function renderChannels() {
  for (const [listId, emptyId] of [
    ['channels-list', 'channels-empty'],
    ['channels-list-estati', 'channels-empty-estati'],
  ]) {
    const list = $(listId);
    if (!list) continue;
    list.innerHTML = '';
    for (const channel of state.channels || []) list.appendChild(channelRow(channel));
    const empty = $(emptyId);
    if (empty) empty.classList.toggle('hidden', (state.channels || []).length > 0);
  }
}
async function toggleFollowChannel(channel) {
  try {
    if (channel.following) {
      await api('/channels/' + encodeURIComponent(channel.id) + '/follow',
        { method: 'DELETE' });
      toast('Ou sispann suiv chèn « ' + channel.name + ' » la.');
    } else {
      await api('/channels/' + encodeURIComponent(channel.id) + '/follow',
        { method: 'POST' });
      toast('Ou ap suiv chèn « ' + channel.name + ' » la ✅');
    }
    await loadChannels().catch(() => {});
    if (state.currentChannel &&
        String(state.currentChannel.id) === String(channel.id)) {
      const fresh = (state.channels || [])
        .find((c) => String(c.id) === String(channel.id));
      if (fresh) {
        state.currentChannel = { ...state.currentChannel, ...fresh };
        renderChannelHeader();
      }
    }
  } catch (e) { toast(e.message); }
}
let channelReturnTo = 'channels';
async function openChannel(channel, keepScreen) {
  if (!keepScreen) {
    channelReturnTo = $('screen-status').classList.contains('hidden')
      ? 'channels' : 'status';
  }
  state.currentChannel = channel;
  if (!keepScreen) {
    state.channelPosts = [];
    renderChannelHeader();
    renderChannelPosts();
    showScreen('channel');
  }
  try {
    const data = await api('/channels/' + encodeURIComponent(channel.id));
    if (data.channel) state.currentChannel = { ...channel, ...data.channel };
    state.channelPosts = data.posts || [];
    renderChannelHeader();
    renderChannelPosts(true);
  } catch (e) { toast(e.message); }
}
function renderChannelHeader() {
  const c = state.currentChannel;
  if (!c) return;
  $('channel-avatar').innerHTML = entityAvatarInner(c, '📢');
  $('channel-name').textContent = c.name;
  $('channel-sub').textContent = (c.followerCount || 0) + ' moun ap swiv';
  const desc = $('channel-desc');
  desc.textContent = c.description || '';
  desc.classList.toggle('hidden', !c.description);
  const mine = channelIsMine(c);
  const followBtn = $('btn-channel-follow');
  followBtn.textContent = mine ? 'Pa w' : (c.following ? 'Sispann suiv' : 'Suiv');
  followBtn.classList.toggle('following', !!c.following || mine);
  followBtn.disabled = mine;
  $('btn-channel-change-photo').classList.toggle('hidden', !mine);
  $('btn-channel-remove-photo').classList.toggle('hidden', !(mine && c.avatar));
  $('channel-composer').classList.toggle('hidden', !mine);
  $('channel-readonly-note').classList.toggle('hidden', mine);
}
function channelPostBodyHtml(post) {
  if (post.type === 'photo') {
    return '<img class="msg-img" alt="Foto" src="' + post.content + '">';
  }
  if (post.type === 'video') {
    return '<video class="msg-video" controls playsinline src="' + post.content + '"></video>';
  }
  if (post.type === 'audio') {
    return '<audio controls preload="metadata" src="' + post.content + '"></audio>';
  }
  return escapeHtml(post.content || '').replace(/\n/g, '<br>');
}
function renderChannelPosts(scrollBottom) {
  const box = $('channel-posts');
  if (!box) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  box.innerHTML = '';
  const mine = channelIsMine(state.currentChannel);
  for (const post of state.channelPosts) {
    const div = document.createElement('div');
    div.className = 'bubble theirs channel-post';
    div.innerHTML = channelPostBodyHtml(post) +
      '<div class="post-actions">' +
      (post.type !== 'text'
        ? '<button class="msg-download" title="Telechaje" aria-label="Telechaje">⬇️ Telechaje</button>'
        : '') +
      (mine
        ? '<button class="post-delete" title="Efase piblikasyon an" aria-label="Efase piblikasyon an">🗑️ Efase</button>'
        : '') +
      '</div>' +
      '<div class="bubble-meta">' + fmtChatTime(post.createdAt) + ' ' +
      fmtTime(post.createdAt) + '</div>';
    const dl = div.querySelector('.msg-download');
    if (dl) dl.addEventListener('click', () => downloadChannelPost(post));
    const del = div.querySelector('.post-delete');
    if (del) {
      del.addEventListener('click', async () => {
        if (!confirm('Ou sèten ou vle efase piblikasyon sa a ?')) return;
        try {
          await api('/channels/' + encodeURIComponent(state.currentChannel.id) +
            '/posts/' + encodeURIComponent(post.id), { method: 'DELETE' });
          state.channelPosts = state.channelPosts
            .filter((x) => String(x.id) !== String(post.id));
          renderChannelPosts();
          loadChannels().catch(() => {});
          toast('Piblikasyon an efase.');
        } catch (e) { toast(e.message); }
      });
    }
    box.appendChild(div);
  }
  $('channel-posts-empty').classList.toggle('hidden', state.channelPosts.length > 0);
  if (scrollBottom || nearBottom) box.scrollTop = box.scrollHeight;
}
$('btn-back-channel').addEventListener('click', () => {
  state.currentChannel = null;
  closeEmojiPanel();
  if (channelReturnTo === 'status') switchTab('estati');
  else showScreen('channels');
  loadChannels().catch(() => {});
});
$('btn-back-channels').addEventListener('click', () => switchTab('diskisyon'));
$('btn-channel-follow').addEventListener('click', () => {
  if (state.currentChannel && !channelIsMine(state.currentChannel)) {
    toggleFollowChannel(state.currentChannel);
  }
});
async function publishChannelPost(type, content) {
  const channel = state.currentChannel;
  if (!channel) return;
  try {
    const data = await api('/channels/' + encodeURIComponent(channel.id) + '/posts', {
      method: 'POST', body: { type, content },
    });
    if (data.post) {
      state.channelPosts.push(data.post);
      renderChannelPosts(true);
    } else {
      await openChannel(channel, true);
    }
    loadChannels().catch(() => {});
    toast('Piblikasyon an parèt nan chèn nan ✅');
  } catch (e) { toast(e.message); }
}
const channelComposer = $('channel-composer-text');
channelComposer.addEventListener('input', () => {
  channelComposer.style.height = 'auto';
  channelComposer.style.height = Math.min(channelComposer.scrollHeight, 110) + 'px';
  $('btn-channel-send').classList.toggle('hidden',
    channelComposer.value.trim().length === 0);
});
$('btn-channel-send').addEventListener('click', () => {
  const text = channelComposer.value.trim();
  if (!text) return;
  channelComposer.value = '';
  channelComposer.dispatchEvent(new Event('input'));
  closeEmojiPanel();
  publishChannelPost('text', text);
});
channelComposer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('btn-channel-send').click();
  }
});
$('btn-channel-attach').addEventListener('click', () =>
  $('channel-file-input').click());
$('channel-file-input').addEventListener('change', () => {
  const file = $('channel-file-input').files[0];
  $('channel-file-input').value = '';
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) return toast('Fichye a twò gwo (limit 8 Mo).');
  let type = null;
  if (file.type.startsWith('image/')) type = 'photo';
  else if (file.type.startsWith('video/')) type = 'video';
  else if (file.type.startsWith('audio/')) type = 'audio';
  if (!type) return toast('Chwazi yon foto, yon videyo oswa yon audio.');
  const reader = new FileReader();
  reader.onload = () => publishChannelPost(type, reader.result);
  reader.readAsDataURL(file);
});
$('btn-channel-change-photo').addEventListener('click', () =>
  $('channel-avatar-input').click());
$('channel-avatar-input').addEventListener('change', () => {
  const file = $('channel-avatar-input').files[0];
  $('channel-avatar-input').value = '';
  if (!file || !state.currentChannel) return;
  downscaleSquarePhoto(file, async (dataUrl) => {
    try {
      await api('/channels/' + encodeURIComponent(state.currentChannel.id) + '/avatar', {
        method: 'POST', body: { avatar: dataUrl },
      });
      state.currentChannel.avatar = dataUrl;
      renderChannelHeader();
      loadChannels().catch(() => {});
      toast('Foto chèn nan chanje ✅');
    } catch (e) { toast(e.message); }
  });
});
$('btn-channel-remove-photo').addEventListener('click', async () => {
  if (!state.currentChannel) return;
  try {
    await api('/channels/' + encodeURIComponent(state.currentChannel.id) + '/avatar', {
      method: 'POST', body: { avatar: null },
    });
    state.currentChannel.avatar = null;
    renderChannelHeader();
    loadChannels().catch(() => {});
    toast('Foto chèn nan retire.');
  } catch (e) { toast(e.message); }
});

/* Kreye chèn */
function openCreateChannel() {
  $('create-channel-name').value = '';
  $('create-channel-desc').value = '';
  $('create-channel-overlay').classList.remove('hidden');
}
function closeCreateChannel() { $('create-channel-overlay').classList.add('hidden'); }
$('btn-close-create-channel').addEventListener('click', closeCreateChannel);
$('create-channel-overlay').addEventListener('click', (e) => {
  if (e.target === $('create-channel-overlay')) closeCreateChannel();
});
$('btn-create-channel').addEventListener('click', async () => {
  const name = $('create-channel-name').value.trim();
  const description = $('create-channel-desc').value.trim();
  if (!name) return toast('Ekri non chèn nan anvan.');
  const btn = $('btn-create-channel');
  btn.disabled = true; btn.textContent = 'Ap kreye chèn nan…';
  try {
    const data = await api('/channels', {
      method: 'POST', body: { name, description },
    });
    closeCreateChannel();
    toast('Chèn « ' + name + ' » kreye ✅');
    await loadChannels().catch(() => {});
    if (data.channel) openChannel({ ...data.channel, mine: true });
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = 'Kreye chèn nan';
});

/* ---------------- Estati : moun ki wè l + telechaje ---------------- */
const viewedStatusIds = new Set();
function updateStatusViewerExtras(s, mine) {
  const dlBtn = $('btn-viewer-download');
  dlBtn.classList.toggle('hidden', s.type === 'text');
  dlBtn.onclick = () => downloadStatusMedia(s);
  const viewsBtn = $('btn-viewer-views');
  viewsBtn.classList.toggle('hidden', !mine);
  if (mine) {
    viewsBtn.textContent = '👁 ' + (s.viewCount || 0) + ' moun wè l';
    viewsBtn.onclick = () => openStatusViews(s);
    // Rafrechi kantite a depi sèvè a
    api('/status/' + encodeURIComponent(s.id) + '/views')
      .then((data) => {
        s.viewCount = data.count;
        if (viewerGroup && viewerGroup.items[viewerIndex] === s) {
          viewsBtn.textContent = '👁 ' + (data.count || 0) + ' moun wè l';
        }
      })
      .catch(() => {});
  } else if (!viewedStatusIds.has(String(s.id))) {
    viewedStatusIds.add(String(s.id));
    api('/status/' + encodeURIComponent(s.id) + '/view', { method: 'POST' })
      .catch(() => {});
  }
}
async function openStatusViews(s) {
  $('status-views-list').innerHTML = '';
  $('status-views-count').textContent = 'Ap chaje…';
  $('status-views-empty').classList.add('hidden');
  $('status-views-overlay').classList.remove('hidden');
  try {
    const data = await api('/status/' + encodeURIComponent(s.id) + '/views');
    const viewers = data.viewers || [];
    $('status-views-count').textContent =
      '👁 ' + (data.count || 0) + ' moun wè estati sa a';
    const list = $('status-views-list');
    list.innerHTML = '';
    for (const v of viewers) {
      const row = document.createElement('div');
      row.className = 'contact-row';
      row.innerHTML =
        '<span class="avatar-wrap"><span class="avatar">' + avatarInner(v) + '</span></span>' +
        '<span class="contact-main"><span class="contact-name">' + escapeHtml(personName(v)) +
        '</span><div class="contact-status">' + escapeHtml(fmtTimeAgo(v.viewedAt)) +
        '</div></span>';
      list.appendChild(row);
    }
    $('status-views-empty').classList.toggle('hidden', viewers.length > 0);
  } catch (e) {
    $('status-views-count').textContent = '';
    toast(e.message);
  }
}
$('btn-close-status-views').addEventListener('click', () =>
  $('status-views-overlay').classList.add('hidden'));
$('status-views-overlay').addEventListener('click', (e) => {
  if (e.target === $('status-views-overlay')) {
    $('status-views-overlay').classList.add('hidden');
  }
});

/* ---------------- Meni ⋮ + bouton 1.6.0 yo ---------------- */
$('menu-new-group').addEventListener('click', openCreateGroup);
$('btn-new-group-kontak').addEventListener('click', openCreateGroup);
$('menu-new-channel').addEventListener('click', openCreateChannel);
$('btn-new-channel-estati').addEventListener('click', openCreateChannel);
$('btn-new-channel-main').addEventListener('click', openCreateChannel);
$('menu-channels').addEventListener('click', () => {
  showScreen('channels');
  loadChannels().catch((e) => toast(e.message));
});

/* ============================================================
   1.7.0 : SONRI PA KONTAK, KONVÈSASYON VEROUYE, ABÒNE,
   APÈL GWOUP (maksimòm 4), LIVE (1000 abòne)
   ============================================================ */
function sendWs(obj) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify(obj));
    return true;
  }
  return false;
}

/* ---------------- Chwa sonri (pa kontak / pa defo) ---------------- */
let ringtoneTargetPhone = null; // null = sonri pa defo a
let ringtonePending = null;
function openRingtonePicker(phone, name) {
  ringtoneTargetPhone = phone || null;
  ringtonePending = phone
    ? (validRingtoneChoice(store.get('ringtone_' + phone, null)) ||
       getRingtoneChoice(null))
    : getRingtoneChoice(null);
  $('ringtone-title').textContent = phone
    ? '🔔 Sonri ' + (name || contactName(phone))
    : '🔔 Sonri pa defo';
  $('ringtone-note').textContent = phone
    ? 'Son sa a ap sone lè ' + (name || contactName(phone)) +
      ' rele w. Peze ▶ pou w teste yon son.'
    : 'Son sa a ap sone pou tout apèl ki pa gen sonri espesyal. Peze ▶ pou w teste yon son.';
  $('btn-ringtone-remove').textContent = phone
    ? 'Retire sonri espesyal la (retounen sou pa defo a)'
    : 'Retire chwa a (retounen sou Klasik)';
  renderRingtoneList();
  $('ringtone-overlay').classList.remove('hidden');
}
function closeRingtonePicker() {
  stopRingtone();
  $('ringtone-overlay').classList.add('hidden');
}
function ringtoneRow(choice, label, sub) {
  const selected = ringtonePending &&
    ((choice.type === 'builtin' && ringtonePending.type === 'builtin' &&
      ringtonePending.id === choice.id) ||
     (choice.type === 'custom' && ringtonePending.type === 'custom' &&
      ringtonePending.data === choice.data));
  const row = document.createElement('div');
  row.className = 'ringtone-row' + (selected ? ' selected' : '');
  row.setAttribute('role', 'button');
  row.innerHTML =
    '<span class="contact-main"><span class="contact-name">' +
    escapeHtml(label) + '</span>' +
    (sub ? '<div class="contact-status">' + escapeHtml(sub) + '</div>' : '') +
    '</span><span class="pick-check">' + (selected ? '✓' : '') + '</span>';
  const play = document.createElement('button');
  play.className = 'ringtone-play';
  play.textContent = '▶';
  play.title = 'Teste son an';
  play.setAttribute('aria-label', 'Teste ' + label);
  play.addEventListener('click', (e) => {
    e.stopPropagation();
    previewRingtone(choice);
  });
  row.insertBefore(play, row.firstChild);
  row.addEventListener('click', () => {
    ringtonePending = choice;
    renderRingtoneList();
  });
  return row;
}
function renderRingtoneList() {
  const list = $('ringtone-list');
  list.innerHTML = '';
  for (const tone of RINGTONE_TONES) {
    list.appendChild(ringtoneRow(
      { type: 'builtin', id: tone.id }, '🔔 ' + tone.name, 'Son entegre NEVIATALK'));
  }
  const savedCustom = ringtoneTargetPhone
    ? validRingtoneChoice(store.get('ringtone_' + ringtoneTargetPhone, null))
    : validRingtoneChoice(store.get('ringtone_default', null));
  const custom = (ringtonePending && ringtonePending.type === 'custom')
    ? ringtonePending
    : (savedCustom && savedCustom.type === 'custom' ? savedCustom : null);
  if (custom) {
    list.appendChild(ringtoneRow(custom, '🎵 ' + (custom.name || 'Son pa m'),
      'Fichye pa w — sere sou telefòn sa a sèlman'));
  }
}
$('btn-close-ringtone').addEventListener('click', closeRingtonePicker);
$('ringtone-overlay').addEventListener('click', (e) => {
  if (e.target === $('ringtone-overlay')) closeRingtonePicker();
});
$('btn-ringtone-custom').addEventListener('click', () =>
  $('ringtone-file-input').click());
$('ringtone-file-input').addEventListener('change', () => {
  const file = $('ringtone-file-input').files[0];
  $('ringtone-file-input').value = '';
  if (!file) return;
  if (file.size > 1024 * 1024) {
    return toast('Fichye audio a twò gwo (limit 1 Mo). Chwazi yon son ki pi kout.');
  }
  if (file.type && !file.type.startsWith('audio/')) {
    return toast('Chwazi yon fichye audio (mp3, ogg, wav…).');
  }
  const reader = new FileReader();
  reader.onload = () => {
    ringtonePending = { type: 'custom', name: file.name, data: reader.result };
    try {
      // Verifye li ka sere nan localStorage anvan n pwomèt anyen
      localStorage.setItem('whatching_ringtone_tmp', JSON.stringify(ringtonePending));
      localStorage.removeItem('whatching_ringtone_tmp');
    } catch {
      ringtonePending = getRingtoneChoice(ringtoneTargetPhone);
      return toast('Telefòn nan pa gen ase espas pou sere son sa a. Chwazi yon pi piti.');
    }
    renderRingtoneList();
    previewRingtone(ringtonePending);
    toast('Son an pare — peze « Anrejistre sonri a ». Li sere sou telefòn sa a sèlman.');
  };
  reader.readAsDataURL(file);
});
$('btn-ringtone-save').addEventListener('click', () => {
  if (!ringtonePending) return;
  const key = ringtoneTargetPhone
    ? 'ringtone_' + ringtoneTargetPhone : 'ringtone_default';
  try {
    localStorage.setItem('whatching_' + key, JSON.stringify(ringtonePending));
  } catch {
    return toast('Pa ka sere sonri a sou telefòn nan (espas plen ?).');
  }
  const label = ringtoneChoiceLabel(ringtonePending);
  closeRingtonePicker();
  updateSettings170();
  toast('Sonri a anrejistre : ' + label + ' 🔔');
});
$('btn-ringtone-remove').addEventListener('click', () => {
  store.del(ringtoneTargetPhone
    ? 'ringtone_' + ringtoneTargetPhone : 'ringtone_default');
  closeRingtonePicker();
  updateSettings170();
  toast(ringtoneTargetPhone
    ? 'Sonri espesyal la retire — apèl kontak sa a ap itilize sonri pa defo a.'
    : 'Sonri pa defo a retounen sou Klasik.');
});
$('btn-ringtone-default').addEventListener('click', () =>
  openRingtonePicker(null));

/* ---------------- Konvèsasyon verouye (PIN lokal) ----------------
   Kle : whatching_lock_pin_hash (SHA-256), whatching_locked_chats.
   Tout bagay lokal sou telefòn sa a sèlman. */
let lockedSessionUnlocked = false;
function getLockedChats() {
  const list = store.get('locked_chats', []);
  return Array.isArray(list) ? list : [];
}
function isLockedKey(key) { return getLockedChats().includes(key); }
function setLockedKey(key, locked) {
  const list = getLockedChats().filter((k) => k !== key);
  if (locked) list.push(key);
  store.set('locked_chats', list);
}
function lockedChatCount() {
  const locked = getLockedChats();
  if (!locked.length) return 0;
  return locked.length;
}
function currentChatLockKey() {
  if (state.currentGroup) return 'g:' + state.currentGroup.id;
  if (state.currentPeer) return 'c:' + state.currentPeer.phone;
  return null;
}
function hasLockPin() { return !!store.get('lock_pin_hash', null); }
async function hashPin(pin) {
  if (!(window.crypto && crypto.subtle && crypto.subtle.digest)) {
    throw new Error('Telefòn/navigatè sa a pa sipòte PIN sekirize a.');
  }
  const bytes = new TextEncoder().encode('neviatalk-lock:' + pin);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0')).join('');
}
function updateChatMenu170() {
  const isGroup = !!state.currentGroup;
  $('chat-menu-profile').classList.toggle('hidden', isGroup);
  $('chat-menu-ringtone').classList.toggle('hidden', isGroup);
  const key = currentChatLockKey();
  $('chat-menu-lock').textContent = (key && isLockedKey(key))
    ? '🔓 Deverouye konvèsasyon' : '🔒 Verouye konvèsasyon';
}
$('chat-menu-profile').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  if (state.currentPeer) openUserProfile(state.currentPeer.phone, 'chat');
});
$('chat-menu-ringtone').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  if (state.currentPeer) {
    openRingtonePicker(state.currentPeer.phone, state.currentPeer.name);
  }
});
$('chat-menu-lock').addEventListener('click', () => {
  $('chat-menu').classList.add('hidden');
  toggleLockCurrentChat();
});
function toggleLockCurrentChat() {
  const key = currentChatLockKey();
  if (!key) return;
  const name = state.currentGroup
    ? state.currentGroup.name : state.currentPeer.name;
  if (isLockedKey(key)) {
    const unlock = () => {
      setLockedKey(key, false);
      updateChatMenu170();
      renderChats();
      toast('Konvèsasyon « ' + name + ' » la deverouye 🔓');
    };
    if (lockedSessionUnlocked || !hasLockPin()) unlock();
    else openPinFlow('verify', unlock);
    return;
  }
  const lock = () => {
    setLockedKey(key, true);
    updateChatMenu170();
    renderChats();
    toast('Konvèsasyon « ' + name + ' » la verouye 🔒 Li pa ap parèt nan lis Diskisyon an.');
    switchTab('diskisyon');
  };
  if (!hasLockPin()) {
    toast('Mete yon PIN 4 chif anvan pou w ka verouye konvèsasyon.');
    openPinFlow('set', lock);
  } else if (lockedSessionUnlocked) {
    lock();
  } else {
    openPinFlow('verify', lock);
  }
}
function openLockedChats() {
  if (!getLockedChats().length) return toast('Pa gen konvèsasyon verouye.');
  if (!hasLockPin()) {
    return toast('Ou poko mete PIN. Ale nan Anviwònman → 🔒 Verouye konvèsasyon.');
  }
  if (lockedSessionUnlocked) {
    renderLockedChats();
    showScreen('locked');
    return;
  }
  openPinFlow('verify', () => {
    lockedSessionUnlocked = true;
    renderChats();
    renderLockedChats();
    showScreen('locked');
  });
}
function renderLockedChats() {
  const list = $('locked-list');
  list.innerHTML = '';
  let shown = 0;
  for (const conv of state.conversations) {
    if (!isLockedKey('c:' + conv.phone)) continue;
    shown++;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    // Pa gen apèsi mesaj ni badj : non an sèlman, apre PIN lan
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(conv) +
      '</span></span><span class="contact-main"><span class="contact-name">' +
      escapeHtml(personName(conv)) + '</span>' +
      '<div class="contact-status">🔒 Konvèsasyon verouye</div></span>';
    row.addEventListener('click', () => openChat(conv));
    const unlockBtn = document.createElement('button');
    unlockBtn.className = 'apel-btn';
    unlockBtn.textContent = '🔓';
    unlockBtn.title = 'Deverouye konvèsasyon sa a';
    unlockBtn.setAttribute('aria-label', 'Deverouye ' + personName(conv));
    unlockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLockedKey('c:' + conv.phone, false);
      renderLockedChats(); renderChats();
      toast('Konvèsasyon « ' + personName(conv) + ' » la deverouye 🔓');
    });
    row.appendChild(unlockBtn);
    list.appendChild(row);
  }
  for (const group of state.groups || []) {
    if (!isLockedKey('g:' + group.id)) continue;
    shown++;
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' +
      entityAvatarInner(group, '👥') +
      '</span></span><span class="contact-main"><span class="contact-name">' +
      escapeHtml(group.name) + '</span>' +
      '<div class="contact-status">🔒 Gwoup verouye</div></span>';
    row.addEventListener('click', () => openGroupChat(group));
    const unlockBtn = document.createElement('button');
    unlockBtn.className = 'apel-btn';
    unlockBtn.textContent = '🔓';
    unlockBtn.title = 'Deverouye gwoup sa a';
    unlockBtn.setAttribute('aria-label', 'Deverouye ' + group.name);
    unlockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLockedKey('g:' + group.id, false);
      renderLockedChats(); renderChats();
      toast('Gwoup « ' + group.name + ' » la deverouye 🔓');
    });
    row.appendChild(unlockBtn);
    list.appendChild(row);
  }
  $('locked-empty').classList.toggle('hidden', shown > 0);
}
$('btn-back-locked').addEventListener('click', () => switchTab('diskisyon'));
function relockChats() {
  const wasUnlocked = lockedSessionUnlocked;
  lockedSessionUnlocked = false;
  if (!$('screen-locked').classList.contains('hidden')) switchTab('diskisyon');
  const key = currentChatLockKey();
  if (key && isLockedKey(key) &&
      !$('screen-chat').classList.contains('hidden')) {
    state.currentPeer = null;
    state.currentGroup = null;
    switchTab('diskisyon');
  }
  if (wasUnlocked) renderChats();
}
/* Reverouye lè app la pase an aryèplan / fèmen */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) relockChats();
});

/* ---- Pad PIN lan ---- */
let pinFlow = null; // { flow, stage, first, after }
let pinEntered = '';
let pinBusy = false;
let pinLockTimer = null;
function openPinFlow(flow, after) {
  pinFlow = { flow, stage: flow === 'set' ? 'new' : 'current', first: '', after };
  pinEntered = '';
  $('pin-error').classList.add('hidden');
  $('pin-overlay').classList.remove('hidden');
  renderPinStep();
}
function closePinFlow() {
  pinFlow = null;
  pinEntered = '';
  clearInterval(pinLockTimer); pinLockTimer = null;
  $('pin-overlay').classList.add('hidden');
}
function renderPinStep() {
  if (!pinFlow) return;
  const titles = {
    set: '🔒 Mete PIN', change: '🔒 Chanje PIN',
    remove: '🔒 Retire PIN', verify: '🔒 Konvèsasyon verouye',
  };
  $('pin-title').textContent = titles[pinFlow.flow] || '🔒 PIN';
  $('pin-subtitle').textContent = pinFlow.stage === 'current'
    ? 'Antre PIN 4 chif ou a.'
    : pinFlow.stage === 'new'
      ? 'Chwazi yon PIN 4 chif. Li sere sou telefòn sa a sèlman.'
      : 'Antre menm PIN lan ankò pou w konfime.';
  renderPinDots();
  updatePinLockoutUI();
}
function renderPinDots() {
  const dots = $('pin-dots').children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle('filled', i < pinEntered.length);
  }
}
function pinError(text) {
  const el = $('pin-error');
  el.textContent = text;
  el.classList.remove('hidden');
  const dots = $('pin-dots');
  dots.classList.remove('shake');
  void dots.offsetWidth; // rekòmanse animasyon an
  dots.classList.add('shake');
  if (navigator.vibrate) navigator.vibrate(120);
}
function pinLockRemainingMs() {
  return Math.max(0, (store.get('lock_until', 0) || 0) - Date.now());
}
function updatePinLockoutUI() {
  const remaining = pinLockRemainingMs();
  const locked = remaining > 0;
  for (const btn of document.querySelectorAll('[data-pin-key]')) {
    btn.disabled = locked;
  }
  clearInterval(pinLockTimer); pinLockTimer = null;
  if (locked) {
    const show = () => {
      const secs = Math.ceil(pinLockRemainingMs() / 1000);
      if (secs <= 0) {
        clearInterval(pinLockTimer); pinLockTimer = null;
        $('pin-error').classList.add('hidden');
        for (const btn of document.querySelectorAll('[data-pin-key]')) {
          btn.disabled = false;
        }
        return;
      }
      const el = $('pin-error');
      el.textContent = 'Twòp PIN ki pa bon. Rete tann ' + secs + ' segonn.';
      el.classList.remove('hidden');
    };
    show();
    pinLockTimer = setInterval(show, 500);
  }
}
async function submitPin(pin) {
  if (!pinFlow || pinBusy) return;
  pinBusy = true;
  try {
    if (pinFlow.stage === 'current') {
      if (pinLockRemainingMs() > 0) { updatePinLockoutUI(); return; }
      const hash = await hashPin(pin);
      if (hash !== store.get('lock_pin_hash', null)) {
        const fails = (store.get('lock_fail_count', 0) || 0) + 1;
        store.set('lock_fail_count', fails);
        pinEntered = ''; renderPinDots();
        if (fails >= 5) {
          const delaySec = Math.min(300, 30 * Math.pow(2, fails - 5));
          store.set('lock_until', Date.now() + delaySec * 1000);
          pinError('PIN lan pa bon. Rete tann ' + delaySec + ' segonn.');
          updatePinLockoutUI();
        } else {
          pinError('PIN lan pa bon. Eseye ankò (' + fails + '/5).');
        }
        return;
      }
      store.set('lock_fail_count', 0);
      store.set('lock_until', 0);
      if (pinFlow.flow === 'verify') {
        const after = pinFlow.after;
        closePinFlow();
        if (after) after();
      } else if (pinFlow.flow === 'change') {
        pinFlow.stage = 'new'; pinEntered = '';
        $('pin-error').classList.add('hidden');
        renderPinStep();
      } else if (pinFlow.flow === 'remove') {
        if (!confirm('Retire PIN lan ? Tout konvèsasyon verouye yo ap deverouye.')) {
          closePinFlow();
          return;
        }
        store.del('lock_pin_hash');
        store.set('locked_chats', []);
        lockedSessionUnlocked = false;
        closePinFlow();
        renderChats();
        updateSettings170();
        toast('PIN lan retire. Konvèsasyon yo pa verouye ankò.');
      }
      return;
    }
    if (pinFlow.stage === 'new') {
      pinFlow.first = pin;
      pinFlow.stage = 'confirm';
      pinEntered = '';
      $('pin-error').classList.add('hidden');
      renderPinStep();
      return;
    }
    // confirm
    if (pin !== pinFlow.first) {
      pinFlow.stage = 'new'; pinFlow.first = ''; pinEntered = '';
      renderPinStep();
      pinError('De PIN yo pa menm. Rekòmanse.');
      return;
    }
    store.set('lock_pin_hash', await hashPin(pin));
    store.set('lock_fail_count', 0);
    store.set('lock_until', 0);
    const after = pinFlow.after;
    const wasSet = pinFlow.flow === 'set';
    closePinFlow();
    updateSettings170();
    toast(wasSet ? 'PIN lan mete 🔒' : 'PIN lan chanje 🔒');
    if (after) after();
  } catch (e) {
    pinEntered = ''; renderPinDots();
    pinError(e.message);
  } finally {
    pinBusy = false;
  }
}
for (const btn of document.querySelectorAll('[data-pin-key]')) {
  btn.addEventListener('click', () => {
    if (!pinFlow || pinBusy || pinLockRemainingMs() > 0) return;
    const key = btn.dataset.pinKey;
    if (key === 'back') pinEntered = pinEntered.slice(0, -1);
    else if (pinEntered.length < 4) pinEntered += key;
    renderPinDots();
    if (pinEntered.length === 4) {
      const pin = pinEntered;
      setTimeout(() => submitPin(pin), 120);
    }
  });
}
$('btn-close-pin').addEventListener('click', closePinFlow);
$('pin-overlay').addEventListener('click', (e) => {
  if (e.target === $('pin-overlay')) closePinFlow();
});
$('btn-lock-set-pin').addEventListener('click', () =>
  openPinFlow(hasLockPin() ? 'change' : 'set'));
$('btn-lock-remove-pin').addEventListener('click', () => {
  if (hasLockPin()) openPinFlow('remove');
});

/* ---------------- Profil itilizatè + abòne ---------------- */
let currentProfile = null;
let profileReturnTo = 'kontak';
let followListState = null; // { phone, kind:'followers'|'following', returnTo, name }
function visibleScreenName() {
  for (const s of ['chat', 'follow-list', 'group-info', 'settings', 'status',
      'channels', 'channel', 'locked', 'live', 'kontak', 'apel', 'contacts']) {
    if (!$('screen-' + s).classList.contains('hidden')) return s;
  }
  return 'contacts';
}
async function openUserProfile(phone, returnTo) {
  if (!phone) return;
  profileReturnTo = returnTo || visibleScreenName();
  if (profileReturnTo === 'user-profile') profileReturnTo = 'kontak';
  const known = (state.me && samePhone(phone, state.me.phone))
    ? state.me
    : (state.contacts.find((c) => samePhone(c.phone, phone)) || { phone, name: contactName(phone) });
  currentProfile = { ...known, phone, channels: [] };
  renderUserProfile();
  showScreen('user-profile');
  try {
    const data = await api('/profile/' + encodeURIComponent(phone));
    const profile = data.profile || data;
    currentProfile = { ...currentProfile, ...profile, phone: profile.phone || phone };
    renderUserProfile();
  } catch (e) {
    if (e.status !== 401) toast(e.message);
  }
}
function isMyPhone(phone) {
  return !!(state.me && phone && samePhone(phone, state.me.phone));
}
function renderUserProfile() {
  const p = currentProfile;
  if (!p) return;
  setAvatarEl($('user-profile-avatar'), p);
  $('user-profile-presence').className =
    'presence-dot' + (p.online ? ' online' : '');
  $('user-profile-name').textContent =
    personName(p) + (isMyPhone(p.phone) ? ' (ou)' : '');
  $('user-profile-sub').textContent =
    p.online ? 'An liy' : fmtLastSeen(p.lastSeen);
  $('user-profile-followers-count').textContent = p.followersCount || 0;
  $('user-profile-following-count').textContent = p.followingCount || 0;
  const followBtn = $('btn-profile-follow');
  const mine = isMyPhone(p.phone);
  followBtn.classList.toggle('hidden', mine);
  $('btn-profile-message').classList.toggle('hidden', mine);
  $('btn-profile-ringtone').classList.toggle('hidden', mine);
  if (!mine) {
    followBtn.textContent = p.amIFollowing
      ? 'Sispann suiv'
      : (p.isFollowingMe ? 'Suiv an retou' : 'Suiv');
    followBtn.classList.toggle('following', !!p.amIFollowing);
  }
  const list = $('user-profile-channels');
  list.innerHTML = '';
  const channels = p.channels || [];
  for (const channel of channels) list.appendChild(channelRow(channel));
  $('user-profile-channels-empty').classList.toggle('hidden', channels.length > 0);
}
async function toggleFollowUser(phone, following) {
  if (following) {
    await api('/follow/' + encodeURIComponent(phone), { method: 'DELETE' });
    toast('Ou sispann suiv ' + contactName(phone) + '.');
  } else {
    await api('/follow/' + encodeURIComponent(phone), { method: 'POST' });
    toast('Ou ap suiv ' + contactName(phone) + ' ✅');
  }
}
$('btn-profile-follow').addEventListener('click', async () => {
  const p = currentProfile;
  if (!p || isMyPhone(p.phone)) return;
  const btn = $('btn-profile-follow');
  btn.disabled = true;
  try {
    await toggleFollowUser(p.phone, !!p.amIFollowing);
    await openUserProfile(p.phone, profileReturnTo);
  } catch (e) { toast(e.message); }
  btn.disabled = false;
});
$('btn-profile-message').addEventListener('click', () => {
  const p = currentProfile;
  if (!p) return;
  const contact = state.contacts.find((c) => samePhone(c.phone, p.phone)) ||
    { phone: p.phone, name: p.name, avatar: p.avatar, online: p.online, lastSeen: p.lastSeen };
  openChat(contact);
});
$('btn-profile-ringtone').addEventListener('click', () => {
  if (currentProfile) {
    openRingtonePicker(currentProfile.phone, currentProfile.name);
  }
});
$('btn-profile-followers').addEventListener('click', () => {
  if (currentProfile) {
    openFollowList(currentProfile.phone, 'followers', 'user-profile', currentProfile.name);
  }
});
$('btn-profile-following').addEventListener('click', () => {
  if (currentProfile) {
    openFollowList(currentProfile.phone, 'following', 'user-profile', currentProfile.name);
  }
});
$('btn-back-user-profile').addEventListener('click', () => {
  if (profileReturnTo === 'follow-list' && followListState) {
    openFollowList(followListState.phone, followListState.kind,
      followListState.returnTo, followListState.name);
  } else {
    showScreen(profileReturnTo);
  }
});
async function openFollowList(phone, kind, returnTo, name) {
  followListState = { phone, kind, returnTo: returnTo || 'contacts', name };
  $('follow-list-title').textContent =
    kind === 'followers' ? '👥 Abòne' : '➡️ Moun l ap swiv';
  if (isMyPhone(phone)) {
    $('follow-list-title').textContent =
      kind === 'followers' ? '👥 Abòne m yo' : '➡️ Moun m ap swiv';
  }
  $('follow-list-sub').textContent = personName(name || contactName(phone));
  $('follow-list').innerHTML = '';
  $('follow-list-empty').classList.add('hidden');
  $('follow-list-loading').classList.remove('hidden');
  showScreen('follow-list');
  try {
    const data = await api('/' + kind + '/' + encodeURIComponent(phone));
    const people = data[kind] || data.users || data.list || [];
    const count = (data.count != null) ? data.count : people.length;
    $('follow-list-sub').textContent =
      personName(name || contactName(phone)) + ' · ' + count +
      (kind === 'followers' ? ' abòne' : ' moun l ap swiv');
    renderFollowList(people, kind);
  } catch (e) {
    if (e.status !== 401) toast(e.message);
    renderFollowList([], kind);
  } finally {
    $('follow-list-loading').classList.add('hidden');
  }
}
function renderFollowList(people, kind) {
  const list = $('follow-list');
  list.innerHTML = '';
  for (const person of people) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' + avatarInner(person) +
      '</span><span class="presence-dot' + (person.online ? ' online' : '') +
      '"></span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(personName(person)) + '</span>' +
      '<div class="contact-status' + (person.online ? ' online' : '') + '">' +
      (person.online ? 'An liy' : escapeHtml(fmtLastSeen(person.lastSeen))) +
      '</div></span>';
    row.addEventListener('click', () => openUserProfile(person.phone, 'follow-list'));
    if (!isMyPhone(person.phone)) {
      const btn = document.createElement('button');
      const following = !!person.followedByMe;
      btn.className = 'follow-btn-small' + (following ? ' following' : '');
      btn.textContent = following
        ? 'Sispann suiv'
        : (person.followsMe ? 'Suiv an retou' : 'Suiv');
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        btn.disabled = true;
        try {
          await toggleFollowUser(person.phone, following);
          if (followListState) {
            openFollowList(followListState.phone, followListState.kind,
              followListState.returnTo, followListState.name);
          }
        } catch (err) {
          toast(err.message);
          btn.disabled = false;
        }
      });
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
  const empty = $('follow-list-empty');
  empty.classList.toggle('hidden', people.length > 0);
  if (!people.length) {
    empty.textContent = kind === 'followers'
      ? 'Poko gen abòne. Pataje NEVIATALK ak zanmi w yo pou yo suiv ou !'
      : 'Poko ap swiv pèsonn. Louvri profil yon kontak epi peze « Suiv ».';
  }
}
$('btn-back-follow-list').addEventListener('click', () => {
  const back = followListState ? followListState.returnTo : 'contacts';
  if (back === 'user-profile' && currentProfile) {
    openUserProfile(currentProfile.phone, profileReturnTo);
  } else {
    showScreen(back);
  }
});
function openMyFollowList(kind, returnTo) {
  if (!state.me) return toast('Konekte anvan.');
  openFollowList(state.me.phone, kind, returnTo, state.me.name);
}
$('menu-followers').addEventListener('click', () => openMyFollowList('followers', 'contacts'));
$('menu-following').addEventListener('click', () => openMyFollowList('following', 'contacts'));
$('btn-my-followers').addEventListener('click', () => openMyFollowList('followers', 'settings'));
$('btn-my-following').addEventListener('click', () => openMyFollowList('following', 'settings'));
function handleNewFollower(msg) {
  const phone = msg.from || msg.phone ||
    (msg.follower && msg.follower.phone) || null;
  const name = msg.name || msg.fromName ||
    (msg.follower && msg.follower.name) ||
    (phone ? contactName(phone) : 'Yon moun');
  toast('👥 ' + name + ' kòmanse suiv ou !');
  if (currentProfile && isMyPhone(currentProfile.phone) &&
      !$('screen-user-profile').classList.contains('hidden')) {
    openUserProfile(currentProfile.phone, profileReturnTo).catch(() => {});
  }
  if (followListState && isMyPhone(followListState.phone) &&
      !$('screen-follow-list').classList.contains('hidden')) {
    openFollowList(followListState.phone, followListState.kind,
      followListState.returnTo, followListState.name).catch(() => {});
  }
}

/* ---------------- Apèl gwoup / konferans (maksimòm 4 moun) ----------------
   Mesh WebRTC : yon RTCPeerConnection pou chak patisipan.
   Siyal WS :
     { kind:'group-call-invite', groupId, groupName, video, participants }
     { kind:'group-call-join',   groupId, video }
     { kind:'group-call-leave',  groupId, declined? }
     { kind:'group-call-signal', groupId, to, signal:{type:'offer'|'answer',sdp,video}
                                                  | {type:'ice',candidate} }
     { kind:'group-call-full',   groupId, to }
   Sèvè a ajoute from = nimewo moun k ap voye a. */
const GROUP_CALL_MAX = 4;
let groupCall = null; // { groupId, groupName, video, stream, peers:Map, participants:Set }
let pendingGroupInvite = null;
let groupInviteTimer = null;
function groupCallBusy() {
  return !!(state.call || groupCall || liveSession);
}
function setupGroupCall(groupId, groupName, video, stream, seedParticipants) {
  groupCall = {
    groupId, groupName, video, stream,
    peers: new Map(),
    participants: new Set([
      ...(state.me ? [state.me.phone] : []),
      ...(seedParticipants || []),
    ]),
  };
  $('btn-group-mute').classList.remove('off');
  $('btn-group-camera').classList.remove('off');
  $('btn-group-camera').classList.toggle('hidden', !video);
  $('group-call-screen').classList.remove('hidden');
  renderGroupCall();
}
function groupCallTile(phone, stream, isLocal) {
  const tile = document.createElement('div');
  tile.className = 'group-call-tile';
  const person = isLocal
    ? state.me
    : (state.contacts.find((c) => c.phone === phone) ||
       state.groupMembers.find((c) => c.phone === phone) ||
       { phone, name: contactName(phone) });
  const hasVideo = groupCall.video && stream &&
    stream.getVideoTracks().length > 0;
  if (hasVideo) {
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.muted = !!isLocal;
    video.srcObject = stream;
    tile.appendChild(video);
  } else {
    const avatar = document.createElement('span');
    avatar.className = 'avatar tile-avatar';
    avatar.innerHTML = avatarInner(person);
    tile.appendChild(avatar);
  }
  const label = document.createElement('span');
  label.className = 'tile-name';
  label.textContent = personName(person) + (isLocal ? ' (ou)' : '');
  tile.appendChild(label);
  return tile;
}
function renderGroupCall() {
  if (!groupCall) return;
  $('group-call-title').textContent =
    (groupCall.video ? '📹 ' : '📞 ') + groupCall.groupName;
  const count = groupCall.participants.size;
  $('group-call-status').textContent =
    count + ' / ' + GROUP_CALL_MAX + ' moun · maksimòm 4 moun' +
    (count < 2 ? ' · ap tann lòt manm yo…' : '');
  const grid = $('group-call-grid');
  grid.innerHTML = '';
  grid.appendChild(groupCallTile(
    state.me ? state.me.phone : '', groupCall.stream, true));
  for (const [phone, peer] of groupCall.peers) {
    grid.appendChild(groupCallTile(phone, peer.stream, false));
  }
  const names = [...groupCall.participants].map((phone) =>
    isMyPhone(phone) ? (personName(state.me) + ' (ou)') : contactName(phone));
  $('group-call-participants').textContent =
    'Patisipan : ' + names.join(', ');
}
async function startGroupCall(video) {
  const group = state.currentGroup;
  if (!group) return;
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  if (!state.groupMembers.length) {
    try {
      const detail = await api('/groups/' + encodeURIComponent(group.id));
      if (detail.group) state.groupMembers = detail.group.members || [];
    } catch {}
  }
  const others = state.groupMembers.filter((m) => !isMyPhone(m.phone));
  if (state.groupMembers.length && !others.length) {
    return toast('Pa gen lòt manm nan gwoup la pou w rele.');
  }
  let stream;
  try { stream = await getLocalStream(video); }
  catch {
    return toast(video
      ? 'Kamera/mikwo a pa disponib. Bay app la pèmisyon yo.'
      : 'Mikwo a pa disponib. Bay app la pèmisyon mikwo a.');
  }
  setupGroupCall(group.id, group.name, video, stream);
  sendWs({
    kind: 'group-call-invite', groupId: group.id, groupName: group.name,
    video, participants: [state.me.phone],
  });
  toast('Ap envite manm gwoup la… (maksimòm 4 moun)');
}
function createGroupPeer(phone) {
  let peer = groupCall.peers.get(phone);
  if (peer) return peer;
  const pc = new RTCPeerConnection(RTC_CONFIG);
  peer = { pc, stream: null, iceQueue: [] };
  groupCall.peers.set(phone, peer);
  groupCall.participants.add(phone);
  if (groupCall.stream) {
    groupCall.stream.getTracks().forEach((t) => pc.addTrack(t, groupCall.stream));
  }
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendWs({
        kind: 'group-call-signal', groupId: groupCall.groupId, to: phone,
        signal: { type: 'ice', candidate: e.candidate.toJSON() },
      });
    }
  };
  pc.ontrack = (e) => {
    peer.stream = e.streams[0];
    renderGroupCall();
  };
  pc.onconnectionstatechange = () => {
    if (!groupCall || groupCall.peers.get(phone) !== peer) return;
    if (pc.connectionState === 'failed') {
      removeGroupPeer(phone);
      toast('Koneksyon ak ' + contactName(phone) + ' koupe.');
    }
  };
  renderGroupCall();
  return peer;
}
function removeGroupPeer(phone) {
  if (!groupCall) return;
  const peer = groupCall.peers.get(phone);
  if (peer) {
    try { peer.pc.close(); } catch {}
    groupCall.peers.delete(phone);
  }
  groupCall.participants.delete(phone);
  renderGroupCall();
}
function handleGroupCallInvite(msg) {
  const from = msg.from;
  if (!from || isMyPhone(from)) return;
  if (groupCall && String(groupCall.groupId) === String(msg.groupId)) return;
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId)) return;
  if (groupCallBusy()) {
    sendWs({ kind: 'group-call-leave', groupId: msg.groupId, to: from,
      declined: true, reason: 'busy' });
    return;
  }
  const participants = Array.isArray(msg.participants) ? msg.participants : [];
  if (participants.length >= GROUP_CALL_MAX) {
    return toast('Apèl gwoup la plen (maksimòm 4 moun).');
  }
  const group = (state.groups || [])
    .find((g) => String(g.id) === String(msg.groupId));
  pendingGroupInvite = {
    groupId: msg.groupId,
    groupName: msg.groupName || (group ? group.name : 'Gwoup'),
    video: !!msg.video, from, participants,
  };
  $('incoming-group-name').textContent = pendingGroupInvite.groupName;
  $('incoming-group-type').textContent =
    contactName(from) + ' ap envite w nan yon apèl gwoup ' +
    (msg.video ? 'videyo' : 'vwa') + ' (maksimòm 4 moun)…';
  $('incoming-group-call').classList.remove('hidden');
  startRingtone(from);
  clearTimeout(groupInviteTimer);
  groupInviteTimer = setTimeout(() => declineGroupInvite(false), 45000);
}
function clearGroupInvite() {
  pendingGroupInvite = null;
  clearTimeout(groupInviteTimer); groupInviteTimer = null;
  $('incoming-group-call').classList.add('hidden');
  stopRingtone();
}
function declineGroupInvite(notify = true) {
  if (!pendingGroupInvite) return;
  if (notify) {
    sendWs({ kind: 'group-call-leave', groupId: pendingGroupInvite.groupId,
      to: pendingGroupInvite.from, declined: true });
  }
  clearGroupInvite();
}
$('btn-decline-group').addEventListener('click', () => declineGroupInvite(true));
$('btn-accept-group').addEventListener('click', async () => {
  const invite = pendingGroupInvite;
  if (!invite) return;
  clearGroupInvite();
  let stream;
  try { stream = await getLocalStream(invite.video); }
  catch {
    toast('Kamera/mikwo a pa disponib.');
    sendWs({ kind: 'group-call-leave', groupId: invite.groupId,
      to: invite.from, declined: true, reason: 'no-media' });
    return;
  }
  setupGroupCall(invite.groupId, invite.groupName, invite.video, stream,
    [...(invite.participants || []), invite.from]);
  // Patisipan ki deja la yo ap voye offer ba nou (group-call-signal)
  sendWs({ kind: 'group-call-join', groupId: invite.groupId, video: invite.video });
});
async function handleGroupCallJoin(msg) {
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  const from = msg.from;
  if (!from || isMyPhone(from) || groupCall.peers.has(from)) return;
  if (groupCall.participants.size >= GROUP_CALL_MAX) {
    sendWs({ kind: 'group-call-full', groupId: groupCall.groupId, to: from });
    toast(contactName(from) + ' pa ka antre : apèl la plen (maksimòm 4 moun).');
    return;
  }
  const peer = createGroupPeer(from);
  toast(contactName(from) + ' antre nan apèl gwoup la.');
  try {
    const offer = await peer.pc.createOffer();
    await peer.pc.setLocalDescription(offer);
    sendWs({
      kind: 'group-call-signal', groupId: groupCall.groupId, to: from,
      signal: { type: 'offer', sdp: peer.pc.localDescription, video: groupCall.video },
    });
  } catch {}
}
async function flushGroupIce(peer) {
  for (const candidate of peer.iceQueue) {
    try { await peer.pc.addIceCandidate(candidate); } catch {}
  }
  peer.iceQueue = [];
}
async function handleGroupCallSignal(msg) {
  const signal = msg.signal || msg.data;
  const from = msg.from;
  if (!signal || !signal.type || !from || isMyPhone(from)) return;
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  if (signal.type === 'offer') {
    if (!groupCall.peers.has(from) &&
        groupCall.participants.size >= GROUP_CALL_MAX) {
      sendWs({ kind: 'group-call-full', groupId: groupCall.groupId, to: from });
      return toast('Apèl gwoup la plen (maksimòm 4 moun).');
    }
    const peer = createGroupPeer(from);
    try {
      await peer.pc.setRemoteDescription(signal.sdp);
      await flushGroupIce(peer);
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription(answer);
      sendWs({
        kind: 'group-call-signal', groupId: groupCall.groupId, to: from,
        signal: { type: 'answer', sdp: peer.pc.localDescription },
      });
    } catch {}
  } else if (signal.type === 'answer') {
    const peer = groupCall.peers.get(from);
    if (peer) {
      try {
        await peer.pc.setRemoteDescription(signal.sdp);
        await flushGroupIce(peer);
      } catch {}
    }
  } else if (signal.type === 'ice') {
    const peer = groupCall.peers.get(from) || createGroupPeer(from);
    if (peer.pc.remoteDescription) {
      try { await peer.pc.addIceCandidate(signal.candidate); } catch {}
    } else {
      peer.iceQueue.push(signal.candidate);
    }
  }
}
function handleGroupCallLeave(msg) {
  const from = msg.from;
  if (!from || isMyPhone(from)) return;
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId) &&
      pendingGroupInvite.from === from && !msg.declined) {
    clearGroupInvite();
    toast('Apèl gwoup la anile.');
    return;
  }
  if (!groupCall || String(groupCall.groupId) !== String(msg.groupId)) return;
  if (msg.declined) {
    toast(contactName(from) + ' refize apèl gwoup la.');
    return;
  }
  if (groupCall.participants.has(from)) {
    removeGroupPeer(from);
    toast(contactName(from) + ' kite apèl gwoup la.');
  }
}
function handleGroupCallFull(msg) {
  toast('Apèl gwoup la plen (maksimòm 4 moun).');
  if (pendingGroupInvite &&
      String(pendingGroupInvite.groupId) === String(msg.groupId)) {
    clearGroupInvite();
  }
  if (groupCall && String(groupCall.groupId) === String(msg.groupId) &&
      groupCall.peers.size === 0) {
    endGroupCall(true);
  }
}
function endGroupCall(notify = true) {
  if (pendingGroupInvite) clearGroupInvite();
  $('group-call-screen').classList.add('hidden');
  if (!groupCall) return;
  if (notify) {
    sendWs({ kind: 'group-call-leave', groupId: groupCall.groupId });
  }
  for (const peer of groupCall.peers.values()) {
    try { peer.pc.close(); } catch {}
  }
  if (groupCall.stream) {
    groupCall.stream.getTracks().forEach((t) => t.stop());
  }
  groupCall = null;
  $('btn-group-mute').classList.remove('off');
  $('btn-group-camera').classList.remove('off');
}
$('btn-group-hangup').addEventListener('click', () => {
  endGroupCall(true);
  toast('Ou kite apèl gwoup la.');
});
$('btn-group-mute').addEventListener('click', () => {
  if (!groupCall || !groupCall.stream) return;
  const track = groupCall.stream.getAudioTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-group-mute').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Mikwo a louvri.' : 'Mikwo a koupe.');
  }
});
$('btn-group-camera').addEventListener('click', () => {
  if (!groupCall || !groupCall.stream) return;
  const track = groupCall.stream.getVideoTracks()[0];
  if (track) {
    track.enabled = !track.enabled;
    $('btn-group-camera').classList.toggle('off', !track.enabled);
    toast(track.enabled ? 'Kamera a louvri.' : 'Kamera a koupe.');
  }
});
$('btn-group-call-voice').addEventListener('click', () => {
  showScreen('chat');
  startGroupCall(false);
});
$('btn-group-call-video').addEventListener('click', () => {
  showScreen('chat');
  startGroupCall(true);
});

/* ---------------- Live NEVIATALK (1000 abòne) + YouTube/Facebook ----------------
   Siyal WS :
     { kind:'live-signal', liveId, to, signal:{type:'join'|'leave'|'full'|'ended'}
       | {type:'offer'|'answer',sdp} | {type:'ice',candidate} }
     { kind:'live-started', live:{id,title,hostPhone,name,avatar,platform,link} }
     { kind:'live-ended', liveId }
   Animatè a kreye yon RTCPeerConnection pou chak espektatè
   (maksimòm 10 espektatè). */
const LIVE_MAX_VIEWERS = 10;
let liveSession = null; // { role:'host'|'viewer', id, title, stream, peers:Map, pc, hostPhone, iceQueue }
let liveEligibility = null;
let activeLives = [];
let liveBannerTimer = null;
function openLiveScreen() {
  showScreen('live');
  refreshLiveScreen();
}
async function refreshLiveScreen() {
  loadLiveEligibility().catch(() => {});
  loadActiveLives().catch(() => {});
}
async function loadLiveEligibility() {
  try {
    const data = await api('/live/eligibility');
    liveEligibility = {
      followers: data.followers != null ? data.followers
        : (data.followersCount || 0),
      required: data.required || 1000,
      eligible: !!data.eligible,
    };
  } catch (e) {
    if (e.status === 401) throw e;
    liveEligibility = null;
  }
  renderLiveEligibility();
}
function renderLiveEligibility() {
  const label = $('live-progress-label');
  const bar = $('live-progress-bar');
  const note = $('live-eligibility-note');
  const btn = $('btn-start-live');
  if (!liveEligibility) {
    label.textContent = 'Pa ka verifye abòne w yo kounye a.';
    bar.style.width = '0%';
    note.textContent = 'Verifye koneksyon w epi peze ↻ anlè a.';
    btn.disabled = true;
    return;
  }
  const { followers, required, eligible } = liveEligibility;
  label.textContent = followers + ' / ' + required + ' abòne pou live NEVIATALK';
  bar.style.width = Math.min(100, Math.round(followers * 100 / required)) + '%';
  if (eligible) {
    note.textContent = '✅ Ou ka fè live sou NEVIATALK ! Ekri yon tit epi peze « Kòmanse live ».';
    btn.disabled = false;
    btn.textContent = '🔴 Kòmanse live';
  } else {
    note.textContent = 'Ou bezwen ' + required + ' abòne pou w fè live dirèkteman ' +
      'sou NEVIATALK. Ou manke ' + Math.max(0, required - followers) +
      ' abòne. Antretan, ou ka fè live sou YouTube/Facebook epi pataje lyen an isit la.';
    btn.disabled = true;
    btn.textContent = '🔴 Kòmanse live (' + required + ' abòne obligatwa)';
  }
}
function liveHostPhone(live) {
  return live.hostPhone || live.phone || live.createdBy ||
    (live.host && live.host.phone) || null;
}
function liveHostName(live) {
  return personName(live.name || live.hostName ||
    (live.host && live.host.name) ||
    (liveHostPhone(live) ? contactName(liveHostPhone(live)) : ''));
}
async function loadActiveLives() {
  try {
    const data = await api('/live/active');
    activeLives = data.lives || data.active || data.list || [];
  } catch (e) {
    if (e.status === 401) throw e;
    activeLives = [];
  }
  renderActiveLives();
}
function renderActiveLives() {
  const list = $('live-active-list');
  if (!list) return;
  list.innerHTML = '';
  for (const live of activeLives) {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.setAttribute('role', 'button');
    const platform = live.platform || 'neviatalk';
    const platformLabel = platform === 'youtube' ? 'YouTube'
      : platform === 'facebook' ? 'Facebook' : 'NEVIATALK';
    row.innerHTML =
      '<span class="avatar-wrap"><span class="avatar">' +
      avatarInner({ name: liveHostName(live), avatar: live.avatar ||
        (live.host && live.host.avatar) }) + '</span></span>' +
      '<span class="contact-main"><span class="contact-name">' +
      escapeHtml(live.title || 'Live') + '</span>' +
      '<div class="contact-status">🔴 ' + escapeHtml(liveHostName(live)) +
      ' · ' + platformLabel +
      (live.viewerCount != null ? ' · ' + live.viewerCount + ' espektatè' : '') +
      '</div></span><span class="live-row-badge">LIVE</span>';
    const btn = document.createElement('button');
    btn.className = 'follow-btn-small';
    const mine = isMyPhone(liveHostPhone(live));
    btn.textContent = mine ? 'Pa w' : (platform === 'neviatalk' ? 'Gade' : 'Ouvri');
    btn.disabled = mine;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (platform === 'neviatalk') joinLive(live);
      else if (live.link) window.open(live.link, '_system');
    });
    row.appendChild(btn);
    row.addEventListener('click', () => {
      if (!mine && platform === 'neviatalk') joinLive(live);
      else if (!mine && live.link) window.open(live.link, '_system');
    });
    list.appendChild(row);
  }
  $('live-active-empty').classList.toggle('hidden', activeLives.length > 0);
}
function showLiveOverlay(title, status, actionLabel) {
  $('live-screen-title').textContent = '🔴 ' + title;
  $('live-screen-status').textContent = status;
  $('live-screen-action-label').textContent = actionLabel;
  $('live-screen').classList.remove('hidden');
}
function updateLiveHostStatus() {
  if (!liveSession || liveSession.role !== 'host') return;
  $('live-screen-status').textContent =
    liveSession.peers.size + ' espektatè · maksimòm ' + LIVE_MAX_VIEWERS +
    ' espektatè';
}
async function startLive() {
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  if (!liveEligibility || !liveEligibility.eligible) {
    return toast('Ou bezwen 1000 abòne pou live NEVIATALK.');
  }
  const title = $('live-title').value.trim() || 'Live mwen';
  let stream;
  try { stream = await getLocalStream(true); }
  catch {
    return toast('Kamera/mikwo a pa disponib. Bay app la pèmisyon yo pou live la.');
  }
  const btn = $('btn-start-live');
  btn.disabled = true; btn.textContent = 'Ap kòmanse live la…';
  try {
    const data = await api('/live/start', {
      method: 'POST', body: { title, platform: 'neviatalk' },
    });
    const live = data.live || data;
    liveSession = {
      role: 'host', id: live.id, title: live.title || title,
      stream, peers: new Map(), pc: null, hostPhone: state.me.phone,
      iceQueue: [],
    };
    const video = $('live-video');
    video.muted = true;
    video.srcObject = stream;
    showLiveOverlay(liveSession.title, '', 'Fini live la');
    updateLiveHostStatus();
    toast('Ou an live 🔴 Abòne w yo ap resevwa anons la.');
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    toast(e.message);
  }
  btn.disabled = !(liveEligibility && liveEligibility.eligible);
  renderLiveEligibility();
}
async function joinLive(live) {
  if (groupCallBusy()) return toast('Ou deja nan yon apèl oswa yon live.');
  const hostPhone = liveHostPhone(live);
  liveSession = {
    role: 'viewer', id: live.id, title: live.title || 'Live',
    stream: null, peers: new Map(), pc: null, hostPhone, iceQueue: [],
  };
  try {
    const data = await api('/live/' + encodeURIComponent(live.id) + '/join',
      { method: 'POST' });
    const video = $('live-video');
    video.muted = false;
    video.srcObject = null;
    showLiveOverlay(liveSession.title,
      'Ap konekte ak live ' + liveHostName(live) + '…' +
      (data.viewerCount != null ? ' · ' + data.viewerCount + ' espektatè' : ''),
      'Kite live la');
    if (hostPhone) {
      sendWs({ kind: 'live-signal', liveId: live.id, to: hostPhone,
        signal: { type: 'join' } });
    }
  } catch (e) {
    cleanupLiveLocal();
    toast(e.message);
  }
}
function createLiveHostPeer(viewerPhone) {
  let peer = liveSession.peers.get(viewerPhone);
  if (peer) return peer;
  const pc = new RTCPeerConnection(RTC_CONFIG);
  peer = { pc, iceQueue: [] };
  liveSession.peers.set(viewerPhone, peer);
  if (liveSession.stream) {
    liveSession.stream.getTracks()
      .forEach((t) => pc.addTrack(t, liveSession.stream));
  }
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      sendWs({ kind: 'live-signal', liveId: liveSession.id, to: viewerPhone,
        signal: { type: 'ice', candidate: e.candidate.toJSON() } });
    }
  };
  pc.onconnectionstatechange = () => {
    if (!liveSession || liveSession.peers.get(viewerPhone) !== peer) return;
    if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) {
      try { pc.close(); } catch {}
      liveSession.peers.delete(viewerPhone);
      updateLiveHostStatus();
    }
  };
  updateLiveHostStatus();
  return peer;
}
async function flushLiveIce(peer) {
  for (const candidate of peer.iceQueue) {
    try { await peer.pc.addIceCandidate(candidate); } catch {}
  }
  peer.iceQueue = [];
}
async function handleLiveSignal(msg) {
  const signal = msg.signal || msg.data;
  const from = msg.from;
  if (!signal || !signal.type || !from || isMyPhone(from)) return;
  if (!liveSession || String(liveSession.id) !== String(msg.liveId)) return;
  if (liveSession.role === 'host') {
    if (signal.type === 'join') {
      if (!liveSession.peers.has(from) &&
          liveSession.peers.size >= LIVE_MAX_VIEWERS) {
        sendWs({ kind: 'live-signal', liveId: liveSession.id, to: from,
          signal: { type: 'full' } });
        return toast('Live la plen (maksimòm ' + LIVE_MAX_VIEWERS + ' espektatè).');
      }
      const alreadyPeer = liveSession.peers.has(from);
      const peer = createLiveHostPeer(from);
      if (alreadyPeer && peer.pc.signalingState !== 'stable') return;
      try {
        const offer = await peer.pc.createOffer();
        await peer.pc.setLocalDescription(offer);
        sendWs({ kind: 'live-signal', liveId: liveSession.id, to: from,
          signal: { type: 'offer', sdp: peer.pc.localDescription } });
      } catch {}
      toast(contactName(from) + ' antre nan live la 🔴');
    } else if (signal.type === 'answer') {
      const peer = liveSession.peers.get(from);
      if (peer) {
        try {
          await peer.pc.setRemoteDescription(signal.sdp);
          await flushLiveIce(peer);
        } catch {}
      }
    } else if (signal.type === 'ice') {
      const peer = liveSession.peers.get(from) || createLiveHostPeer(from);
      if (peer.pc.remoteDescription) {
        try { await peer.pc.addIceCandidate(signal.candidate); } catch {}
      } else peer.iceQueue.push(signal.candidate);
    } else if (signal.type === 'leave') {
      const peer = liveSession.peers.get(from);
      if (peer) {
        try { peer.pc.close(); } catch {}
        liveSession.peers.delete(from);
        updateLiveHostStatus();
      }
    }
    return;
  }
  // Espektatè
  if (signal.type === 'offer') {
    if (!liveSession.pc) {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      liveSession.pc = pc;
      pc.onicecandidate = (e) => {
        if (e.candidate && liveSession && liveSession.hostPhone) {
          sendWs({ kind: 'live-signal', liveId: liveSession.id,
            to: liveSession.hostPhone,
            signal: { type: 'ice', candidate: e.candidate.toJSON() } });
        }
      };
      pc.ontrack = (e) => {
        $('live-video').srcObject = e.streams[0];
        $('live-screen-status').textContent =
          '🔴 An dirèk — ' + liveSession.title;
      };
    }
    try {
      await liveSession.pc.setRemoteDescription(signal.sdp);
      await flushLiveIce(liveSession);
      const answer = await liveSession.pc.createAnswer();
      await liveSession.pc.setLocalDescription(answer);
      sendWs({ kind: 'live-signal', liveId: liveSession.id,
        to: liveSession.hostPhone,
        signal: { type: 'answer', sdp: liveSession.pc.localDescription } });
    } catch {}
  } else if (signal.type === 'ice') {
    if (liveSession.pc && liveSession.pc.remoteDescription) {
      try { await liveSession.pc.addIceCandidate(signal.candidate); } catch {}
    } else liveSession.iceQueue.push(signal.candidate);
  } else if (signal.type === 'full') {
    toast('Live la plen (maksimòm ' + LIVE_MAX_VIEWERS + ' espektatè).');
    endLiveSession(true);
  } else if (signal.type === 'ended') {
    toast('Live la fini.');
    cleanupLiveLocal();
    if (!$('screen-live').classList.contains('hidden')) loadActiveLives().catch(() => {});
  }
}
function cleanupLiveLocal() {
  $('live-screen').classList.add('hidden');
  $('live-video').srcObject = null;
  if (!liveSession) return;
  for (const peer of liveSession.peers.values()) {
    try { peer.pc.close(); } catch {}
  }
  if (liveSession.pc) { try { liveSession.pc.close(); } catch {} }
  if (liveSession.stream) {
    liveSession.stream.getTracks().forEach((t) => t.stop());
  }
  liveSession = null;
}
function endLiveSession(notify = true) {
  if (!liveSession) { cleanupLiveLocal(); return; }
  const session = liveSession;
  if (notify && session.id) {
    if (session.role === 'host') {
      for (const viewerPhone of session.peers.keys()) {
        sendWs({ kind: 'live-signal', liveId: session.id, to: viewerPhone,
          signal: { type: 'ended' } });
      }
      api('/live/' + encodeURIComponent(session.id) + '/end',
        { method: 'POST' }).catch(() => {});
    } else {
      if (session.hostPhone) {
        sendWs({ kind: 'live-signal', liveId: session.id,
          to: session.hostPhone, signal: { type: 'leave' } });
      }
      api('/live/' + encodeURIComponent(session.id) + '/join',
        { method: 'DELETE' }).catch(() => {});
    }
  }
  cleanupLiveLocal();
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
    loadLiveEligibility().catch(() => {});
  }
}
$('btn-live-end').addEventListener('click', () => {
  const wasHost = liveSession && liveSession.role === 'host';
  endLiveSession(true);
  toast(wasHost ? 'Live la fini.' : 'Ou kite live la.');
});
$('btn-start-live').addEventListener('click', startLive);
$('btn-back-live').addEventListener('click', () => switchTab('diskisyon'));
$('btn-refresh-live').addEventListener('click', refreshLiveScreen);
$('menu-live').addEventListener('click', openLiveScreen);
$('btn-open-live-estati').addEventListener('click', openLiveScreen);
$('btn-open-live-settings').addEventListener('click', openLiveScreen);
function handleLiveStarted(msg) {
  const live = msg.live || msg;
  if (isMyPhone(liveHostPhone(live))) return;
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
  }
  // Pa deranje moun nan pandan yon apèl / live
  if (groupCallBusy()) return;
  const banner = $('live-banner');
  banner.textContent = '🔴 ' + liveHostName(live) + ' ap fè live : ' +
    (live.title || 'Live') + ' — peze pou w gade';
  banner.classList.remove('hidden');
  clearTimeout(liveBannerTimer);
  liveBannerTimer = setTimeout(() => banner.classList.add('hidden'), 10000);
}
$('live-banner').addEventListener('click', () => {
  $('live-banner').classList.add('hidden');
  openLiveScreen();
});
function handleLiveEnded(msg) {
  const liveId = msg.liveId || (msg.live && msg.live.id) || msg.id;
  $('live-banner').classList.add('hidden');
  if (liveSession && liveSession.role === 'viewer' &&
      String(liveSession.id) === String(liveId)) {
    toast('Live la fini.');
    cleanupLiveLocal();
  }
  if (!$('screen-live').classList.contains('hidden')) {
    loadActiveLives().catch(() => {});
  }
}

/* ---- Live YouTube / Facebook : lyen + anons (streaming la fèt la-bas) ---- */
function liveLinkKey(platform) {
  return platform === 'youtube' ? 'live_youtube_link' : 'live_facebook_link';
}
function getLiveLink(platform) {
  return store.get(liveLinkKey(platform), '') || '';
}
function validateLiveLink(platform, url) {
  let parsed;
  try { parsed = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(parsed.protocol)) return false;
  const host = parsed.hostname.toLowerCase();
  if (platform === 'youtube') {
    return host === 'youtu.be' || host.endsWith('youtube.com');
  }
  return host === 'fb.watch' || host.endsWith('facebook.com');
}
function readLiveLinkInput(platform) {
  const input = $(platform === 'youtube' ? 'set-live-youtube' : 'set-live-facebook');
  const fromInput = input ? input.value.trim() : '';
  return fromInput || getLiveLink(platform);
}
$('btn-save-live-links').addEventListener('click', () => {
  const youtube = $('set-live-youtube').value.trim();
  const facebook = $('set-live-facebook').value.trim();
  if (youtube && !validateLiveLink('youtube', youtube)) {
    return toast('Lyen YouTube la pa valab (egzanp : https://youtube.com/live/…).');
  }
  if (facebook && !validateLiveLink('facebook', facebook)) {
    return toast('Lyen Facebook la pa valab (egzanp : https://facebook.com/…/videos/…).');
  }
  store.set('live_youtube_link', youtube);
  store.set('live_facebook_link', facebook);
  toast('Lyen live yo anrejistre ✅');
});
async function shareExternalLive(platform) {
  const label = platform === 'youtube' ? 'YouTube' : 'Facebook';
  const link = readLiveLinkInput(platform);
  if (!link) {
    toast('Mete lyen live ' + label + ' ou a anvan (Anviwònman → 🔴 Live YouTube/Facebook).');
    if ($('screen-settings').classList.contains('hidden')) openSettings('live');
    return;
  }
  if (!validateLiveLink(platform, link)) {
    return toast('Lyen ' + label + ' la pa valab. Verifye l nan Anviwònman.');
  }
  store.set(liveLinkKey(platform), link);
  const text = '🔴 Mwen an live sou ' + label + ' kounye a ! Vin gade : ' + link;
  let shared = [];
  // 1) Anons sou sèvè a (live ekstèn)
  try {
    await api('/live/start', {
      method: 'POST',
      body: { title: 'Live mwen sou ' + label, platform, link },
    });
    shared.push('anons live');
  } catch {}
  // 2) Piblikasyon nan chèn mwen an (si m genyen)
  try {
    await loadChannels();
    const mine = (state.channels || []).find((c) => channelIsMine(c));
    if (mine) {
      await api('/channels/' + encodeURIComponent(mine.id) + '/posts', {
        method: 'POST', body: { type: 'text', content: text },
      });
      shared.push('chèn ou a');
    }
  } catch {}
  // 3) Estati tèks ak lyen an
  try {
    await api('/status', { method: 'POST', body: { type: 'text', content: text } });
    shared.push('estati w');
    loadStatuses().catch(() => {});
  } catch {}
  if (shared.length) {
    toast('Live ' + label + ' ou a pataje (' + shared.join(' + ') +
      ') ✅ Kòmanse live la nan app ' + label + ' la.');
  } else {
    toast('Pa ka pataje live la kounye a. Verifye koneksyon w.');
  }
}
$('btn-share-live-youtube').addEventListener('click', () => shareExternalLive('youtube'));
$('btn-share-live-facebook').addEventListener('click', () => shareExternalLive('facebook'));
$('btn-live-share-youtube').addEventListener('click', () => shareExternalLive('youtube'));
$('btn-live-share-facebook').addEventListener('click', () => shareExternalLive('facebook'));
$('btn-live-links-settings').addEventListener('click', () => openSettings('live'));

/* ---- Anviwònman 1.7.0 : rafrechi libele yo ---- */
function updateSettings170() {
  const ringLabel = $('ringtone-default-label');
  if (ringLabel) {
    ringLabel.textContent = 'Sonri pa defo : ' +
      ringtoneChoiceLabel(getRingtoneChoice(null));
  }
  const lockLabel = $('lock-settings-label');
  if (lockLabel) {
    const count = getLockedChats().length;
    lockLabel.textContent = hasLockPin()
      ? 'PIN aktif · ' + count + ' konvèsasyon verouye (sou telefòn sa a sèlman).'
      : 'Ou poko mete PIN.';
  }
  const setPinBtn = $('btn-lock-set-pin');
  if (setPinBtn) {
    setPinBtn.textContent = hasLockPin() ? '🔒 Chanje PIN' : '🔒 Mete PIN';
  }
  const removePinBtn = $('btn-lock-remove-pin');
  if (removePinBtn) removePinBtn.classList.toggle('hidden', !hasLockPin());
  const youtubeInput = $('set-live-youtube');
  if (youtubeInput && document.activeElement !== youtubeInput) {
    youtubeInput.value = getLiveLink('youtube');
  }
  const facebookInput = $('set-live-facebook');
  if (facebookInput && document.activeElement !== facebookInput) {
    facebookInput.value = getLiveLink('facebook');
  }
}
