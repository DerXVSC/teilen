/* Teilo – App-Logik */
{
'use strict';
const L = window.Lib;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const fmt = L.fmt;
const LS = {
  get(k, d) { try { const v = localStorage.getItem('teilen.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('teilen.' + k, JSON.stringify(v)); } catch (e) {} },
};
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const pDate = (s) => { const [y, m, d] = String(s || today()).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const fDate = (s) => { const d = pDate(s); return d.getDate() + '. ' + MONTHS[d.getMonth()].slice(0, 3) + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
const parseMoney = (v) => { const s = String(v || '').trim(); if (!s) return 0; const c = L.toCents(s.replace(/[^\d,.\-]/g, '')); return isNaN(c) ? (isNaN(parseFloat(s.replace(',', '.'))) ? 0 : Math.round(parseFloat(s.replace(',', '.')) * 100)) : c; };
const moneyIn = (c) => (c ? (c / 100).toFixed(2).replace('.', ',') : '');

/* ---------- Icons ---------- */
const P = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r=".8"/><circle cx="3.5" cy="12" r=".8"/><circle cx="3.5" cy="18" r=".8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pay: '<path d="M4 12h13"/><path d="m13 7 5 5-5 5"/><path d="M4 5v14"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  send: '<path d="m4 12 16-8-6 16-2-7z"/>',
  dl: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const ic = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';
const CATS = [
  { id: 'food', name: 'Lebensmittel', p: '<path d="M3 5h2l2.2 10.5h10.6L20 8H6.4"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>' },
  { id: 'resto', name: 'Essen gehen', p: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2.5 5-2.5 8H17v10"/>' },
  { id: 'drug', name: 'Drogerie', p: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>' },
  { id: 'home', name: 'Haushalt', p: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>' },
  { id: 'fun', name: 'Freizeit', p: '<path d="M4 8V6h16v2a2 2 0 0 0 0 4v2a2 2 0 0 0 0 4v0H4v-2a2 2 0 0 0 0-4V12a2 2 0 0 0 0-4z"/>' },
  { id: 'travel', name: 'Unterwegs', p: '<path d="M5 16V9l2-4h10l2 4v7"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="12.5" r=".8"/><circle cx="16.5" cy="12.5" r=".8"/>' },
  { id: 'other', name: 'Sonstiges', p: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6"/>' },
];
const cat = (id) => CATS.find((c) => c.id === id) || CATS[CATS.length - 1];
const catIc = (id) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + cat(id).p + '</svg>';
const COLORS = ['#5b8cff', '#ff7ab6', '#1fd17a', '#ffb340', '#b48cff', '#3fd0e0', '#ff7a45', '#c9d63f'];

/* ---------- Zustand ---------- */
const CORE = {
  dominik: { id: 'dominik', name: 'Dominik', color: '#5b8cff', core: true, order: 0 },
  juliette: { id: 'juliette', name: 'Juliette', color: '#ff7ab6', core: true, order: 1 },
};
const S = {
  tab: 'home', bills: {}, payments: {}, peopleDocs: {}, me: LS.get('me', null),
  theme: LS.get('theme', 'auto'), q: '', filter: 'all', sync: 'local', cloudReady: false, canWrite: true,
};
const mirror = LS.get('data', { bills: {}, payments: {}, people: {} });
S.bills = mirror.bills || {}; S.payments = mirror.payments || {}; S.peopleDocs = mirror.people || {};

function people() {
  const m = {};
  for (const id in CORE) m[id] = Object.assign({}, CORE[id]);
  for (const id in S.peopleDocs) { const d = S.peopleDocs[id]; if (!d) continue; m[id] = Object.assign({}, m[id] || {}, d, { id }); }
  return Object.values(m).filter((p) => !p.deleted || p.core).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || String(a.name).localeCompare(b.name));
}
const person = (id) => people().find((p) => p.id === id) || { id, name: 'Unbekannt', color: '#888' };
const pname = (id) => person(id).name || 'Unbekannt';
const me = () => S.me || 'dominik';
const partner = () => (me() === 'dominik' ? 'juliette' : (me() === 'juliette' ? 'dominik' : 'dominik'));
const initials = (n) => String(n || '?').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const av = (id, size) => { const p = person(id); return '<span class="av" style="background:' + esc(p.color) + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') + '">' + esc(initials(p.name)) + '</span>'; };
const billsArr = () => Object.values(S.bills).filter((b) => b && !b.deleted).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
const paysArr = () => Object.values(S.payments).filter((p) => p && !p.deleted).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
const ledger = () => L.ledger(billsArr(), paysArr());
const nameIs = (x) => (x === me() ? 'Du' : pname(x));
const paidBy = (x) => (x === me() ? 'Du hast bezahlt' : pname(x) + ' hat bezahlt');

/* ---------- Theme ---------- */
function applyTheme() {
  let mode = S.theme;
  if (mode === 'auto') {
    const vt = document.documentElement.getAttribute('data-theme');
    mode = vt === 'light' || vt === 'dark' ? vt : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  }
  document.documentElement.classList.toggle('lt', mode === 'light');
  const m = $('meta[name=theme-color]'); if (m) m.content = mode === 'light' ? '#ffffff' : '#16181d';
}
applyTheme();
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme); } catch (e) {}
const themeObs = new MutationObserver(applyTheme);
themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Speicher / Sync ---------- */
let db = null;
const COLS = ['bills', 'payments', 'people'];
const key = (col) => (col === 'people' ? 'peopleDocs' : col);
function saveMirror() { LS.set('data', { bills: S.bills, payments: S.payments, people: S.peopleDocs }); }

async function put(col, id, data) {
  const clean = JSON.parse(JSON.stringify(data));
  delete clean._local;
  clean.updatedAt = Date.now();
  clean.updatedBy = me();
  S[key(col)][id] = Object.assign({}, clean, db ? {} : { _local: true });
  saveMirror(); render();
  if (!db) return true;
  try { await Promise.race([db.collection(col).doc(id).set(clean), new Promise((r) => setTimeout(r, 2500))]); return true; }
  catch (e) {
    if (e && e.code === 'invalid_argument') { S.canWrite = false; toast('Keine Schreibrechte – bitte Zugriff als „Mitwirkende/r“ anfragen.'); }
    else if (e && e.code === 'quota_exceeded') toast('Speicher voll – bitte alte Rechnungen löschen.');
    else { S[key(col)][id]._local = true; saveMirror(); toast('Offline gespeichert – wird später synchronisiert.'); }
    return false;
  }
}
async function hardDelete(col, id) {
  delete S[key(col)][id]; saveMirror(); render();
  if (db) try { await db.collection(col).doc(id).delete(); } catch (e) {}
}

async function pushLocal() {
  if (!db) return;
  for (const col of COLS) {
    const m = S[key(col)];
    for (const id in m) {
      if (m[id] && m[id]._local) {
        const d = Object.assign({}, m[id]); delete d._local;
        try { await db.collection(col).doc(id).set(d); m[id] = d; } catch (e) { break; }
      }
    }
  }
  saveMirror();
}

const IS_ART = !!(window.claude && window.claude.use);
const APP_VERSION = '1.7.1';
let UPD = null; // neuere Version vom Server, falls vorhanden
async function checkUpdate(manual) {
  if (IS_ART) return false;
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const j = await r.json();
    UPD = j.v && j.v !== APP_VERSION ? j.v : null;
  } catch (e) { if (manual) toast('Keine Verbindung – Update-Suche später nochmal versuchen.'); return false; }
  showUpdateBar();
  if (manual && !UPD) toast('Du hast die neueste Version (' + APP_VERSION + ').');
  if (S.tab === 'more') render();
  return !!UPD;
}
function showUpdateBar() {
  let b = document.getElementById('updBar');
  if (!UPD) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('div'); b.id = 'updBar';
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:520px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:var(--s1);color:var(--ink);border:1px solid var(--line);box-shadow:var(--shadow);font-size:15px';
    b.innerHTML = '<span style="flex:1">Update verfügbar (' + esc(UPD) + ')</span><button class="btn" style="flex:0 0 auto;min-height:40px;padding:0 14px">Jetzt laden</button>';
    b.querySelector('button').onclick = doUpdate;
    document.body.append(b);
  }
}
async function doUpdate() {
  toast('Update wird geladen …');
  try {
    // GitHub Pages lässt Dateien ~10 Min. im Browser-Cache – daher ausdrücklich neu vom Server holen
    const files = ['./', 'index.html', 'app.js', 'lib.js', 'config.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
    await Promise.all(files.map((f) => fetch(f, { cache: 'reload' }).catch(() => {})));
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => k !== 'teilen-share').map((k) => caches.delete(k)));
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await reg.update().catch(() => {});
  } catch (e) {}
  location.reload();
}
async function initCloud() { return IS_ART ? initArtifact() : initFirebase(); }
async function initArtifact() {
  const c = window.claude;
  setSync('wait');
  let user = null;
  try { user = await c.use('user'); } catch (e) {}
  if (user && !S.me) {
    try { const own = await user.isOwner(); S.me = own ? 'dominik' : 'juliette'; LS.set('me', S.me); render(); } catch (e) {}
  }
  if (user) { try { const w = await user.can('data.write'); if (w === false) S.canWrite = false; } catch (e) {} }
  try { db = await c.use('db'); } catch (e) { db = null; }
  if (!db) { setSync('local'); return; }
  subscribeAll();
}

/* ---------- Firebase (eigenständige Version) ---------- */
const FB = { cfg: LS.get('fbcfg', window.FIREBASE_CONFIG || null), house: LS.get('house', null) };
const FBV = '10.12.2';
function b64e(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
function randCode() { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, (x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); }
function parseConfig(t) {
  const o = {}; let m; const re = /(\w+)\s*["']?\s*:\s*["']([^"']+)["']/g;
  while ((m = re.exec(String(t || '')))) o[m[1]] = m[2];
  return o.apiKey && o.projectId && o.appId ? { apiKey: o.apiKey, authDomain: o.authDomain || o.projectId + '.firebaseapp.com', projectId: o.projectId, storageBucket: o.storageBucket || '', messagingSenderId: o.messagingSenderId || '', appId: o.appId } : null;
}
function inviteLink() { return location.origin + location.pathname + '?join=' + b64e({ c: FB.cfg, h: FB.house }); }
let joined = false;
function handleJoin() {
  try {
    const q = new URLSearchParams(location.search).get('join');
    if (!q) return;
    const j = b64d(q);
    if (j && j.c && j.c.apiKey && j.h) { FB.cfg = j.c; FB.house = j.h; LS.set('fbcfg', j.c); LS.set('house', j.h); joined = true; }
    history.replaceState(null, '', location.pathname);
  } catch (e) { console.warn('Einladungslink ungültig', e); }
}
// Feste gemeinsame Gruppe (Dominiks Wahl): jede Installation ist ohne Einladungslink verbunden.
const FIXED_HOUSE = 'teilo4ny8qdhbd22q479xqrjdh';
async function initFirebase() {
  handleJoin();
  if (joined) LS.set('fixedDone', true);
  if (FB.cfg && FB.cfg.projectId === 'freshpentry' && FB.house !== FIXED_HOUSE && !LS.get('fixedDone', false)) {
    // Bisher auf diesem Gerät angelegte Daten in die feste Gruppe mitnehmen
    LS.set('migrate', { bills: S.bills, payments: S.payments, people: S.peopleDocs });
    FB.house = FIXED_HOUSE; LS.set('house', FIXED_HOUSE);
  }
  LS.set('fixedDone', true);
  if (!S.me) setTimeout(askWho, 300);
  if (!FB.cfg) { setSync('local'); return; }
  if (!FB.house) { FB.house = randCode(); LS.set('house', FB.house); }
  setSync('wait');
  try {
    for (const m of ['app', 'firestore']) if (!(window.firebase && (m === 'app' || firebase[m]))) await loadScript('https://www.gstatic.com/firebasejs/' + FBV + '/firebase-' + m + '-compat.js');
    if (!firebase.apps.length) firebase.initializeApp(FB.cfg);
    const fs = firebase.firestore();
    if (LS.get('fbemu', null)) { try { fs.useEmulator('localhost', LS.get('fbemu')); } catch (e) {} }
    try { await fs.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
    const root = fs.collection('teilen').doc(FB.house);
    db = { collection: (c) => root.collection(c) };
    subscribeAll();
    const mig = LS.get('migrate', null);
    if (mig) {
      // Rechnungen, die vor dem Beitreten auf diesem Gerät angelegt wurden, in die gemeinsame Gruppe übernehmen
      try { localStorage.removeItem('teilen.migrate'); } catch (e) {}
      for (const c of ['bills', 'payments', 'people']) for (const id in (mig[c] || {})) { const o = Object.assign({}, mig[c][id]); delete o._local; put(c, id, o).catch(() => {}); }
      joined = true;
    }
    if (joined) toast('Verbunden – ihr teilt jetzt dieselben Rechnungen');
  } catch (e) { console.error(e); setSync(navigator.onLine ? 'off' : 'slow'); if (navigator.onLine) toast('Sync nicht erreichbar – Daten bleiben auf dem Gerät.'); }
}
function askWho() {
  if (sheetOpen() || S.me) return;
  openSheet('<div class="grab"></div><div class="sh-b"><h3 style="margin:6px 0 6px;font-size:22px">Wer bist du?</h3><p class="muted" style="margin:0 0 16px">Damit die App weiß, wem was gehört. Später änderbar unter „Mehr“.</p><div class="menu">' +
    people().filter((p) => p.core).map((p) => '<button class="btn" data-whoami="' + esc(p.id) + '">' + av(p.id, 36) + '<span>' + esc(p.name) + '</span></button>').join('') + '</div></div>', { name: 'who' });
}

function subscribeAll() {
  const got = {};
  const timer = setTimeout(() => { if (!S.cloudReady) setSync('slow'); }, 10000);
  for (const col of COLS) {
    const onNext = (snap) => {
      const local = S[key(col)];
      const next = {};
      for (const d of snap.docs) next[d.id] = Object.assign({}, d.data(), d.metadata && d.metadata.hasPendingWrites ? { _local: true } : {});
      // Noch nicht hochgeladene lokale Einträge behalten
      for (const id in local) if (local[id] && local[id]._local && !next[id]) next[id] = local[id];
      if (snap.metadata.fromCache && !snap.docs.length && Object.keys(local).length) return; // leeren Cache nicht übernehmen
      S[key(col)] = next;
      if (!snap.metadata.fromCache) {
        got[col] = true;
        if (COLS.every((x) => got[x])) {
          clearTimeout(timer);
          if (!S.cloudReady) { S.cloudReady = true; pushLocal(); }
          setSync('on');
        }
      }
      else if (S.cloudReady && !IS_ART) setSync('slow');
      saveMirror(); render(true);
    };
    const onErr = (err) => { console.error('SNAPERR', err && err.message); clearTimeout(timer); setSync('off'); };
    if (IS_ART) db.collection(col).onSnapshot(onNext, onErr);
    else db.collection(col).onSnapshot({ includeMetadataChanges: true }, onNext, onErr);
  }
}
function setSync(s) { S.sync = s; const el = $('#syncPill'); if (el) el.outerHTML = syncPill(); }
function syncPill() {
  const map = { on: ['on', 'Live'], wait: ['wait', 'Verbinde …'], slow: ['wait', 'Offline?'], off: ['off', 'Getrennt'], local: ['', 'Nur lokal'] };
  const [c, t] = map[S.sync] || map.local;
  return '<button class="sync" id="syncPill" data-act="syncinfo"><span class="dot ' + c + '"></span>' + t + '</button>';
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button id="undoBtn">Rückgängig</button>' : '');
  t.classList.add('show');
  if (undo) $('#undoBtn').onclick = () => { undo(); t.classList.remove('show'); };
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), undo ? 6000 : 3200);
}

/* ---------- Rendering ---------- */
function render(fromSnap) {
  if (fromSnap && sheetOpen() && $('.sheet.show [data-live]')) refreshLiveSheet();
  const app = $('#app');
  const y = window.scrollY;
  const fn = { home: vHome, bills: vBills, pays: vPays, more: vMore }[S.tab] || vHome;
  const focused = document.activeElement && app.contains(document.activeElement) ? document.activeElement.id : null;
  app.innerHTML = fn();
  if (focused && $('#' + focused)) { const f = $('#' + focused); f.focus(); if (f.setSelectionRange && f.value != null) { const n = f.value.length; try { f.setSelectionRange(n, n); } catch (e) {} } }
  window.scrollTo(0, y);
  if (S.tab === 'home') drawChart();
  renderTabs();
  try { mzCheck(); } catch (e) { console.warn('mz', e); }
}
function renderTabs() {
  const t = [['home', 'Übersicht', 'home'], ['bills', 'Rechnungen', 'list'], ['+', '', 'plus'], ['pays', 'Zahlungen', 'pay'], ['more', 'Mehr', 'more']];
  const open = openPaymentsForMe().length;
  $('#tabs').innerHTML = t.map(([id, n, i]) => id === '+'
    ? '<div><button class="fab" data-act="add" aria-label="Rechnung hinzufügen">' + ic('plus') + '</button></div>'
    : '<button class="tab' + (S.tab === id ? ' on' : '') + '" data-tab="' + id + '">' + ic(i) + '<span>' + n + (id === 'pays' && open ? ' •' : '') + '</span></button>').join('');
}

function header(title) {
  return '<div class="top"><h1>' + esc(title) + '</h1>' + syncPill() + '</div>';
}

function openPaymentsForMe() { return paysArr().filter((p) => p.to === me() && p.status !== 'confirmed'); }

function vHome() {
  const Lg = ledger();
  const other = partner();
  const v = L.owes(Lg, other, me()); // >0: Partner schuldet mir
  const bills = billsArr();
  let h = header('Hallo ' + pname(me()));
  if (!S.canWrite) h += '<div class="banner">Du kannst gerade nur lesen. Bitte Dominik, dich beim Teilen als „Mitwirkende/r“ einzuladen.</div>';
  h += '<section class="hero">';
  if (Math.abs(v) < 1) {
    h += '<div class="lbl">Zwischen dir und ' + esc(pname(other)) + '</div><div class="big">Ausgeglichen</div><div class="sub muted">Niemand schuldet etwas.</div>';
  } else if (v > 0) {
    h += '<div class="lbl">' + esc(pname(other)) + ' schuldet dir</div><div class="big">' + fmt(v) + '</div><div class="sub pos">Du bekommst Geld zurück</div>';
  } else {
    h += '<div class="lbl">Du schuldest ' + esc(pname(other)) + '</div><div class="big">' + fmt(-v) + '</div><div class="sub neg">Offen</div>';
  }
  h += '<div class="chart" id="chart"></div>';
  h += '<div class="btns">' + (Math.abs(v) >= 1 ? '<button class="btn" data-act="settle" data-with="' + esc(other) + '">' + ic('send') + (v < 0 ? 'Bezahlen' : 'Ausgleichen') + '</button>' : '') + '<button class="btn sec" data-act="add">' + ic('plus') + 'Rechnung</button></div>';
  h += '</section>';

  const pend = openPaymentsForMe();
  for (const p of pend.slice(0, 3)) {
    h += '<div class="alert">' + av(p.from) + '<div class="grow"><b>' + esc(pname(p.from)) + '</b> hat dir <b>' + fmt(p.amount) + '</b> geschickt<div class="it-s">' + esc(fDate(p.date)) + (p.note ? ' · ' + esc(p.note) : '') + '</div></div><button class="btn sm" data-act="confirm" data-id="' + esc(p.id) + '">Erhalten</button></div>';
  }

  // weitere offene Beträge (mit anderen Personen)
  const others = L.debts(Lg).filter((d) => !((d.from === me() && d.to === other) || (d.from === other && d.to === me())));
  if (others.length) {
    h += '<div class="sec-h"><h2>Weitere offene Beträge</h2></div><div class="card">' + others.map((d) =>
      '<div class="debt">' + av(d.from) + '<div class="it-main"><div class="it-t">' + esc(nameIs(d.from)) + ' → ' + esc(nameIs(d.to)) + '</div></div><div class="it-a">' + fmt(d.amount) + '</div><button class="btn sm sec" data-act="settle" data-from="' + esc(d.from) + '" data-to="' + esc(d.to) + '">Ausgleichen</button></div>').join('') + '</div>';
  }

  // Monat
  const now = new Date();
  const mk = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const cur = mk(now);
  const months = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: mk(d), n: MONTHS[d.getMonth()].slice(0, 3), sum: 0 }); }
  const byCat = {}; let myMonth = 0, monthTotal = 0;
  for (const b of bills) {
    const k = (b.date || '').slice(0, 7);
    const t = L.billTotal(b);
    const mm = months.find((m) => m.k === k); if (mm) mm.sum += t;
    if (k === cur) { monthTotal += t; byCat[b.category || 'other'] = (byCat[b.category || 'other'] || 0) + t; myMonth += (L.billShares(b).shares[me()] || 0); }
  }
  const max = Math.max(1, ...months.map((m) => m.sum));
  h += '<div class="sec-h"><h2>' + MONTHS[now.getMonth()] + '</h2></div><div class="card">';
  h += '<div class="kv"><span class="muted">Gesamt ausgegeben</span><b>' + fmt(monthTotal) + '</b></div><div class="kv"><span class="muted">Dein Anteil</span><b>' + fmt(myMonth) + '</b></div>';
  h += '<div class="bars">' + months.map((m) => '<div class="bar' + (m.k === cur ? ' cur' : '') + '" title="' + esc(fmt(m.sum)) + '"><i style="height:' + Math.max(4, Math.round((m.sum / max) * 86)) + 'px"></i><span>' + m.n + '</span></div>').join('') + '</div>';
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  if (cats.length) {
    const cm = cats[0][1];
    h += '<div class="cats" style="margin-top:16px">' + cats.map(([c, v]) => '<div class="cat-r"><span>' + esc(cat(c).name) + '</span><div class="tr"><i style="width:' + Math.max(3, Math.round((v / cm) * 100)) + '%"></i></div><b>' + fmt(v) + '</b></div>').join('') + '</div>';
  }
  h += '</div>';

  h += '<div class="sec-h"><h2>Letzte Rechnungen</h2>' + (bills.length > 5 ? '<button data-tab="bills">Alle</button>' : '') + '</div>';
  h += bills.length ? '<div class="list">' + bills.slice(0, 5).map(billRow).join('') + '</div>' : emptyState();
  return h;
}

function emptyState() {
  return '<div class="empty"><b>Noch keine Rechnungen</b>Scanne deinen ersten Kassenbon oder gib eine Rechnung von Hand ein.<div class="btns" style="justify-content:center"><button class="btn" data-act="scan">' + ic('cam') + 'Bon scannen</button></div></div>';
}

function billRow(b) {
  const s = L.billShares(b);
  const mine = s.shares[me()];
  const total = s.total;
  let sub = esc(fDate(b.date)) + ' · ' + esc(paidBy(b.payer));
  let right = '<div class="it-a">' + fmt(total) + '</div>';
  if (mine != null) {
    if (b.payer === me()) right += '<div class="it-s pos">+' + fmt(total - mine).replace('−', '') + '</div>';
    else right += '<div class="it-s neg">' + fmt(-mine) + '</div>';
  } else right += '<div class="it-s">nicht beteiligt</div>';
  return '<button class="item" data-act="open" data-id="' + esc(b.id) + '"><span class="ic">' + catIc(b.category) + '</span><span class="it-main"><div class="it-t">' + esc(b.title || 'Rechnung') + '</div><div class="it-s">' + sub + '</div></span><span class="it-r">' + right + '</span></button>';
}

function vBills() {
  let h = header('Rechnungen');
  h += '<input class="search" id="q" type="search" placeholder="Suchen (Laden, Artikel, Notiz)" value="' + esc(S.q) + '" autocomplete="off">';
  h += '<div class="chips">' + [['all', 'Alle'], ['mine', 'Von mir bezahlt'], ['theirs', 'Von anderen bezahlt']].concat(CATS.map((c) => [c.id, c.name])).map(([id, n]) => '<button class="chip' + (S.filter === id ? ' on' : '') + '" data-filter="' + id + '">' + esc(n) + '</button>').join('') + '</div>';
  const q = S.q.trim().toLowerCase();
  const list = billsArr().filter((b) => {
    if (S.filter === 'mine' && b.payer !== me()) return false;
    if (S.filter === 'theirs' && b.payer === me()) return false;
    if (!['all', 'mine', 'theirs'].includes(S.filter) && (b.category || 'other') !== S.filter) return false;
    if (!q) return true;
    return [b.title, b.note, pname(b.payer)].concat((b.items || []).map((i) => i.name)).join(' ').toLowerCase().includes(q);
  });
  if (!list.length) return h + (billsArr().length ? '<div class="empty"><b>Nichts gefunden</b>Andere Suche oder anderen Filter probieren.</div>' : emptyState());
  let last = '';
  const groups = {};
  list.forEach((b) => { const k = (b.date || '').slice(0, 7); (groups[k] = groups[k] || []).push(b); });
  for (const k of Object.keys(groups)) {
    const d = pDate(k + '-01');
    const sum = groups[k].reduce((a, b) => a + L.billTotal(b), 0);
    h += '<div class="month"><span>' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '</span><span>' + fmt(sum) + '</span></div><div class="list">' + groups[k].map(billRow).join('') + '</div>';
  }
  return h;
}

function vPays() {
  let h = header('Zahlungen');
  const Lg = ledger();
  const ds = L.debts(Lg);
  h += '<div class="sec-h"><h2>Offen</h2></div>';
  h += ds.length ? '<div class="card">' + ds.map((d) => '<div class="debt">' + av(d.from) + '<div class="it-main"><div class="it-t">' + esc(nameIs(d.from)) + ' → ' + esc(nameIs(d.to)) + '</div></div><div class="it-a">' + fmt(d.amount) + '</div><button class="btn sm' + (d.from === me() ? '' : ' sec') + '" data-act="settle" data-from="' + esc(d.from) + '" data-to="' + esc(d.to) + '">' + (d.from === me() ? 'Bezahlen' : 'Erhalten') + '</button></div>').join('') + '</div>'
    : '<div class="card muted">Alles ausgeglichen. 🎉</div>'.replace(' 🎉', '');
  const ps = paysArr();
  h += '<div class="sec-h"><h2>Verlauf</h2></div>';
  if (!ps.length) return h + '<div class="empty"><b>Noch keine Zahlungen</b>Wenn jemand Geld schickt, hier als „geschickt“ markieren. Die andere Person bestätigt den Erhalt.</div>';
  h += '<div class="list">' + ps.map((p) => {
    const st = p.status === 'confirmed' ? '<span class="st ok">Erhalten</span>' : '<span class="st w">Geschickt</span>';
    const can = p.status !== 'confirmed' && p.to === me();
    return '<div class="item">' + av(p.from, 42) + '<span class="it-main"><div class="it-t">' + esc(nameIs(p.from)) + ' → ' + esc(nameIs(p.to)) + '</div><div class="it-s">' + esc(fDate(p.date)) + (p.note ? ' · ' + esc(p.note) : '') + '</div></span><span class="it-r"><div class="it-a">' + fmt(p.amount) + '</div>' + st + '</span>' +
      (can ? '<button class="btn sm" data-act="confirm" data-id="' + esc(p.id) + '">Erhalten</button>' : '') +
      '<button class="x" data-act="delpay" data-id="' + esc(p.id) + '" aria-label="Zahlung löschen">' + ic('x') + '</button></div>';
  }).join('') + '</div>';
  return h;
}

function vMore() {
  let h = header('Mehr');
  // Du
  const mp = person(me());
  h += '<div class="card prof">' + av(me(), 48) + '<div class="grow"><div class="it-t">Du bist ' + esc(mp.name) + '</div><div class="it-s">Auf diesem Handy</div></div></div>';
  h += '<div class="chips" style="margin-top:8px">' + people().map((p) => '<button class="chip' + (p.id === me() ? ' on' : '') + '" data-me="' + esc(p.id) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '</div>';
  // Verbindung
  if (!IS_ART) {
    const st = { on: ['ok', 'Verbunden'], wait: ['w', 'Verbinde …'], slow: ['w', 'Offline – wird nachgeholt'], off: ['bad', 'Keine Verbindung'], local: ['bad', 'Nicht verbunden'] }[S.sync] || ['w', '…'];
    h += '<div class="sec-h"><h2>Gemeinsam nutzen</h2></div><div class="card">' +
      '<div class="conn"><span class="dot ' + st[0] + '"></span><b>' + st[1] + '</b></div>' +
      '<p class="it-s" style="margin:6px 0 12px">Alle, die Teilo öffnen, sehen automatisch dieselben Rechnungen. Kein Code, kein Link nötig.</p>' +
      '<div class="avs">' + people().map((p) => '<span class="avn">' + av(p.id, 36) + '<small>' + esc(p.name) + '</small></span>').join('') + '</div>' +
      '<button class="btn" data-act="shareapp" style="width:100%;margin-top:14px">' + ic('copy') + 'Teilo an jemanden schicken</button>' +
      '<p class="it-s" style="margin-top:8px">Die Person öffnet den Link, installiert die App und wählt ihren Namen. Fertig.</p></div>';
  } else h += '<div class="sec-h"><h2>Synchronisierung</h2></div><div class="card help">' + syncHelp() + '</div>';
  // Personen
  h += '<div class="sec-h"><h2>Personen</h2><button data-act="addperson">+ Hinzufügen</button></div><div class="card">' + people().map((p) => '<button class="set" data-act="editperson" data-id="' + esc(p.id) + '"><span class="row">' + av(p.id) + '<span>' + esc(p.name) + '</span></span><span class="v">Bearbeiten ›</span></button>').join('') + '</div>';
  // Darstellung
  h += '<div class="sec-h"><h2>Darstellung</h2></div><div class="seg" role="group" aria-label="Farbschema">' + [['auto', 'Automatisch'], ['dark', 'Dunkel'], ['light', 'Hell']].map(([id, n]) => '<button class="' + (S.theme === id ? 'on' : '') + '" data-theme-set="' + id + '">' + n + '</button>').join('') + '</div>';
  h += '<label class="f" style="margin-top:14px">Euro-Männchen „Cent“</label><div class="seg" role="group" aria-label="Euro-Männchen">' + [['on', 'An'], ['off', 'Aus']].map(([id, n]) => '<button class="' + ((S.mascot ? 'on' : 'off') === id ? 'on' : '') + '" data-mascot-set="' + id + '">' + n + '</button>').join('') + '</div>';
  // Export
  h += '<div class="sec-h"><h2>Abrechnung & Backup</h2></div><div class="card">' +
    '<button class="set" data-act="export"><span>Abrechnung als PDF oder CSV</span><span class="v">›</span></button>' +
    '<button class="set" data-act="copysum"><span>Kurzübersicht für WhatsApp kopieren</span><span class="v">›</span></button>' +
    '<button class="set" data-act="backup"><span>Backup speichern</span><span class="v">›</span></button>' +
    '<button class="set" data-act="import"><span>Backup einspielen</span><span class="v">›</span></button></div>';
  // App
  if (!IS_ART) {
    h += '<div class="sec-h"><h2>App</h2></div><div class="card">' +
      (UPD ? '<button class="set" data-act="doupdate"><span><b>Update auf ' + esc(UPD) + ' laden</b></span><span class="v">›</span></button>' : '') +
      '<button class="set" data-act="checkupdate"><span>Nach Updates suchen</span><span class="v">Version ' + APP_VERSION + '</span></button></div>';
    h += '<details class="card adv"><summary>Erweitert</summary>' +
      '<p class="it-s">Gruppen-Code: <b>' + esc(String(FB.house || '').slice(0, 6).toUpperCase()) + '</b></p>' +
      '<button class="set" data-act="invite"><span>Einladungslink kopieren</span><span class="v">›</span></button>' +
      '<button class="set" data-act="joinpaste"><span>Einladungslink einfügen</span><span class="v">›</span></button>' +
      '<button class="set" data-act="fbreset"><span>Verbindung auf diesem Gerät trennen</span><span class="v">›</span></button>' +
      '<p class="it-s">Installieren: iPhone (Safari) → Teilen → „Zum Home-Bildschirm“. Android (Chrome) → ⋮ → „App installieren“.</p></details>';
  }
  h += '<p class="muted" style="font-size:13px;margin-top:24px;text-align:center">Teilo ' + APP_VERSION + '</p>';
  return h;
}
function syncHelp() {
  if (!IS_ART) return fbHelp();
  const st = { on: 'Live verbunden. Änderungen erscheinen sofort bei allen.', wait: 'Verbinde …', slow: 'Server gerade nicht erreichbar. Du siehst den zuletzt geladenen Stand; Änderungen werden nachgeholt.', off: 'Verbindung getrennt. Seite neu öffnen.', local: 'Nur auf diesem Gerät gespeichert (kein Sync verfügbar).' }[S.sync];
  return '<p style="margin-top:0"><b>' + esc(st) + '</b></p><ol><li>Dominik öffnet die App auf claude.ai und tippt oben auf <b>Teilen</b>.</li><li>Juliette per E-Mail einladen und als <b>Mitwirkende/r</b> (Contributor) oder Bearbeiter/in freigeben.</li><li>Juliette öffnet den Link, meldet sich mit ihrem (kostenlosen) Claude-Konto an und wählt unter „Ich bin“ ihren Namen.</li><li>Zum Home-Bildschirm hinzufügen: im Browser „Teilen → Zum Home-Bildschirm“ (iPhone) bzw. „⋮ → Zum Startbildschirm“ (Android).</li></ol>';
}

function fbHelp() {
  const st = { on: 'Live verbunden. Änderungen erscheinen sofort bei allen.', wait: 'Verbinde …', slow: 'Gerade offline. Änderungen werden gespeichert und automatisch nachgeholt.', off: 'Keine Verbindung zum Sync.', local: 'Noch nicht verbunden – Daten liegen nur auf diesem Gerät.' }[S.sync];
  let h = '<p style="margin-top:0"><b>' + esc(st) + '</b></p>';
  if (!FB.cfg) {
    h += '<p class="muted" style="font-size:14px">Einmalig: Firebase-Konfiguration einfügen (aus der Firebase-Konsole, Projekteinstellungen → Deine Apps). Danach Einladungslink an Juliette schicken.</p><textarea class="in" id="fbCfg" placeholder="const firebaseConfig = { apiKey: ... }"></textarea><div class="btns"><button class="btn" data-act="fbsave">Verbinden</button></div>';
  } else {
    h += '<div class="btns" style="flex-wrap:wrap"><button class="btn" data-act="invite">' + ic('copy') + 'Einladungslink kopieren</button></div><p class="it-s">Diesen Link an Juliette schicken. Wer ihn öffnet, sieht und bearbeitet eure gemeinsamen Rechnungen – also nur an Juliette geben.</p>' +
      '<button class="set" data-act="joinpaste"><span>Einladungslink einfügen</span><span class="v">›</span></button>' +
      '<p class="it-s">Gruppen-Code: <b>' + esc(String(FB.house || '').slice(0, 6).toUpperCase()) + '</b> · muss bei euch beiden gleich sein.</p>' +
      '<button class="set" data-act="fbreset"><span>Verbindung auf diesem Gerät trennen</span><span class="v">›</span></button>';
  }
  h += '<p class="it-s">Installieren: iPhone (Safari) → Teilen → „Zum Home-Bildschirm“. Android (Chrome) → ⋮ → „App installieren“.</p>';
  return h;
}

/* ---------- Chart: Saldo-Verlauf ---------- */
function drawChart() {
  const el = $('#chart'); if (!el) return;
  const other = partner(), m = me();
  const ev = [];
  for (const b of billsArr()) ev.push({ d: b.date, t: b.createdAt || 0, bills: [b], pays: [] });
  for (const p of paysArr()) ev.push({ d: p.date, t: p.createdAt || 0, bills: [], pays: [p] });
  ev.sort((a, b) => (a.d || '').localeCompare(b.d || '') || a.t - b.t);
  const pts = [0]; const bs = [], ps = [];
  for (const e of ev) { bs.push(...e.bills); ps.push(...e.pays); pts.push(L.owes(L.ledger(bs, ps), other, m)); }
  const data = pts.slice(-40);
  const W = el.clientWidth || 320, H = el.clientHeight || 120;
  if (data.length < 2) { el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><line x1="0" x2="' + W + '" y1="' + H / 2 + '" y2="' + H / 2 + '" stroke="var(--s3)" stroke-dasharray="3 5"/></svg>'; return; }
  const mn = Math.min(0, ...data), mx = Math.max(0, ...data), rg = (mx - mn) || 1;
  const x = (i) => (i / (data.length - 1)) * W, y = (v) => 8 + (1 - (v - mn) / rg) * (H - 16);
  const last = data[data.length - 1];
  const col = Math.abs(last) < 1 ? 'var(--ink2)' : (last > 0 ? 'var(--pos)' : 'var(--neg)');
  const d = data.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Verlauf des Saldos"><defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".25"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
    '<line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--s3)" stroke-dasharray="3 5"/>' +
    '<path d="' + d + ' L' + W + ' ' + H + ' L0 ' + H + 'Z" fill="url(#gf)"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="' + x(data.length - 1) + '" cy="' + y(last) + '" r="4.5" fill="' + col + '"/></svg>';
}
const chartRO = new ResizeObserver(() => { if (S.tab === 'home') drawChart(); });

/* ---------- Sheets ---------- */
let sheetStack = [];
function sheetOpen() { return sheetStack.length > 0; }
function openSheet(html, opts = {}) {
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  const sh = document.createElement('div'); sh.className = 'sheet' + (opts.full ? ' full' : ''); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = html;
  document.body.append(scrim, sh);
  document.body.style.overflow = 'hidden';
  void sh.offsetHeight; scrim.classList.add('show'); sh.classList.add('show');
  const rec = { sh, scrim, onClose: opts.onClose, name: opts.name };
  sheetStack.push(rec);
  scrim.onclick = () => closeSheet();
  return sh;
}
function closeSheet() {
  const rec = sheetStack.pop(); if (!rec) return;
  rec.sh.classList.remove('show'); rec.scrim.classList.remove('show');
  setTimeout(() => { rec.sh.remove(); rec.scrim.remove(); }, 260);
  if (!sheetStack.length) document.body.style.overflow = '';
  if (rec.onClose) rec.onClose();
  snapshot();
}
function closeAll() { while (sheetStack.length) closeSheet(); }
const sheetHead = (title, right, rightAct) => '<div class="sh-h"><button data-act="close">Abbrechen</button><h3>' + esc(title) + '</h3>' + (right ? '<button class="go" data-act="' + rightAct + '">' + esc(right) + '</button>' : '<button data-act="close" aria-hidden="true" style="visibility:hidden">x</button>') + '</div>';

/* ---------- Hinzufügen ---------- */
function addMenu() {
  openSheet('<div class="grab"></div><div class="sh-b"><h3 style="margin:6px 0 14px;font-size:20px">Neue Rechnung</h3><div class="menu">' +
    '<button class="btn" data-act="scan">' + ic('cam') + '<span>Bon fotografieren<small>Positionen werden automatisch erkannt</small></span></button>' +
    '<button class="btn" data-act="gallery">' + ic('img') + '<span>Foto aus Galerie<small>Bild eines Kassenbons auswählen</small></span></button>' +
    '<button class="btn" data-act="file">' + ic('dl') + '<span>PDF oder Datei<small>eBon aus der Einkaufs-App, PDF oder Bild</small></span></button>' +
    '<button class="btn" data-act="manual">' + ic('pen') + '<span>Manuell eingeben<small>Betrag oder einzelne Positionen</small></span></button>' +
    '</div></div>', { name: 'add' });
}

/* ---------- Bon-Scan (Tesseract, lokal) ---------- */
let tessWorker = null, tessLoading = null;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Skript ' + src)); document.head.append(s); }); }
async function getWorker(onProg) {
  if (tessWorker) return tessWorker;
  if (tessLoading) return tessLoading;
  tessLoading = (async () => {
    if (!window.Tesseract) await loadScript('tess/tesseract.min.js');
    const abs = (p) => new URL(p, location.href).href;
    // Eigener Worker: leitet die Sprachdaten auf die mitgelieferte Datei um (alles lokal, kein CDN)
    const boot = 'const _f=self.fetch.bind(self);const LANG=' + JSON.stringify(abs('tess/deu-traineddata-gz.b64.txt')) + ';' +
      'self.fetch=async function(u,o){if(String(u).indexOf(".traineddata")>=0){const r=await _f(LANG);if(!r.ok)return r;const t=(await r.text()).trim();const b=atob(t);const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Response(a,{status:200});}return _f(u,o);};' +
      'importScripts(' + JSON.stringify(abs('tess/worker.min.js')) + ');';
    const wurl = URL.createObjectURL(new Blob([boot], { type: 'text/javascript' }));
    const base = { workerPath: wurl, workerBlobURL: false, corePath: abs('tess/'), langPath: abs('tess'), gzip: true, logger: (m) => onProg && onProg(m) };
    let w;
    try { w = await Tesseract.createWorker('deu', 1, Object.assign({}, base)); }
    catch (e) { console.warn('OCR-Start mit Cache fehlgeschlagen, ohne Cache erneut', e); w = await Tesseract.createWorker('deu', 1, Object.assign({}, base, { cacheMethod: 'none' })); }
    await w.setParameters({ preserve_interword_spaces: '1', tessedit_pageseg_mode: '6' });
    tessWorker = w; return w;
  })();
  try { return await tessLoading; } catch (e) { tessLoading = null; throw e; }
}
function enhance(c) {
  const w = c.width, h = c.height, g = c.getContext('2d');
  const id = g.getImageData(0, 0, w, h), d = id.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) { const v = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0; d[i] = v; hist[v]++; }
  const tot = w * h; let lo = 0, hi = 255, acc = 0;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > tot * 0.01) { lo = i; break; } }
  acc = 0; for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > tot * 0.02) { hi = i; break; } }
  const rg = Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) { let v = ((d[i] - lo) * 255) / rg; v = v < 0 ? 0 : v > 255 ? 255 : v; d[i] = d[i + 1] = d[i + 2] = v; }
  g.putImageData(id, 0, 0);
  return c;
}
function preprocess(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 2200, min = 1400;
      let w = img.naturalWidth, h = img.naturalHeight;
      let k = Math.min(1, max / Math.max(w, h));
      if (Math.max(w, h) * k < min) k = min / Math.max(w, h);
      w = Math.round(w * k); h = Math.round(h * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      enhance(c);
      URL.revokeObjectURL(url);
      res({ canvas: c, preview: c.toDataURL('image/jpeg', 0.6) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Bild konnte nicht gelesen werden')); };
    img.src = url;
  });
}
const isPdf = (f) => /pdf/i.test(f.type || '') || /\.pdf$/i.test(f.name || '');
async function readPdf(file) {
  if (!window.pdfjsLib) await loadScript('vendor/pdf.min.js');
  try { pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.js', location.href).href; } catch (e) {}
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  let text = ''; const canvases = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 4); n++) {
    const pg = await pdf.getPage(n);
    const tc = await pg.getTextContent();
    const rows = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || it.height || 8;
      let r = rows.find((r) => Math.abs(r.y - y) < h * 0.5);
      if (!r) { r = { y, its: [] }; rows.push(r); }
      r.its.push({ x, s: it.str, w: it.width || 0 });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) {
      r.its.sort((a, b) => a.x - b.x);
      let line = '', end = null;
      for (const i of r.its) { if (end != null) line += (i.x - end > 4 ? '   ' : (line.endsWith(' ') || i.s.startsWith(' ') ? '' : ' ')); line += i.s; end = i.x + i.w; }
      text += line.replace(/\s+$/, '') + '\n';
    }
    const vp = pg.getViewport({ scale: 1 });
    const scale = Math.min(3, 1600 / Math.max(vp.width, vp.height) * 1.6);
    const v2 = pg.getViewport({ scale });
    const c = document.createElement('canvas'); c.width = Math.round(v2.width); c.height = Math.round(v2.height);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: g, viewport: v2 }).promise;
    canvases.push(c);
  }
  return { text, canvases };
}

/* ---------- KI-Bonerkennung (Gemini über Firebase AI Logic, Gratis-Kontingent) ---------- */
// Nur Gratis-Modelle. Im Spark-Tarif lehnt Google Anfragen über dem Limit ab, es entstehen keine Kosten.
const AI_MODELS = ['gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'];
const AI_RECAPTCHA = '6Lf-Sk0uAAAAAHSTyxqgbv3Cuh3mjmE9pJtJKe6q';
let aiApp = null;
const aiOn = () => !IS_ART && navigator.onLine && !!window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.projectId === 'freshpentry';
async function aiModel(i) {
  const m = await import('./vendor/fb-ai.js');
  if (!aiApp) {
    const core = await import('./vendor/fb-core.js');
    aiApp = core.initializeApp(window.FIREBASE_CONFIG, 'teilo-ai');
    try { m.initializeAppCheck(aiApp, { provider: new m.ReCaptchaEnterpriseProvider(AI_RECAPTCHA), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn(e); }
  }
  const S_ = m.Schema;
  const schema = S_.object({
    properties: {
      isReceipt: S_.boolean(),
      store: S_.string({ description: 'Name des Geschäfts, z. B. "REWE", "Lidl", "dm"' }),
      date: S_.string({ description: 'Kaufdatum als JJJJ-MM-TT, sonst leer' }),
      total: S_.number({ description: 'Zu zahlender Gesamtbetrag in Euro' }),
      items: S_.array({ items: S_.object({ properties: {
        name: S_.string({ description: 'Artikel, gut lesbar auf Deutsch, z. B. "Vollmilch 3,5 %"' }),
        price: S_.number({ description: 'Zeilenpreis in Euro (Menge × Einzelpreis). Rabatte, Pfandrückgabe und Gutscheine negativ.' }),
        qty: S_.integer({ description: 'Menge/Stückzahl, sonst 1' }),
      } }) }),
    },
    optionalProperties: ['store', 'date', 'total'],
  });
  return m.getGenerativeModel(m.getAI(aiApp, { backend: new m.GoogleAIBackend() }), { model: AI_MODELS[i], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.1 } });
}
async function aiReceipt(canvas) {
  const b64 = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
  const prompt = 'Lies diesen deutschen Kassenbon aus. Liste jede gekaufte Position mit Zeilenpreis in Euro. Pfand gehört als eigene Position dazu, ' +
    'Rabatte und Pfandrückgaben als negative Position. Keine Zwischensummen, MwSt-Zeilen, Zahlungsarten oder Rückgeld als Position. ' +
    'Wenn das Bild kein Kassenbon ist, setze isReceipt auf false. Heute ist ' + today() + '. Antworte nur mit JSON.';
  let last;
  for (let i = 0; i < AI_MODELS.length; i++) {
    try {
      if (window.Zentrale) Zentrale.ki();
      const res = await (await aiModel(i)).generateContent([prompt, { inlineData: { mimeType: 'image/jpeg', data: b64 } }]);
      const j = JSON.parse(res.response.text());
      if (j.isReceipt === false) throw new Error('NOT_RECEIPT');
      const items = (j.items || []).filter((it) => it && it.name && isFinite(it.price) && it.price !== 0)
        .map((it) => ({ name: String(it.name).trim(), price: Math.round(it.price * 100), qty: it.qty > 0 ? it.qty : 1 }));
      if (!items.length && !(j.total > 0)) throw new Error('NO_ITEMS');
      const total = j.total > 0 ? Math.round(j.total * 100) : items.reduce((a, b) => a + b.price, 0);
      return { store: j.store || '', date: /^\d{4}-\d{2}-\d{2}$/.test(j.date || '') ? j.date : '', items, total, totalFound: j.total > 0, ai: true };
    } catch (e) {
      last = e; const t = String(e && (e.message || e));
      console.warn('KI-Modell', AI_MODELS[i], t);
      if (/\b404\b|not found|is not supported|unknown model|\b429\b|RESOURCE_EXHAUSTED|quota/i.test(t)) continue;
      throw e;
    }
  }
  throw last;
}
function aiErrorText(e) {
  const m = String(e && (e.message || e.code || e));
  const det = ((m.match(/\[\d{3}[^\]]*\][^(]*/) || [m])[0]).trim().slice(0, 140);
  if (/NOT_RECEIPT/.test(m)) return 'Die KI hat keinen Kassenbon erkannt.';
  if (/NO_ITEMS/.test(m)) return 'Die KI konnte keine Positionen lesen.';
  if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(m)) return 'Das kostenlose KI-Kontingent ist für heute aufgebraucht.';
  if (/app.?check|attest|recaptcha/i.test(m)) return 'Der KI-Schutz (App Check) hat die Anfrage abgelehnt (' + det + ').';
  if (/\b40[13]\b|PERMISSION_DENIED|api.?key|not.?enabled|SERVICE_DISABLED/i.test(m)) return 'Die KI ist im Firebase-Projekt nicht freigeschaltet (' + det + ').';
  if (!navigator.onLine) return 'Ohne Internet keine KI.';
  return 'Die KI konnte den Bon nicht lesen (' + det + ').';
}
function rawCanvas(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Bild konnte nicht gelesen werden')); };
    img.src = url;
  });
}

async function scanFile(file) {
  closeAll();
  const sh = openSheet(sheetHead('Bon wird gelesen') + '<div class="sh-b"><img class="scanimg" id="scanImg" alt="Kassenbon"><div class="prog"><i id="scanBar"></i></div><p class="muted" id="scanMsg" style="text-align:center">Bild wird vorbereitet …</p></div>', { name: 'scan' });
  let cancelled = false;
  sheetStack[sheetStack.length - 1].onClose = () => { cancelled = true; };
  const msg = (t, p) => { const m = $('#scanMsg', sh); if (m) m.textContent = t; if (p != null) { const b = $('#scanBar', sh); if (b) b.style.width = Math.round(p * 100) + '%'; } };
  try {
    let text = '';
    const ocr = async (canvases) => {
      msg('Texterkennung wird geladen …', 0.05);
      const w = await getWorker((m) => {
        if (m.status === 'recognizing text') msg('Text wird erkannt … ' + Math.round(m.progress * 100) + ' %', 0.25 + m.progress * 0.75);
        else if (/load|initializ/i.test(m.status || '')) msg('Texterkennung wird geladen …', 0.05 + (m.progress || 0) * 0.2);
      });
      let t = '';
      for (const c of canvases) { if (cancelled) return ''; msg('Text wird erkannt …', 0.25); const { data } = await w.recognize(c); t += data.text + '\n'; }
      return t;
    };
    let r = null, aiErr = null;
    const tryAi = async (canvas) => {
      if (!aiOn()) return;
      msg('KI liest den Bon …', 0.4);
      try { r = await aiReceipt(canvas); } catch (e) { console.warn('KI', e); aiErr = aiErrorText(e); }
    };
    if (isPdf(file)) {
      msg('PDF wird gelesen …', 0.1);
      const pd = await readPdf(file);
      if (pd.canvases[0]) $('#scanImg', sh).src = pd.canvases[0].toDataURL('image/jpeg', 0.6);
      if (pd.text.replace(/[^A-Za-zÄÖÜäöü]/g, '').length >= 15 && /\d[.,]\d{2}/.test(pd.text)) { text = pd.text; msg('Text aus PDF übernommen', 1); }
      else {
        if (pd.canvases[0]) await tryAi(pd.canvases[0]);
        if (!r && !cancelled) text = await ocr(pd.canvases.slice(0, 3).map(enhance));
      }
    } else {
      if (aiOn()) {
        const raw = await rawCanvas(file);
        $('#scanImg', sh).src = raw.toDataURL('image/jpeg', 0.6);
        await tryAi(raw);
      }
      if (!r && !cancelled) {
        const { canvas, preview } = await preprocess(file);
        $('#scanImg', sh).src = preview;
        text = await ocr([canvas]);
      }
    }
    if (cancelled) return;
    if (aiErr) toast(aiErr + ' Die normale Texterkennung wurde genutzt.');
    const data = { text };
    if (!r) r = L.parseReceipt(data.text);
    closeSheet();
    const items = r.items.map((it) => ({ id: uid(), name: it.name, price: it.price, qty: it.qty || 1, who: [], fixed: !!it.fixed, note: it.note || '' }));
    const draft = newBill();
    draft.title = (r.store || 'Einkauf').replace(/\s+(gmbh|ag|kg|ohg|e\.?\s?k\.?|ug|& co\.?.*|markt gmbh)$/i, '').replace(/\s+(gmbh|ag|kg)$/i, '').trim() || 'Einkauf';
    draft.date = r.date && r.date <= today() ? r.date : today();
    draft.items = items;
    draft.category = guessCat(items.map((i) => i.name).join(' '), r.store);
    if (r.totalFound) { draft.scanTotal = r.total; }
    draft.mode = items.length ? 'items' : 'equal';
    if (!items.length && r.total) { draft.total = r.total; }
    draft.ocrText = data.text.slice(0, 4000);
    openEditor(draft, true, { scanned: true, found: items.length, totalFound: r.totalFound });
  } catch (e) {
    console.error(e);
    msg('Das hat leider nicht geklappt: ' + (e && e.message ? e.message : e) + '. Du kannst die Rechnung manuell eingeben.', 1);
    const b = $('.sh-b', sh); if (b && !$('#manualFallback', sh)) b.insertAdjacentHTML('beforeend', '<div class="btns"><button class="btn" id="manualFallback" data-act="manual">Manuell eingeben</button></div>');
  }
}
function guessCat(t, store) {
  // Zuerst der Laden: ein Supermarkt ist immer „Lebensmittel“, auch wenn Duschgel oder Wein auf dem Bon steht
  const st = (store || '').toLowerCase();
  if (/rewe|edeka|lidl|aldi|netto|penny|kaufland|real\b|norma|globus|tegut|marktkauf|hit\b|famila|nahkauf|denns|alnatura|bio ?company|e ?center|np\b/.test(st)) return 'food';
  if (/\bdm\b|rossmann|m[uü]ller|budni|drogerie/.test(st)) return 'drug';
  if (/ikea|obi|bauhaus|hornbach|toom|hagebau|globus baumarkt|action|tedi|woolworth/.test(st)) return 'home';
  if (/aral|shell|esso|jet\b|total|avia|\bdb\b|bahn|taxi|uber|tankstelle/.test(st)) return 'travel';
  if (/trattoria|pizzeria|restaurant|ristorante|caf[eé]|bistro|kebab|d[öo]ner|burger|sushi|mcdonald|bäckerei|baeckerei/.test(st)) return 'resto';
  if (/kino|theater|museum|cinemaxx|cineplex/.test(st)) return 'fun';
  t = (t || '').toLowerCase();
  if (/tisch|bedienung|trinkgeld/.test(t)) return 'resto';
  if (/shampoo|zahnpasta|duschgel|deo\b/.test(t) && !/milch|brot|banane|tomate|nudel|käse|wurst/.test(t)) return 'drug';
  return 'food';
}

/* ---------- Rechnung: Datenmodell ---------- */
function newBill() {
  return { id: uid(), title: '', date: today(), category: 'food', payer: me(), participants: [me(), partner()].filter((v, i, a) => a.indexOf(v) === i), mode: 'equal', weights: {}, items: [], total: 0, totalManual: false, note: '', createdAt: Date.now(), createdBy: me() };
}

/* ---------- Editor ---------- */
let D = null, Dinfo = null, Disnew = false;
function openEditor(bill, isNew, info) {
  D = JSON.parse(JSON.stringify(bill)); Disnew = !!isNew; Dinfo = info || null;
  if (!D.participants || !D.participants.length) D.participants = [D.payer];
  if (!D.weights) D.weights = {};
  const sh = openSheet(sheetHead(isNew ? 'Neue Rechnung' : 'Bearbeiten', 'Sichern', 'savebill') + '<div class="sh-b" id="ed"></div>', { full: true, name: 'editor', onClose: () => { D = null; } });
  renderEditor();
  snapshot();
  if (isNew && !(info && info.scanned)) setTimeout(() => { const a = $('#edTotal'); if (a && !D.items.length) a.focus(); }, 320);
  return sh;
}
function edTotal() { return L.billTotal(D); }
function renderEditor() {
  const el = $('#ed'); if (!el || !D) return;
  const hasItems = D.items.length > 0;
  const total = edTotal();
  let h = '';
  if (Dinfo && Dinfo.scanned) {
    h += '<div class="banner">' + (Dinfo.found ? '<b>' + Dinfo.found + ' Positionen erkannt.</b> Hake unter jeder Position an, wer sie zahlt.' + (D.items.some((i) => i.fixed) ? ' Gelb markierte Preise wurden automatisch korrigiert.' : '') : '<b>Keine Positionen erkannt.</b> Gib den Betrag ein oder füge Positionen hinzu.') + '</div>';
  }
  h += '<div class="amt"><input id="edTotal" inputmode="decimal" placeholder="0,00" aria-label="Gesamtbetrag" value="' + esc(moneyIn(total)) + '"' + (hasItems && !D.totalManual ? ' readonly' : '') + '><span>€</span></div>';
  if (hasItems) {
    h += '<p class="muted" style="text-align:center;margin:0;font-size:13px">' + (D.totalManual ? 'Gesamtbetrag manuell · <button data-act="autototal" style="text-decoration:underline;color:var(--ink)">aus Positionen berechnen</button>' : 'Summe der Positionen · <button data-act="mantotal" style="text-decoration:underline;color:var(--ink)">manuell ändern (z. B. Trinkgeld)</button>') + '</p>';
    if (D.scanTotal && D.scanTotal !== total) {
      h += '<div class="banner">Bonsumme laut Scan: <b>' + fmt(D.scanTotal) + '</b>, Positionen ergeben <b>' + fmt(L.itemsSum(D)) + '</b>. <button data-act="usescan" style="text-decoration:underline;font-weight:700">Bonsumme übernehmen</button> (Differenz wird anteilig verteilt) oder Positionen korrigieren.</div>';
    }
  }
  h += '<label class="f" for="edTitle">Wofür?</label><input class="in" id="edTitle" placeholder="z. B. REWE, Pizza, Drogerie" value="' + esc(D.title) + '" autocomplete="off">';
  h += '<div class="row" style="gap:10px"><div style="flex:1"><label class="f" for="edDate">Datum</label><input class="in" id="edDate" type="date" value="' + esc(D.date) + '"></div></div>';
  h += '<label class="f">Kategorie</label><div class="chips">' + CATS.map((c) => '<button class="chip' + (D.category === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + esc(c.name) + '</button>').join('') + '</div>';
  h += '<label class="f">Geteilt zwischen</label><div class="chips">' + people().map((p) => '<button class="chip' + (D.participants.includes(p.id) ? ' on' : '') + '" data-part="' + esc(p.id) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '<button class="chip" data-act="addperson-ed">+ Person</button></div>';
  h += '<label class="f">Aufteilung</label><div class="seg" role="group">' + [['equal', 'Gleichmäßig'], ['items', 'Nach Positionen'], ['custom', 'Prozent']].map(([id, n]) => '<button class="' + (D.mode === id ? 'on' : '') + '" data-mode="' + id + '">' + n + '</button>').join('') + '</div>';
  if (D.mode === 'custom') {
    const sumW = D.participants.reduce((a, id) => a + (Number(D.weights[id]) || 0), 0);
    h += '<div class="sum-card">' + D.participants.map((id) => '<div class="share">' + av(id) + '<span class="grow">' + esc(pname(id)) + '</span><input class="in" inputmode="decimal" id="w_' + esc(id) + '" data-w="' + esc(id) + '" value="' + esc(D.weights[id] ?? '') + '" placeholder="0"><span class="muted">%</span></div>').join('') +
      '<div class="kv"><span class="muted">Summe</span><b class="' + (Math.abs(sumW - 100) < 0.01 ? 'pos' : 'neg') + '">' + String(Math.round(sumW * 100) / 100).replace('.', ',') + ' %</b></div></div>';
  }
  if (D.mode === 'items' && !hasItems) h += '<p class="muted" style="font-size:14px">Füge unten Positionen hinzu und tippe bei jeder auf die Personen, die sie teilen.</p>';
  if (!(D.mode === 'items' && hasItems)) h += '<label class="f">Wer hat bezahlt? <span class="muted" style="font-weight:500">Karte antippen</span></label>' + '<div class="mini" id="edMini">' + miniHTML() + '</div>';
  // Positionen
  h += '<div class="sec-h" style="margin-top:22px"><h2 style="font-size:17px">Positionen' + (hasItems ? ' · ' + D.items.length : '') + '</h2><button data-act="additem">+ Position</button></div>';
  if (D.mode === 'items' && hasItems) {
    h += '<label class="f">Wer hat bezahlt? <span class="muted" style="font-weight:500">Karte antippen</span></label>' + '<div class="mini" id="edMini">' + miniHTML() + '</div>';
    h += '<div class="bulk"><span class="muted">Alle:</span>' + D.participants.map((pid) => '<button class="pill" style="--pc:' + esc(person(pid).color) + '" data-act="allto" data-pid="' + esc(pid) + '">' + esc(pname(pid)) + '</button>').join('') + '<button class="pill both" style="--pg:' + whoGrad(D.participants) + '" data-act="allto" data-pid="">Teilen</button></div>';
  }
  h += '<div id="items">' + D.items.map((it, i) => itemRow(it, i)).join('') + '</div>';
  if (hasItems) h += '<button class="btn ghost" data-act="additem" style="width:100%;margin-top:10px">+ Position hinzufügen</button>';
  // Ergebnis
  h += '<div class="sum-card" id="edSum" data-live="1">' + sharesHTML() + '</div>';
  h += '<label class="f" for="edNote">Notiz</label><textarea class="in" id="edNote" placeholder="optional">' + esc(D.note || '') + '</textarea>';
  if (!Disnew) h += '<div class="btns" style="margin-top:22px"><button class="btn danger" data-act="delbill">Rechnung löschen</button></div>';
  el.innerHTML = h;
  sizeAmt($('#edTotal'));
}
function sizeAmt(f) { if (f) f.style.width = Math.max(3.2, (f.value || f.placeholder).length * 0.92 + 0.4) + 'ch'; }
function whoGrad(ids, dir) {
  const cs = ids.map((id) => person(id).color);
  if (cs.length === 1) return cs[0];
  const step = 100 / cs.length;
  return 'linear-gradient(' + (dir || '90deg') + ',' + cs.map((c, k) => c + ' ' + (k * step) + '%,' + c + ' ' + ((k + 1) * step) + '%').join(',') + ')';
}
function miniHTML() {
  const s = L.billShares(D);
  const paid = (id) => D.payer === id;
  return D.participants.map((id) => '<button class="mini-p' + (paid(id) ? ' paid' : '') + '" style="--pc:' + esc(person(id).color) + '" data-payer="' + esc(id) + '"><span>' + esc(pname(id)) + (paid(id) ? ' · <i>hat bezahlt</i>' : '') + '</span><b>' + fmt(s.shares[id] || 0) + '</b><small>' + (paid(id) ? 'eigener Anteil' : 'zahlt ' + esc(pname(D.payer)) + ' zurück') + '</small></button>').join('');
}
function itemRow(it, i) {
  const showWho = D.mode === 'items';
  const who = it.who && it.who.length ? it.who : D.participants;
  const all = who.length === D.participants.length;
  const cyc = false;
  const pillTxt = all ? (D.participants.length === 2 ? 'Beide' : 'Alle') : who.map(pname).join(' + ');
  return '<div class="pos-row' + (it.fixed ? ' fix' : '') + (showWho ? ' as' : '') + '" data-i="' + i + '"' + '' + '>' +
    (cyc ? '<button class="pill cyc' + (all ? ' both' : '') + '" data-cycle="' + i + '" style="--pc:' + esc(person(who[0]).color) + ';--pg:' + whoGrad(who) + '">' + esc(pillTxt) + '</button>' : '') +
    '<input class="in" id="in_' + esc(it.id) + '" data-iname="' + i + '" value="' + esc(it.name) + '" placeholder="Artikel" aria-label="Artikel">' +
    '<input class="in pr" id="ip_' + esc(it.id) + '" data-iprice="' + i + '" inputmode="decimal" value="' + esc(moneyIn(it.price)) + '" placeholder="0,00" aria-label="Preis">' +
    '<button class="x" data-delitem="' + i + '" aria-label="Position löschen">' + ic('x') + '</button>' +
    (showWho && !cyc ? '<div class="who">' + D.participants.map((pid) => '<button class="tg' + (who.includes(pid) ? ' on' : '') + '" style="--pc:' + esc(person(pid).color) + '" data-who="' + i + '" data-pid="' + esc(pid) + '">' + (who.includes(pid) ? ic('check') : '') + esc(pname(pid)) + '</button>').join('') + (it.qty > 1 ? '<span class="muted" style="font-size:13px">' + it.qty + ' Stk.</span>' : '') + (it.note ? '<span class="muted" style="font-size:13px">' + esc(it.note) + '</span>' : '') + '</div>'
      : ((it.qty > 1 || it.note) ? '<div class="who muted" style="font-size:13px">' + (it.qty > 1 ? it.qty + ' Stk.' : '') + (it.note ? ' ' + esc(it.note) : '') + '</div>' : '')) +
    '</div>';
}
function sharesHTML() {
  if (!D) return '';
  const s = L.billShares(D);
  let h = '<div class="kv" style="padding-top:10px"><span class="muted">Ergebnis</span><b>' + fmt(s.total) + '</b></div>';
  for (const id of D.participants) {
    const v = s.shares[id] || 0;
    const owe = id !== D.payer;
    h += '<div class="share">' + av(id) + '<span class="grow">' + esc(pname(id)) + '</span><span>' + fmt(v) + '</span></div>';
    if (owe && v) h += '<div class="it-s" style="margin:-6px 0 6px 38px">' + esc(nameIs(id)) + (id === me() ? ' schuldest ' : ' schuldet ') + esc(id === D.payer ? '' : (D.payer === me() ? 'dir' : pname(D.payer))) + ' ' + fmt(v) + '</div>';
  }
  if (!D.participants.includes(D.payer)) h += '<p class="it-s">' + esc(pname(D.payer)) + ' hat bezahlt, ist aber nicht beteiligt.</p>';
  return h;
}
function refreshSum() { const e = $('#edSum'); if (e) e.innerHTML = sharesHTML(); const mi = $('#edMini'); if (mi) mi.innerHTML = miniHTML(); const t = $('#edTotal'); if (t && D && D.items.length && !D.totalManual && document.activeElement !== t) { t.value = moneyIn(edTotal()); sizeAmt(t); } }
function refreshLiveSheet() { refreshSum(); }

async function saveBill() {
  if (!D) return;
  // Werte aus Feldern übernehmen
  const t = $('#edTotal');
  if (t && (!D.items.length || D.totalManual)) D.total = parseMoney(t.value);
  D.title = ($('#edTitle') || {}).value?.trim() || '';
  D.date = ($('#edDate') || {}).value || today();
  D.note = ($('#edNote') || {}).value || '';
  D.items = D.items.filter((it) => it.name.trim() || it.price);
  const total = L.billTotal(D);
  if (!total) { toast('Bitte einen Betrag eingeben.'); $('#edTotal') && $('#edTotal').focus(); return; }
  if (!D.participants.length) { toast('Mindestens eine Person muss beteiligt sein.'); return; }
  if (D.mode === 'custom') {
    const sw = D.participants.reduce((a, id) => a + (Number(D.weights[id]) || 0), 0);
    if (Math.abs(sw - 100) > 0.01) { toast('Die Prozente müssen zusammen 100 % ergeben.'); return; }
  }
  if (!D.title) D.title = cat(D.category).name;
  const out = JSON.parse(JSON.stringify(D));
  out.total = total;
  delete out.scanTotalShown;
  out.items = out.items.map((it) => ({ id: it.id, name: it.name, price: it.price, qty: it.qty || 1, who: it.who || [], note: it.note || '' }));
  delete out.ocrText;
  const isNew = Disnew;
  closeSheet();
  await put('bills', out.id, out);
  toast(isNew ? 'Rechnung gespeichert' : 'Änderungen gespeichert');
}

/* ---------- Detailansicht ---------- */
function openDetail(id) {
  const b = S.bills[id]; if (!b) return;
  const s = L.billShares(b);
  let h = '<div class="sh-h"><button data-act="close">Schließen</button><h3>' + esc(b.title || 'Rechnung') + '</h3><button class="go" data-act="edit" data-id="' + esc(id) + '">Bearbeiten</button></div><div class="sh-b">';
  h += '<div style="text-align:center;padding:8px 0 4px"><span class="ic" style="margin:0 auto 10px;width:54px;height:54px">' + catIc(b.category) + '</span><div class="big" style="font-size:42px;font-weight:800;letter-spacing:-.03em">' + fmt(s.total) + '</div><div class="muted">' + esc(fDate(b.date)) + ' · ' + esc(cat(b.category).name) + ' · ' + esc(paidBy(b.payer)) + '</div></div>';
  h += '<div class="sum-card">' + b.participants.map((pid) => '<div class="share">' + av(pid) + '<span class="grow">' + esc(pname(pid)) + (pid === b.payer ? ' <span class="muted" style="font-weight:500">(hat bezahlt)</span>' : '') + '</span><span>' + fmt(s.shares[pid] || 0) + '</span></div>').join('') + '<div class="kv"><span class="muted">Aufteilung</span><b>' + ({ equal: 'Gleichmäßig', items: 'Nach Positionen', custom: 'Prozent' }[b.mode] || 'Gleichmäßig') + '</b></div></div>';
  const mine = s.shares[me()];
  if (mine && b.payer !== me()) {
    const already = paysArr().some((p) => p.billId === b.id && p.from === me());
    h += '<div class="btns">' + (already ? '<div class="banner" style="flex:1;margin:0">Dein Anteil ist als geschickt markiert.</div>' : '<button class="btn" data-act="paybill" data-id="' + esc(b.id) + '">' + ic('send') + 'Anteil ' + fmt(mine) + ' als geschickt markieren</button>') + '</div>';
  }
  if (b.items && b.items.length) {
    h += '<div class="sec-h"><h2 style="font-size:17px">Positionen</h2></div><div class="list">' + b.items.map((it) => {
      const who = it.who && it.who.length ? it.who : b.participants;
      return '<div class="item"><span class="it-main"><div class="it-t">' + (it.qty > 1 ? it.qty + '× ' : '') + esc(it.name || 'Artikel') + '</div>' + (b.mode === 'items' ? '<div class="it-s">' + esc(who.length === b.participants.length ? 'Alle' : who.map(pname).join(', ')) + '</div>' : '') + '</span><span class="it-a">' + fmt(it.price) + '</span></div>';
    }).join('') + '</div>';
  }
  if (b.note) h += '<label class="f">Notiz</label><p style="margin:0;white-space:pre-wrap">' + esc(b.note) + '</p>';
  h += '<p class="it-s" style="margin-top:20px">Zuletzt geändert von ' + esc(pname(b.updatedBy || b.createdBy)) + (b.updatedAt ? ' · ' + new Date(b.updatedAt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : '') + '</p>';
  h += '<div class="btns"><button class="btn sec" data-act="dup" data-id="' + esc(b.id) + '">' + ic('copy') + 'Duplizieren</button><button class="btn danger" data-act="delbill" data-id="' + esc(b.id) + '">Löschen</button></div></div>';
  openSheet(h, { name: 'detail' });
}

async function deleteBill(id) {
  const b = S.bills[id]; if (!b) return;
  closeAll();
  const copy = JSON.parse(JSON.stringify(b)); delete copy._local;
  await put('bills', id, Object.assign({}, copy, { deleted: true }));
  toast('Rechnung gelöscht', () => put('bills', id, Object.assign({}, copy, { deleted: false })));
}

/* ---------- Zahlungen ---------- */
function openPayment(from, to, amount, billId, note) {
  const cand = people();
  let h = sheetHead('Zahlung erfassen', 'Sichern', 'savepay') + '<div class="sh-b">';
  h += '<div class="amt"><input id="payAmt" inputmode="decimal" placeholder="0,00" value="' + esc(moneyIn(amount)) + '" aria-label="Betrag"><span>€</span></div>';
  h += '<label class="f">Von</label><div class="chips" id="payFrom">' + cand.map((p) => '<button class="chip' + (p.id === from ? ' on' : '') + '" data-pfrom="' + esc(p.id) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '</div>';
  h += '<label class="f">An</label><div class="chips" id="payTo">' + cand.map((p) => '<button class="chip' + (p.id === to ? ' on' : '') + '" data-pto="' + esc(p.id) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '</div>';
  h += '<label class="f" for="payDate">Datum</label><input class="in" type="date" id="payDate" value="' + today() + '">';
  h += '<label class="f" for="payNote">Notiz</label><input class="in" id="payNote" placeholder="z. B. PayPal, Überweisung, bar" value="' + esc(note || '') + '">';
  h += '<p class="it-s" style="margin-top:14px">Die Zahlung wird als <b>geschickt</b> markiert. Die empfangende Person bestätigt dann den Erhalt.</p>';
  h += '</div>';
  const sh = openSheet(h, { name: 'pay' });
  sizeAmt($('#payAmt', sh));
  sh.dataset.from = from; sh.dataset.to = to; sh.dataset.bill = billId || '';
  setTimeout(() => { const a = $('#payAmt'); if (a && !amount) a.focus(); }, 320);
}
async function savePayment() {
  const sh = sheetStack[sheetStack.length - 1].sh;
  const amount = parseMoney($('#payAmt', sh).value);
  const from = sh.dataset.from, to = sh.dataset.to;
  if (!amount || amount <= 0) { toast('Bitte einen Betrag eingeben.'); return; }
  if (!from || !to || from === to) { toast('Bitte zwei verschiedene Personen wählen.'); return; }
  const p = { id: uid(), from, to, amount, date: $('#payDate', sh).value || today(), note: $('#payNote', sh).value.trim(), status: 'sent', billId: sh.dataset.bill || null, createdAt: Date.now(), createdBy: me() };
  closeAll();
  await put('payments', p.id, p);
  toast('Als geschickt markiert');
}
async function confirmPayment(id) {
  const p = S.payments[id]; if (!p) return;
  const c = Object.assign({}, p, { status: 'confirmed', confirmedAt: Date.now(), confirmedBy: me() }); delete c._local;
  await put('payments', id, c);
  toast('Erhalt bestätigt', () => { const r = Object.assign({}, c, { status: 'sent' }); delete r.confirmedAt; put('payments', id, r); });
}
async function deletePayment(id) {
  const p = S.payments[id]; if (!p) return;
  const c = Object.assign({}, p); delete c._local;
  await put('payments', id, Object.assign({}, c, { deleted: true }));
  toast('Zahlung gelöscht', () => put('payments', id, Object.assign({}, c, { deleted: false })));
}

/* ---------- Personen ---------- */
function openPerson(id, fromEditor) {
  const p = id ? person(id) : { id: null, name: '', color: COLORS[(people().length) % COLORS.length] };
  let h = sheetHead(id ? 'Person bearbeiten' : 'Person hinzufügen', 'Sichern', 'saveperson') + '<div class="sh-b">';
  h += '<label class="f" for="pName">Name</label><input class="in" id="pName" value="' + esc(p.name) + '" placeholder="z. B. Lena" autocomplete="off">';
  h += '<label class="f">Farbe</label><div class="colors" id="pColors">' + COLORS.map((c) => '<button style="background:' + c + '" class="' + (c === p.color ? 'on' : '') + '" data-color="' + c + '" aria-label="Farbe ' + c + '"></button>').join('') + '</div>';
  if (id && !p.core) h += '<div class="btns" style="margin-top:26px"><button class="btn danger" data-act="delperson">Person entfernen</button></div>';
  h += '</div>';
  const sh = openSheet(h, { name: 'person' });
  sh.dataset.pid = id || ''; sh.dataset.color = p.color; sh.dataset.fromEd = fromEditor ? '1' : '';
  setTimeout(() => $('#pName', sh) && $('#pName', sh).focus(), 320);
}
async function savePerson() {
  const sh = sheetStack[sheetStack.length - 1].sh;
  const name = $('#pName', sh).value.trim();
  if (!name) { toast('Bitte einen Namen eingeben.'); return; }
  const id = sh.dataset.pid || ('p' + uid());
  const prev = S.peopleDocs[id] || CORE[id] || {};
  const doc = Object.assign({}, prev, { name, color: sh.dataset.color, core: !!(CORE[id]), order: prev.order ?? (CORE[id] ? CORE[id].order : 10 + people().length) });
  delete doc.id; delete doc._local;
  const fromEd = sh.dataset.fromEd;
  closeSheet();
  await put('people', id, doc);
  if (fromEd && D) { if (!D.participants.includes(id)) D.participants.push(id); renderEditor(); }
}
async function deletePerson() {
  const sh = sheetStack[sheetStack.length - 1].sh;
  const id = sh.dataset.pid; if (!id || CORE[id]) return;
  const used = billsArr().some((b) => b.payer === id || (b.participants || []).includes(id)) || paysArr().some((p) => p.from === id || p.to === id);
  closeSheet();
  if (used) { const d = Object.assign({}, S.peopleDocs[id], { deleted: true }); delete d._local; await put('people', id, d); toast('Person ausgeblendet (in alten Rechnungen bleibt sie erhalten)'); }
  else { await hardDelete('people', id); toast('Person entfernt'); }
}

/* ---------- Export ---------- */
let downloads = null;
async function saveFile(filename, data, mime) {
  try {
    if (!downloads && window.claude && window.claude.use) downloads = await window.claude.use('downloads');
  } catch (e) { downloads = null; }
  if (downloads) {
    try { await downloads.save({ filename, data: data instanceof Blob ? data : new Blob([data], { type: mime }) }); return true; }
    catch (e) { if (e && /cancel|declin|abort/i.test(String(e.code || e.message))) return false; }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return true;
  } catch (e) { return false; }
}
function periodBills(per) {
  const now = new Date();
  const mk = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const cur = mk(now), prev = mk(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  return billsArr().filter((b) => per === 'all' || (per === 'cur' ? (b.date || '').startsWith(cur) : (b.date || '').startsWith(prev))).reverse();
}
function periodLabel(per) {
  const now = new Date();
  if (per === 'all') return 'Alle Rechnungen';
  const d = per === 'cur' ? now : new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}
function openExport() {
  let h = sheetHead('Export') + '<div class="sh-b">';
  h += '<label class="f">Zeitraum</label><div class="seg" id="perSeg">' + [['cur', 'Dieser Monat'], ['prev', 'Letzter Monat'], ['all', 'Alles']].map(([id, n], i) => '<button class="' + (i === 2 ? 'on' : '') + '" data-per="' + id + '">' + n + '</button>').join('') + '</div>';
  h += '<div class="menu" style="margin-top:18px"><button class="btn" data-act="pdf">' + ic('dl') + '<span>PDF-Abrechnung<small>Übersicht, Salden und alle Rechnungen</small></span></button>' +
    '<button class="btn" data-act="csv">' + ic('dl') + '<span>CSV (Excel, Numbers)<small>Eine Zeile pro Rechnung</small></span></button>' +
    '<button class="btn" data-act="csvitems">' + ic('dl') + '<span>CSV mit Positionen<small>Eine Zeile pro Artikel</small></span></button>' +
    '<button class="btn" data-act="copycsv">' + ic('copy') + '<span>CSV kopieren<small>Falls Downloads blockiert sind</small></span></button></div>';
  h += '<p class="it-s" id="expMsg" style="margin-top:14px"></p></div>';
  const sh = openSheet(h, { name: 'export' }); sh.dataset.per = 'all';
}
const csvCell = (v) => { const s = String(v == null ? '' : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const num = (c) => (c / 100).toFixed(2).replace('.', ',');
function buildCSV(per, withItems) {
  const ps = people();
  const rows = [];
  if (!withItems) {
    rows.push(['Datum', 'Titel', 'Kategorie', 'Bezahlt von', 'Gesamt (EUR)', 'Aufteilung'].concat(ps.map((p) => 'Anteil ' + p.name)).concat(['Notiz']));
    for (const b of periodBills(per)) {
      const s = L.billShares(b);
      rows.push([b.date, b.title, cat(b.category).name, pname(b.payer), num(s.total), ({ equal: 'Gleichmäßig', items: 'Nach Positionen', custom: 'Prozent' }[b.mode] || '')].concat(ps.map((p) => (s.shares[p.id] != null ? num(s.shares[p.id]) : ''))).concat([b.note || '']));
    }
  } else {
    rows.push(['Datum', 'Rechnung', 'Artikel', 'Menge', 'Preis (EUR)', 'Geteilt zwischen', 'Bezahlt von']);
    for (const b of periodBills(per)) {
      if (!(b.items && b.items.length)) { rows.push([b.date, b.title, '(ohne Positionen)', '', num(L.billTotal(b)), b.participants.map(pname).join(', '), pname(b.payer)]); continue; }
      for (const it of b.items) {
        const who = b.mode === 'items' && it.who && it.who.length ? it.who : b.participants;
        rows.push([b.date, b.title, it.name, it.qty || 1, num(it.price), who.map(pname).join(', '), pname(b.payer)]);
      }
    }
  }
  return '\ufeff' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}
function summaryText() {
  const Lg = ledger(); const ds = L.debts(Lg);
  let t = 'Teilo – Stand ' + new Date().toLocaleDateString('de-DE') + '\n';
  if (!ds.length) t += 'Alles ausgeglichen ✓\n';
  for (const d of ds) t += pname(d.from) + ' → ' + pname(d.to) + ': ' + fmt(d.amount) + '\n';
  const b = periodBills('cur');
  if (b.length) t += '\n' + MONTHS[new Date().getMonth()] + ': ' + b.length + ' Rechnungen, ' + fmt(b.reduce((a, x) => a + L.billTotal(x), 0)) + ' gesamt';
  return t;
}
async function copyText(t, okMsg) {
  try { await navigator.clipboard.writeText(t); toast(okMsg || 'Kopiert'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (x) {}
    ta.remove(); toast(ok ? (okMsg || 'Kopiert') : 'Kopieren nicht möglich');
  }
}
async function buildPDF(per) {
  if (!window.jspdf) {
    await loadScript('vendor/jspdf.umd.min.js');
    await loadScript('vendor/jspdf.plugin.autotable.min.js');
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const bills = periodBills(per);
  const eur = (c) => (c < 0 ? '-' : '') + (Math.abs(c) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' EUR';
  doc.setFillColor(0, 0, 0); doc.rect(0, 0, W, 96, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.text('Abrechnung', 40, 52);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text(periodLabel(per) + '  ·  erstellt am ' + new Date().toLocaleDateString('de-DE'), 40, 74);
  doc.setTextColor(0, 0, 0);
  let y = 130;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('Offene Beträge (gesamt)', 40, y); y += 20;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(12);
  const ds = L.debts(ledger());
  if (!ds.length) { doc.text('Alles ausgeglichen.', 40, y); y += 18; }
  for (const d of ds) { doc.text(pname(d.from) + ' schuldet ' + pname(d.to), 40, y); doc.setFont('helvetica', 'bold'); doc.text(eur(d.amount), W - 40, y, { align: 'right' }); doc.setFont('helvetica', 'normal'); y += 18; }
  y += 12;
  const ps = people().filter((p) => bills.some((b) => b.payer === p.id || (b.participants || []).includes(p.id)));
  const totalAll = bills.reduce((a, b) => a + L.billTotal(b), 0);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('Zeitraum: ' + periodLabel(per), 40, y); y += 6;
  const persRows = ps.map((p) => {
    let paid = 0, share = 0;
    for (const b of bills) { const s = L.billShares(b); if (b.payer === p.id) paid += s.total; share += s.shares[p.id] || 0; }
    return [p.name, eur(paid), eur(share), eur(paid - share)];
  });
  doc.autoTable({ startY: y + 8, head: [['Person', 'Bezahlt', 'Anteil', 'Differenz']], body: persRows, foot: [['Gesamt', eur(totalAll), eur(totalAll), '']], theme: 'plain', styles: { fontSize: 11, cellPadding: 6 }, headStyles: { fillColor: [240, 240, 243], fontStyle: 'bold' }, footStyles: { fontStyle: 'bold' }, columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } }, margin: { left: 40, right: 40 } });
  y = doc.lastAutoTable.finalY + 26;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('Rechnungen (' + bills.length + ')', 40, y);
  const body = bills.map((b) => { const s = L.billShares(b); return [pDate(b.date).toLocaleDateString('de-DE'), b.title + (b.items && b.items.length ? '\n' + b.items.length + ' Positionen' : ''), pname(b.payer), eur(s.total), b.participants.map((id) => pname(id) + ': ' + eur(s.shares[id] || 0)).join('\n')]; });
  doc.autoTable({ startY: y + 8, head: [['Datum', 'Rechnung', 'Bezahlt von', 'Betrag', 'Anteile']], body, theme: 'striped', styles: { fontSize: 9.5, cellPadding: 5, valign: 'top' }, headStyles: { fillColor: [0, 0, 0], textColor: 255 }, columnStyles: { 3: { halign: 'right' } }, margin: { left: 40, right: 40 } });
  const pays = paysArr().filter((p) => per === 'all' || periodBills(per).length >= 0 && (p.date || '').slice(0, 7) === (per === 'cur' ? today().slice(0, 7) : (() => { const n = new Date(); const d = new Date(n.getFullYear(), n.getMonth() - 1, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })())).reverse();
  if (pays.length) {
    y = doc.lastAutoTable.finalY + 26;
    if (y > doc.internal.pageSize.getHeight() - 80) { doc.addPage(); y = 50; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('Zahlungen', 40, y);
    doc.autoTable({ startY: y + 8, head: [['Datum', 'Von', 'An', 'Betrag', 'Status']], body: pays.map((p) => [pDate(p.date).toLocaleDateString('de-DE'), pname(p.from), pname(p.to), eur(p.amount), p.status === 'confirmed' ? 'erhalten' : 'geschickt']), theme: 'striped', styles: { fontSize: 9.5, cellPadding: 5 }, headStyles: { fillColor: [0, 0, 0], textColor: 255 }, columnStyles: { 3: { halign: 'right' } }, margin: { left: 40, right: 40 } });
  }
  const n = doc.internal.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(140); doc.text('Seite ' + i + ' von ' + n, W - 40, doc.internal.pageSize.getHeight() - 20, { align: 'right' }); }
  return doc.output('blob');
}

/* ---------- Backup ---------- */
function backupJSON() { return JSON.stringify({ app: 'teilen', version: 1, exportedAt: new Date().toISOString(), bills: S.bills, payments: S.payments, people: S.peopleDocs }, null, 1); }
async function importBackup(file) {
  try {
    const j = JSON.parse(await file.text());
    if (!j || j.app !== 'teilen') throw new Error('Keine Teilen-Sicherung');
    let n = 0;
    for (const col of COLS) {
      const src = j[col] || {};
      for (const id in src) { if (!S[key(col)][id] || (src[id].updatedAt || 0) > (S[key(col)][id].updatedAt || 0)) { const d = Object.assign({}, src[id]); delete d._local; await put(col, id, d); n++; } }
    }
    toast(n + ' Einträge eingespielt');
  } catch (e) { toast('Import fehlgeschlagen: ' + e.message); }
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button, [data-act]');
  if (!t) return;
  const d = t.dataset;
  if (d.tab) { S.tab = d.tab; closeAll(); render(); window.scrollTo(0, 0); snapshot(); return; }
  if (d.filter) { S.filter = d.filter; render(); return; }
  if (d.whoami) { S.me = d.whoami; LS.set('me', d.whoami); closeSheet(); render(); return; }
  if (d.me) { S.me = d.me; LS.set('me', d.me); render(); toast('Du bist jetzt ' + pname(d.me)); return; }
  if (d.mascotSet) { S.mascot = d.mascotSet === 'on'; LS.set('mascot', S.mascot); render(); if (S.mascot) { Mz.busy = false; mzShow('in', 'wave', 'Hallo! Ich bin Cent 👋', 3000); mzSchedule(); } else { mzHide(); clearTimeout(Mz.timer); } return; }
  if (d.themeSet) { S.theme = d.themeSet; LS.set('theme', S.theme); applyTheme(); render(); return; }
  // Editor
  if (D && t.closest('#ed, .sheet')) {
    if (d.cat) { D.category = d.cat; $$('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === d.cat)); return; }
    if (d.payer) { D.payer = d.payer; if (!D.participants.includes(d.payer) && D.participants.length === 0) D.participants.push(d.payer); syncEd(); return; }
    if (d.part) {
      const i = D.participants.indexOf(d.part);
      if (i >= 0) { if (D.participants.length === 1) { toast('Mindestens eine Person'); return; } D.participants.splice(i, 1); D.items.forEach((it) => { if (it.who) it.who = it.who.filter((x) => x !== d.part); }); }
      else D.participants.push(d.part);
      if (D.mode === 'custom') evenWeights();
      syncEd(); return;
    }
    if (d.mode) { D.mode = d.mode; if (d.mode === 'custom' && !D.participants.some((id) => Number(D.weights[id]))) evenWeights(); syncEd(); return; }
    if (d.who != null && d.pid) {
      const it = D.items[+d.who];
      let w = it.who && it.who.length ? it.who.slice() : D.participants.slice();
      const k = w.indexOf(d.pid);
      if (k >= 0) { if (w.length === 1) { toast('Mindestens eine Person pro Position'); return; } w.splice(k, 1); } else w.push(d.pid);
      it.who = w.length === D.participants.length ? [] : w;
      const row = t.closest('.pos-row'); row.outerHTML = itemRow(it, +d.who); refreshSum(); return;
    }
    if (d.cycle != null) {
      readItemFields();
      const it = D.items[+d.cycle];
      const states = [[]].concat(D.participants.map((pid) => [pid]));
      const cur = JSON.stringify(it.who && it.who.length < D.participants.length ? it.who : []);
      const k = states.findIndex((x) => JSON.stringify(x) === cur);
      it.who = states[(k + 1) % states.length];
      const row = t.closest('.pos-row'); row.outerHTML = itemRow(it, +d.cycle); refreshSum(); return;
    }
    if (d.delitem != null) { readItemFields(); D.items.splice(+d.delitem, 1); syncEd(); return; }
  }
  switch (d.act) {
    case 'close': closeSheet(); break;
    case 'allto': if (D) { readItemFields(); D.items.forEach((it) => { it.who = d.pid ? [d.pid] : []; }); syncEd(); } break;
    case 'add': closeAll(); addMenu(); break;
    case 'scan': $('#fileCam').value = ''; $('#fileCam').click(); break;
    case 'gallery': $('#fileGal').value = ''; $('#fileGal').click(); break;
    case 'file': $('#fileDoc').value = ''; $('#fileDoc').click(); break;
    case 'manual': closeAll(); openEditor(newBill(), true); break;
    case 'open': openDetail(d.id); break;
    case 'edit': { const b = S.bills[d.id]; closeAll(); if (b) openEditor(b, false); break; }
    case 'dup': { const b = S.bills[d.id]; if (!b) break; closeAll(); const c = JSON.parse(JSON.stringify(b)); c.id = uid(); c.date = today(); c.createdAt = Date.now(); c.createdBy = me(); delete c._local; delete c.deleted; c.items = (c.items || []).map((it) => Object.assign(it, { id: uid() })); openEditor(c, true); break; }
    case 'savebill': saveBill(); break;
    case 'delbill': deleteBill(d.id || (D && D.id)); break;
    case 'additem': readItemFields(); D.items.push({ id: uid(), name: '', price: 0, qty: 1, who: [] }); if (D.items.length === 1 && !D.totalManual && D.total) { D.totalManual = true; } syncEd(); setTimeout(() => { const last = D.items[D.items.length - 1]; const f = $('#in_' + last.id); if (f) { f.focus(); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 30); break;
    case 'mantotal': D.total = edTotal(); D.totalManual = true; syncEd(); setTimeout(() => { const f = $('#edTotal'); if (f) { f.focus(); f.select(); } }, 30); break;
    case 'autototal': D.totalManual = false; syncEd(); break;
    case 'usescan': D.total = D.scanTotal; D.totalManual = true; syncEd(); break;
    case 'addperson-ed': readItemFields(); openPerson(null, true); break;
    case 'settle': {
      let from = d.from, to = d.to;
      if (d.with) { const v = L.owes(ledger(), d.with, me()); if (v > 0) { from = d.with; to = me(); } else { from = me(); to = d.with; } }
      openPayment(from, to, Math.abs(L.owes(ledger(), from, to)));
      break;
    }
    case 'paybill': { const b = S.bills[d.id]; if (!b) break; const s = L.billShares(b); closeAll(); openPayment(me(), b.payer, s.shares[me()] || 0, b.id, b.title); break; }
    case 'savepay': savePayment(); break;
    case 'confirm': confirmPayment(d.id); break;
    case 'delpay': deletePayment(d.id); break;
    case 'addperson': openPerson(null); break;
    case 'editperson': openPerson(d.id); break;
    case 'saveperson': savePerson(); break;
    case 'delperson': deletePerson(); break;
    case 'export': openExport(); break;
    case 'fbsave': { const cfg = parseConfig(($('#fbCfg') || {}).value); if (!cfg) { toast('Konfiguration nicht erkannt – bitte den ganzen Block mit apiKey, projectId und appId einfügen.'); break; } FB.cfg = cfg; LS.set('fbcfg', cfg); if (!FB.house) { FB.house = randCode(); LS.set('house', FB.house); } render(); initFirebase(); break; }
    case 'invite': copyText(inviteLink(), 'Einladungslink kopiert – jetzt an Juliette schicken'); break;
    case 'shareapp': {
      const url = location.origin + location.pathname;
      const text = 'Teilo – Rechnungen teilen. Öffne den Link und installiere die App, dann sind wir verbunden:';
      if (navigator.share) navigator.share({ title: 'Teilo', text, url }).catch(() => {});
      else copyText(text + ' ' + url, 'Link kopiert – jetzt verschicken');
      break;
    }
    case 'checkupdate': checkUpdate(true); break;
    case 'doupdate': doUpdate(); break;
    case 'joinpaste': openSheet(sheetHead('Einladung annehmen') + '<div class="sh-b"><p class="muted" style="margin-top:0">Füge hier den Einladungslink ein, den du bekommen hast. Danach siehst du dieselben Rechnungen.</p><textarea class="in" id="joinIn" rows="4" placeholder="https://derxvsc.github.io/teilen/?join=…"></textarea><div class="btns"><button class="btn" data-act="joindo">Beitreten</button></div></div>', { name: 'join' }); break;
    case 'joindo': {
      const v = (($('#joinIn') || {}).value || '').trim();
      const m = v.match(/[?&]join=([^&\s]+)/); let j = null;
      try { j = b64d(m ? decodeURIComponent(m[1]) : v); } catch (e) {}
      if (!j || !j.c || !j.c.apiKey || !j.h) { toast('Das ist kein gültiger Einladungslink.'); break; }
      if (j.h === FB.house) { toast('Du bist schon in dieser Gruppe.'); closeSheet(); break; }
      LS.set('migrate', { bills: S.bills, payments: S.payments, people: S.peopleDocs }); LS.set('fixedDone', true); LS.set('fbcfg', j.c); LS.set('house', j.h); LS.set('data', { bills: {}, payments: {}, people: {} });
      location.replace(location.pathname); break;
    }
    case 'fbreset': try { localStorage.removeItem('teilen.fbcfg'); localStorage.removeItem('teilen.house'); } catch (e) {} location.reload(); break;
    case 'copysum': copyText(summaryText(), 'Übersicht kopiert'); break;
    case 'backup': { const ok = await saveFile('teilen-backup-' + today() + '.json', backupJSON(), 'application/json'); if (!ok) copyText(backupJSON(), 'Backup in die Zwischenablage kopiert'); break; }
    case 'import': $('#fileImp').value = ''; $('#fileImp').click(); break;
    case 'syncinfo': S.tab = 'more'; closeAll(); render(); setTimeout(() => { const c = $('.help'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50); break;
    case 'csv': case 'csvitems': case 'copycsv': case 'pdf': {
      const sh = t.closest('.sheet'); const per = sh.dataset.per || 'all'; const msg = $('#expMsg', sh);
      if (d.act === 'copycsv') { copyText(buildCSV(per, false), 'CSV kopiert'); break; }
      try {
        if (d.act === 'pdf') { msg.textContent = 'PDF wird erstellt …'; const blob = await buildPDF(per); const ok = await saveFile('abrechnung-' + periodLabel(per).toLowerCase().replace(/\s+/g, '-') + '.pdf', blob, 'application/pdf'); msg.textContent = ok ? 'PDF gespeichert.' : 'Download wurde nicht bestätigt.'; }
        else { const ok = await saveFile((d.act === 'csv' ? 'rechnungen-' : 'positionen-') + today() + '.csv', buildCSV(per, d.act === 'csvitems'), 'text/csv'); msg.textContent = ok ? 'CSV gespeichert.' : 'Download nicht möglich – nutze „CSV kopieren“.'; }
      } catch (err) { msg.textContent = 'Export fehlgeschlagen: ' + (err.message || err); }
      break;
    }
  }
  if (d.per) { const sh = t.closest('.sheet'); sh.dataset.per = d.per; $$('[data-per]', sh).forEach((b) => b.classList.toggle('on', b.dataset.per === d.per)); }
  if (d.pfrom || d.pto) {
    const sh = t.closest('.sheet'); const k = d.pfrom ? 'from' : 'to'; sh.dataset[k] = d.pfrom || d.pto;
    $$(d.pfrom ? '[data-pfrom]' : '[data-pto]', sh).forEach((b) => b.classList.toggle('on', b === t));
    const a = L.owes(ledger(), sh.dataset.from, sh.dataset.to); const f = $('#payAmt', sh); if (f && a > 0 && !sh.dataset.bill) f.value = moneyIn(a);
  }
  if (d.color) { const sh = t.closest('.sheet'); sh.dataset.color = d.color; $$('[data-color]', sh).forEach((b) => b.classList.toggle('on', b === t)); }
});

function evenWeights() { const n = D.participants.length; D.weights = {}; D.participants.forEach((id, i) => (D.weights[id] = Math.round((100 / n) * 100) / 100)); const s = D.participants.reduce((a, id) => a + D.weights[id], 0); if (n) D.weights[D.participants[0]] = Math.round((D.weights[D.participants[0]] + 100 - s) * 100) / 100; }
function readItemFields() {
  if (!D) return;
  $$('[data-iname]').forEach((f) => { const it = D.items[+f.dataset.iname]; if (it) it.name = f.value; });
  $$('[data-iprice]').forEach((f) => { const it = D.items[+f.dataset.iprice]; if (it) it.price = parseMoney(f.value); });
  const t = $('#edTitle'); if (t) D.title = t.value; const dt = $('#edDate'); if (dt) D.date = dt.value; const n = $('#edNote'); if (n) D.note = n.value;
  const tt = $('#edTotal'); if (tt && (!D.items.length || D.totalManual)) D.total = parseMoney(tt.value);
}
function syncEd() { readItemFields(); const b = $('.sheet.show .sh-b'); const y = b ? b.scrollTop : 0; renderEditor(); if (b) b.scrollTop = y; snapshot(); }

document.addEventListener('input', (e) => {
  const f = e.target;
  if (f.id === 'q') { S.q = f.value; const pos = f.selectionStart; render(); const n = $('#q'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } return; }
  if (!D) return;
  if (f.dataset.iname != null) { D.items[+f.dataset.iname].name = f.value; snapshotSoon(); return; }
  if (f.dataset.iprice != null) { const it = D.items[+f.dataset.iprice]; it.price = parseMoney(f.value); it.fixed = false; refreshSum(); snapshotSoon(); return; }
  if (f.dataset.w) { D.weights[f.dataset.w] = parseFloat(String(f.value).replace(',', '.')) || 0; const sw = D.participants.reduce((a, id) => a + (Number(D.weights[id]) || 0), 0); const kv = f.closest('.sum-card').querySelector('.kv b'); if (kv) { kv.textContent = String(Math.round(sw * 100) / 100).replace('.', ',') + ' %'; kv.className = Math.abs(sw - 100) < 0.01 ? 'pos' : 'neg'; } refreshSum(); return; }
  if (f.id === 'payAmt') { sizeAmt(f); return; }
  if (f.id === 'edTotal') { sizeAmt(f); D.total = parseMoney(f.value); refreshSum(); snapshotSoon(); return; }
  if (f.id === 'edTitle') { D.title = f.value; snapshotSoon(); return; }
  if (f.id === 'edNote') { D.note = f.value; snapshotSoon(); return; }
  if (f.id === 'edDate') { D.date = f.value; return; }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetOpen()) closeSheet();
  if (e.key === 'Enter' && D && e.target.dataset && e.target.dataset.iprice != null) { e.preventDefault(); $('[data-act=additem]') && $('[data-act=additem]').click(); }
});
$('#fileCam').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) scanFile(f); });
$('#fileGal').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) scanFile(f); });
$('#fileDoc').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) scanFile(f); });
$('#fileImp').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) importBackup(f); });
addEventListener('claude:export', (e) => {
  try { e.detail.setRows('#app', billsArr().map((b) => { const s = L.billShares(b); return { Datum: b.date, Rechnung: b.title, 'Bezahlt von': pname(b.payer), Betrag: fmt(s.total), Anteile: b.participants.map((id) => pname(id) + ' ' + fmt(s.shares[id] || 0)).join(', ') }; })); } catch (x) {}
});

/* ---------- Neu laden ohne Verlust (Entwurf behalten) ---------- */
let snapT;
function snapshot() {
  const h = window.claude && window.claude.hot; if (!h || !h.snapshot) return;
  try { h.snapshot(() => ({ tab: S.tab, draft: D ? Object.assign({}, D, { ocrText: undefined }) : null, isNew: Disnew })); } catch (e) {}
}
function snapshotSoon() { clearTimeout(snapT); snapT = setTimeout(snapshot, 400); }

function start(data) {
  data = data || {};
  if (data.tab) S.tab = data.tab;
  render();
  chartRO.observe($('#app'));
  if (data.draft) openEditor(data.draft, data.isNew);
  initCloud();
  if (/[?&]shared=1/.test(location.search)) {
    history.replaceState(null, '', location.pathname);
    (async () => { try { const c = await caches.open('teilen-share'); const r = await c.match('shared-bon'); if (r) { const b = await r.blob(); await c.delete('shared-bon'); scanFile(new File([b], decodeURIComponent(r.headers.get('x-name') || 'bon'), { type: b.type })); } } catch (e) { console.warn(e); } })();
  }
  if (!IS_ART && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!IS_ART) { setTimeout(() => checkUpdate(false), 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(false); }); }
  // Tesseract im Hintergrund vorwärmen, wenn Leerlauf
  const warm = () => getWorker().catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(() => setTimeout(warm, 4000)); else setTimeout(warm, 6000);
}
/* ---------- Euro-Männchen „Cent“ ---------- */
const Mz = { el: null, seen: null, lastBal: null, timer: 0, busy: false, ready: false };
S.mascot = LS.get('mascot', true);
function mzSvg() {
  return '<svg viewBox="0 0 80 96" aria-hidden="true"><defs><radialGradient id="mzG" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#f6c443"/><stop offset="1" stop-color="#d99a1e"/></radialGradient></defs>' +
    '<g class="mz-legs" stroke="#b97f12" stroke-width="4.5" stroke-linecap="round" fill="none"><path class="mz-l" d="M30 70 L27 86"/><path class="mz-r" d="M50 70 L53 86"/></g>' +
    '<g fill="#b97f12"><ellipse class="mz-fl" cx="24" cy="88" rx="7" ry="3.6"/><ellipse class="mz-fr" cx="56" cy="88" rx="7" ry="3.6"/></g>' +
    '<g class="mz-body"><circle cx="40" cy="40" r="33" fill="#c98d17"/><circle cx="40" cy="38" r="31" fill="url(#mzG)"/><circle cx="40" cy="38" r="25" fill="none" stroke="#e7ab2c" stroke-width="2"/>' +
    '<text x="40" y="65" text-anchor="middle" font-size="14" font-weight="800" fill="#a8720c" opacity=".7" font-family="system-ui,sans-serif">€</text>' +
    '<g class="mz-eyes"><ellipse cx="30" cy="32" rx="7.5" ry="9" fill="#fff"/><ellipse cx="50" cy="32" rx="7.5" ry="9" fill="#fff"/><g class="mz-pup" fill="#1b1d24"><circle cx="31.5" cy="33.5" r="4"/><circle cx="51.5" cy="33.5" r="4"/><circle cx="33" cy="31.5" r="1.4" fill="#fff"/><circle cx="53" cy="31.5" r="1.4" fill="#fff"/></g></g>' +
    '<ellipse cx="22" cy="45" rx="4" ry="2.4" fill="#f59a8f" opacity=".55"/><ellipse cx="58" cy="45" rx="4" ry="2.4" fill="#f59a8f" opacity=".55"/>' +
    '<path class="mz-mouth" d="M35 46 Q40 50 45 46" stroke="#8a5a08" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></svg>';
}
function mzEnsure() {
  if (Mz.el) return Mz.el;
  const el = document.createElement('div');
  el.id = 'mascot'; el.className = 'mz';
  el.innerHTML = '<div class="mz-bub" role="status"></div><button class="mz-fig" aria-label="Euro-Männchen">' + mzSvg() + '</button>';
  document.body.appendChild(el);
  el.querySelector('.mz-fig').addEventListener('click', (e) => { e.stopPropagation(); mzTap(); });
  Mz.el = el; return el;
}
const mzWait = (ms) => new Promise((r) => setTimeout(r, ms));
function mzOk() { return S.mascot && !document.hidden && !sheetOpen() && !IS_ART; }
async function mzShow(mode, act, msg, ms) {
  if (Mz.busy || !mzOk()) return false;
  Mz.busy = true;
  const el = mzEnsure();
  const side = Math.random() < 0.5 ? 'l' : 'r';
  el.className = 'mz side-' + side;
  void el.offsetWidth;
  el.classList.add('mz-' + mode); // mz-peek | mz-in
  await mzWait(650);
  if (act) { el.classList.add(act); }
  if (msg) mzSay(msg);
  await mzWait(ms || 2600);
  mzHide(); Mz.busy = false; return true;
}
function mzHide() { if (!Mz.el) return; Mz.el.classList.remove('mz-peek', 'mz-in', 'hop', 'dance', 'wave', 'look', 'talk'); }
let mzBubT;
function mzSay(msg) {
  const el = mzEnsure(); const b = el.querySelector('.mz-bub');
  b.textContent = msg; el.classList.add('talk');
  clearTimeout(mzBubT); mzBubT = setTimeout(() => el.classList.remove('talk'), 3600);
}
function mzLines() {
  const other = partner(); const v = L.owes(ledger(), other, me());
  const n = billsArr().filter((b) => (b.date || '').slice(0, 7) === today().slice(0, 7)).length;
  const o = pname(other);
  const a = [];
  if (Math.abs(v) < 1) a.push('Ihr seid quitt. Läuft bei euch! 🎉', 'Alles ausgeglichen, ich kann entspannen.');
  else if (v > 0) a.push(o + ' schuldet dir ' + fmt(v) + '. Ich behalte das im Auge 👀');
  else a.push('Du schuldest ' + o + ' ' + fmt(-v) + '. Kein Stress, ich erinnere dich nur 😇');
  a.push(n ? 'Diesen Monat schon ' + n + (n === 1 ? ' Beleg' : ' Belege') + '. Fleißig!' : 'Diesen Monat noch kein Beleg. Ich warte …');
  a.push('Psst … Kassenbons sind mein Lieblingsessen.', 'Ich bin Cent. Klein, aber wertvoll.', 'Neuen Bon? Einfach auf „+“ tippen!');
  return a;
}
function mzTap() {
  const el = mzEnsure();
  el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  const l = mzLines(); mzSay(l[Math.floor(Math.random() * l.length)]);
}
function mzSchedule() {
  clearTimeout(Mz.timer);
  if (!S.mascot) return;
  Mz.timer = setTimeout(async () => {
    const r = Math.random();
    if (r < 0.55) await mzShow('peek', 'look', null, 2800);
    else await mzShow('in', r < 0.8 ? 'look' : 'hop', null, 3000);
    mzSchedule();
  }, 40000 + Math.random() * 80000);
}
// Ereignisse prüfen (nach jedem Rendern)
function mzCheck() {
  if (IS_ART) return;
  const ids = Object.keys(S.bills).filter((id) => !S.bills[id].deleted);
  const bal = L.owes(ledger(), partner(), me());
  if (!Mz.ready) {
    if (S.sync !== 'local' && !S.cloudReady) return; // auf ersten Cloud-Stand warten
    Mz.ready = true;
    const seen = new Set(LS.get('mzSeen', null) || ids);
    const fresh = ids.filter((id) => !seen.has(id) && S.bills[id].createdBy && S.bills[id].createdBy !== me());
    Mz.seen = new Set(ids); Mz.lastBal = bal; LS.set('mzSeen', ids);
    const last = LS.get('mzLast', 0); LS.set('mzLast', Date.now());
    setTimeout(() => {
      if (fresh.length) {
        const who = pname(S.bills[fresh[0]].createdBy);
        mzShow('in', 'hop', fresh.length === 1 ? who + ' hat einen Beleg hinzugefügt: ' + (S.bills[fresh[0]].title || 'ohne Titel') + ' 🧾' : who + ' hat ' + fresh.length + ' neue Belege hinzugefügt 🧾', 4200);
      } else if (last && Date.now() - last > 3 * 864e5) mzShow('in', 'wave', 'Hallo ' + pname(me()) + '! Schön, dass du wieder da bist 👋', 3800);
      else if (Math.random() < 0.35) mzShow('peek', 'look', null, 2600);
    }, 1800);
    mzSchedule();
    return;
  }
  const added = ids.filter((id) => !Mz.seen.has(id));
  if (added.length) {
    added.forEach((id) => Mz.seen.add(id)); LS.set('mzSeen', [...Mz.seen]);
    const b = S.bills[added[0]];
    if (b.createdBy && b.createdBy !== me()) mzShow('in', 'hop', pname(b.createdBy) + ' hat gerade einen Beleg hinzugefügt: ' + (b.title || 'ohne Titel') + ' 🧾', 4200);
    else mzShow('in', 'hop', ['Notiert! 📝', 'Lecker, ein neuer Bon!', 'Gespeichert, gut gemacht!'][Math.floor(Math.random() * 3)], 2600);
  } else if (Mz.lastBal != null && Math.abs(Mz.lastBal) >= 1 && Math.abs(bal) < 1) {
    mzShow('in', 'dance', 'Ihr seid quitt! 🎉', 3800);
  }
  Mz.lastBal = bal;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { mzHide(); clearTimeout(Mz.timer); LS.set('mzLast', Date.now()); } else if (Mz.ready) mzSchedule(); });

const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
